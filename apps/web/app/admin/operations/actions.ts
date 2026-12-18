"use server";

import "@/lib/environment";
import { getPrismaClient } from "@habitat/db/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/authorization";
import { refusal } from "@/lib/writer-refusal";

const db = getPrismaClient();
const commandSchema = z.object({ serverId: z.string().uuid(), action: z.enum(["START", "STOP", "RESTART", "UPDATE"]) });

export async function requestServerCommand(formData: FormData) {
  const actor = await requireRole("ADMIN");
  const parsed = commandSchema.safeParse({ serverId: formData.get("serverId"), action: formData.get("action") });
  if (!parsed.success) throw refusal("Invalid server command.");
  const now = new Date();
  const requestedState = parsed.data.action === "START" ? "STARTING" : parsed.data.action === "STOP" || parsed.data.action === "RESTART" ? "STOPPING" : "UPDATING";
  await db.$transaction(async (transaction) => {
    // Serialize requests for this world so double clicks and separate tabs
    // cannot authorize overlapping lifecycle operations.
    await transaction.$queryRaw`SELECT id FROM "GameServer" WHERE id = ${parsed.data.serverId}::uuid FOR UPDATE`;
    const server = await transaction.gameServer.findUnique({ where: { id: parsed.data.serverId }, select: { id: true, displayName: true, controlEnabled: true, desiredState: true } });
    if (!server?.controlEnabled) throw refusal("Lifecycle controls are not enabled for this world.");
    const active = await transaction.serverCommand.findFirst({ where: { serverId: server.id, status: { in: ["REQUESTED", "AUTHORIZED", "DISPATCHED", "RUNNING"] } }, select: { id: true } });
    if (active) throw refusal("An operation is already active for this world.");
    const command = await transaction.serverCommand.create({ data: { serverId: server.id, requestedByUserId: actor.id, action: parsed.data.action, status: "AUTHORIZED", authorizedAt: now, result: { previousDesiredState: server.desiredState } } });
    await transaction.serverCommandAudit.createMany({ data: [
      { serverCommandId: command.id, status: "REQUESTED", actorUserId: actor.id, details: { action: parsed.data.action, source: "HABITAT_ADMIN", previousDesiredState: server.desiredState } },
      { serverCommandId: command.id, status: "AUTHORIZED", actorUserId: actor.id, details: { source: "HABITAT_ADMIN", previousDesiredState: server.desiredState } },
    ] });
    await transaction.gameServer.update({ where: { id: server.id }, data: { desiredState: requestedState } });
    await transaction.auditLog.create({ data: { actorUserId: actor.id, action: "SERVER_COMMAND_AUTHORIZED", entityType: "ServerCommand", entityId: command.id, before: { desiredState: server.desiredState }, after: { serverId: server.id, serverName: server.displayName, action: parsed.data.action, desiredState: requestedState } } });
  });
  revalidatePath("/admin/operations");
}
