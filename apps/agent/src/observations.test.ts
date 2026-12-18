import assert from "node:assert/strict";
import test from "node:test";
import { buildGameDigQueryOptions, observeDisk, observeProcess, parseDragonwildsLog, parsePalworldKnownPlayers, parsePalworldPlayers } from "./observations.js";

test("Windows process observation sees the agent's Node runtime", { skip: process.platform !== "win32" }, async () => {
  const observation = await observeProcess("node");
  assert.equal(observation.running, true);
  assert.ok(observation.processCount > 0);
  assert.ok(observation.memoryBytes !== null && observation.memoryBytes > 0);
});

test("command-line matching prevents a shared runtime from matching every process", { skip: process.platform !== "win32" }, async () => {
  const observation = await observeProcess("node", "habitat-impossible-command-line-match");
  assert.equal(observation.running, false);
});

test("native statfs disk observation returns valid free and total bytes", async () => {
  const disk = await observeDisk(process.cwd());
  assert.equal(disk.available, true);
  assert.ok(disk.totalBytes !== null && disk.totalBytes > 0);
  assert.ok(disk.freeBytes !== null && disk.freeBytes >= 0 && disk.freeBytes <= disk.totalBytes);
});

test("GameDig options disable A2S_PLAYER and A2S_RULES for non-Palworld servers", () => {
  const enshrouded = buildGameDigQueryOptions({ type: "enshrouded", host: "127.0.0.1", port: 15636, timeoutMs: 3000, playerCountSupported: true });
  assert.equal(enshrouded.requestPlayers, false);
  assert.equal(enshrouded.requestRules, false);
  const sdtd = buildGameDigQueryOptions({ type: "sdtd", host: "127.0.0.1", port: 26900, timeoutMs: 3000, playerCountSupported: true });
  assert.equal(sdtd.requestPlayers, false);
  assert.equal(sdtd.requestRules, false);
  const palworld = buildGameDigQueryOptions({ type: "palworld", host: "127.0.0.1", port: 8212, timeoutMs: 3000, playerCountSupported: true, passwordEnv: "HABITAT_PALWORLD_ADMIN_PASSWORD", gameDataEnabled: true });
  assert.equal(palworld.requestPlayers, true);
  assert.equal(palworld.requestRules, false);
});

test("Dragonwilds log parsing keeps only verified lifecycle markers", () => {
  const log = [
    "[2026.08.10-15.21.38:902][107]LogPersistence: [DedicatedServer] PostLoadWorldState() : World load SUCCEEDED",
    "[2026.08.10-15.26.38:578][931]LogPersistence: [DedicatedServer] SaveGame() : Starting save",
    "[2026.08.10-15.31.40:155][923]LogPersistence: [DedicatedServer] SaveGame() : Starting save",
  ].join("\n");
  assert.deepEqual(parseDragonwildsLog(log), { lastWorldLoadAt: "2026.08.10-15.21.38:902", lastSaveAt: "2026.08.10-15.31.40:155" });
});

test("Palworld player parsing retains valid players while skipping malformed mid-login entries", () => {
  assert.deepEqual(parsePalworldPlayers([{ name: "HabitatTino", raw: { playerId: "AFAFD830000000000000000000000000", ip: "10.0.0.10" } }]), [{ providerKey: "AFAFD830000000000000000000000000", displayName: "HabitatTino" }]);
  assert.deepEqual(parsePalworldPlayers([{ name: "SteamTino", raw: { playerId: "AFAFD830000000000000000000000001", userId: "76561198000000000" } }]), [{ providerKey: "AFAFD830000000000000000000000001", displayName: "SteamTino", externalProvider: "STEAM", externalAccountId: "76561198000000000" }]);
  assert.deepEqual(parsePalworldPlayers([{ name: "SteamPrefix", raw: { playerId: "AFAFD830000000000000000000000002", userId: "steam_76561198000000001" } }]), [{ providerKey: "AFAFD830000000000000000000000002", displayName: "SteamPrefix", externalProvider: "STEAM", externalAccountId: "76561198000000001" }]);
  assert.deepEqual(parsePalworldPlayers([
    { name: "HabitatTino", raw: { playerId: "AFAFD830000000000000000000000000" } },
    { name: "Joining", raw: { playerId: "None" } },
  ]), [{ providerKey: "AFAFD830000000000000000000000000", displayName: "HabitatTino" }]);
  assert.equal(parsePalworldPlayers([{ name: "Missing ID", raw: {} }]), null);
  assert.equal(parsePalworldPlayers([{ name: "Placeholder", raw: { playerId: "None" } }]), null);
});

test("Palworld game-data parsing retains offline player actors without non-player world actors", () => {
  assert.deepEqual(parsePalworldKnownPlayers({ ActorData: [
    { UnitType: "Player", InstanceID: "AFAFD830000000000000000000000000", NickName: "Old Pal", userid: "steam_76561198000000000", IsActive: "false" },
    { UnitType: "Player", InstanceID: "None", NickName: "Duplicate placeholder" },
    { UnitType: "WildPal", InstanceID: "wild", NickName: "Lamball" },
  ] }), [{ providerKey: "AFAFD830000000000000000000000000", displayName: "Old Pal", externalProvider: "STEAM", externalAccountId: "76561198000000000" }]);
});
