import Discord from "next-auth/providers/discord";

export function habitatDiscordProvider(options: Parameters<typeof Discord>[0]) {
  // Discord now supplies `iss` on OAuth callbacks. Auth.js otherwise compares
  // it with its placeholder issuer, https://authjs.dev, and rejects sign-in.
  return Discord({ ...options, issuer: "https://discord.com" });
}
