import "@/lib/environment";
import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { getPrismaClient } from "@habitat/db/client";
import { hasRequiredRole } from "@/lib/permissions";
import { publicUrl } from "@/lib/public-url";
import { attachVerifiedSteamIdentities } from "@/lib/steam-identity-link";
import { verifySteamOpenId } from "@/lib/steam-openid";

const db = getPrismaClient();

function profileRedirect(request: Request, status: string) {
  const target = publicUrl("/profile", request.url);
  target.searchParams.set("steam", status);
  return NextResponse.redirect(target, 303);
}

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id || !session.user.isActive || !hasRequiredRole(session.user.role, "USER")) return NextResponse.redirect(publicUrl("/sign-in", request.url));
  const parameters = new URL(request.url).searchParams;
  const state = parameters.get("state");
  if (!state || !/^[a-f0-9]{64}$/.test(state)) return profileRedirect(request, "invalid");
  const stateHash = createHash("sha256").update(state).digest("hex");
  const nonce = await db.steamLinkNonce.findUnique({ where: { stateHash }, select: { id: true, userId: true, expiresAt: true, consumedAt: true } });
  if (!nonce || nonce.userId !== session.user.id || nonce.consumedAt || nonce.expiresAt <= new Date()) return profileRedirect(request, "expired");

  const expectedReturnTo = publicUrl("/api/steam/callback", request.url);
  expectedReturnTo.searchParams.set("state", state);
  if (parameters.get("openid.return_to") !== expectedReturnTo.toString()) return profileRedirect(request, "invalid");
  const steamId = await verifySteamOpenId(parameters).catch(() => null);
  if (!steamId) return profileRedirect(request, "invalid");

  const now = new Date();
  const outcome = await db.$transaction(async (transaction): Promise<{ status: "connected"; count: number } | { status: "conflict" } | { status: "invalid" }> => {
    const [conflict, claimedByAnotherMember] = await Promise.all([
      transaction.userSocialAccount.findFirst({ where: { platform: "STEAM", userId: { not: session.user.id }, OR: [{ providerAccountId: steamId }, { handle: steamId }] }, select: { id: true } }),
      transaction.playerIdentity.findFirst({ where: { externalProvider: "STEAM", externalAccountId: steamId, userId: { not: null }, NOT: { userId: session.user.id } }, select: { id: true } }),
    ]);
    if (conflict || claimedByAnotherMember) return { status: "conflict" };

    const consumed = await transaction.steamLinkNonce.updateMany({ where: { id: nonce.id, consumedAt: null, expiresAt: { gt: now } }, data: { consumedAt: now } });
    if (consumed.count !== 1) return { status: "invalid" };
    const account = await transaction.userSocialAccount.upsert({
      where: { userId_platform: { userId: session.user.id, platform: "STEAM" } },
      create: { userId: session.user.id, platform: "STEAM", handle: steamId, profileUrl: `https://steamcommunity.com/profiles/${steamId}`, providerAccountId: steamId, verifiedAt: now },
      update: { handle: steamId, profileUrl: `https://steamcommunity.com/profiles/${steamId}`, providerAccountId: steamId, verifiedAt: now },
    });
    const identitiesLinked = await attachVerifiedSteamIdentities(transaction, session.user.id, steamId, now);
    await transaction.auditLog.create({ data: { actorUserId: session.user.id, action: "STEAM_ACCOUNT_VERIFIED", entityType: "UserSocialAccount", entityId: account.id, after: { provider: "STEAM", identitiesLinked } } });
    return { status: "connected", count: identitiesLinked };
  }, { isolationLevel: "Serializable" }).catch(() => ({ status: "invalid" as const }));
  if (outcome.status !== "connected") return profileRedirect(request, outcome.status);
  revalidatePath("/profile");
  revalidatePath("/profile/identities");
  revalidatePath("/admin/claims");
  return profileRedirect(request, `connected-${outcome.count}`);
}
