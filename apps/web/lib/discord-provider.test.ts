import assert from "node:assert/strict";
import test from "node:test";
import { Auth, customFetch, skipCSRFCheck, type AuthConfig } from "@auth/core";
import { habitatDiscordProvider } from "./discord-provider";

async function discordCallback(issuer: string) {
  let tokenRequests = 0;
  let admitted = false;
  const errors: Error[] = [];
  const config: AuthConfig = {
    basePath: "/api/auth",
    secret: "test-only-discord-callback-secret",
    trustHost: true,
    skipCSRFCheck,
    providers: [habitatDiscordProvider({
      clientId: "test-client",
      clientSecret: "test-secret",
      [customFetch]: async (input, init) => {
        const url = new URL(input instanceof Request ? input.url : String(input));
        if (url.pathname === "/api/oauth2/token") {
          tokenRequests++;
          const body = new URLSearchParams(String(init?.body));
          assert.equal(body.get("redirect_uri"), "https://habitat.example/api/auth/callback/discord");
          assert.ok(body.get("code_verifier"), "PKCE must remain enabled");
          return Response.json({ access_token: "test-token", token_type: "Bearer", expires_in: 3600 });
        }
        assert.equal(url.href, "https://discord.com/api/users/@me");
        return Response.json({ id: "123456789", username: "test-member", global_name: "Test Member", email: "member@example.com", avatar: null, discriminator: "0" });
      },
    })],
    callbacks: { signIn: () => { admitted = true; return true; } },
    logger: { error: (error) => { errors.push(error); }, warn: () => {}, debug: () => {} },
  };
  const start = await Auth(new Request("https://habitat.example/api/auth/signin/discord", { method: "POST" }), config);
  const authorize = new URL(start.headers.get("location")!);
  assert.equal(authorize.origin, "https://discord.com");
  assert.equal(authorize.searchParams.get("scope"), "identify email");
  assert.equal(authorize.searchParams.get("code_challenge_method"), "S256");
  const cookie = start.headers.getSetCookie().map((value) => value.split(";")[0]).join("; ");
  const callback = new URL("https://habitat.example/api/auth/callback/discord");
  callback.searchParams.set("code", "test-code");
  callback.searchParams.set("iss", issuer);
  const state = authorize.searchParams.get("state");
  if (state) callback.searchParams.set("state", state);
  const response = await Auth(new Request(callback, { headers: { cookie } }), config);
  return { response, tokenRequests, admitted, errors };
}

test("Discord's issuer reaches token exchange and sign-in with PKCE intact", async () => {
  const result = await discordCallback("https://discord.com");
  assert.equal(result.errors.length, 0);
  assert.equal(result.tokenRequests, 1);
  assert.equal(result.admitted, true);
  assert.equal(result.response.headers.get("location"), "https://habitat.example");
  assert.ok(result.response.headers.getSetCookie().some((cookie) => cookie.startsWith("__Secure-authjs.session-token=")));
});

test("a different issuer is rejected before token exchange or admission", async () => {
  const result = await discordCallback("https://untrusted.example");
  assert.equal(result.tokenRequests, 0);
  assert.equal(result.admitted, false);
  assert.equal(result.errors.length, 1);
  assert.match(result.response.headers.get("location")!, /error=Configuration/);
});
