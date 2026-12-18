import assert from "node:assert/strict";
import test from "node:test";
import type { AgentServerStatus, ServerState } from "@habitat/shared";
import type { Prisma } from "@habitat/db/client";
import { autoLinkVerifiedSteamIdentity, crossedWorldGatheringThreshold, parseDragonwildsTimestamp, runMonitoringCycle, worldGatheringCooldownMs, worldGatheringDedupeKey, type MonitoredServer, type MonitoringRepository } from "./monitoring.js";

const valheim: MonitoredServer = { id: "server-1", slug: "valheim", displayName: "Valheim", gameType: "VALHEIM", desiredState: "ONLINE", actualState: "UNKNOWN", playerCount: null, playerPresenceInitialized: false, lastStateChangeAt: null };

test("a world gathering is only a measured crossing of five players", () => {
  assert.equal(crossedWorldGatheringThreshold(4, 5), true);
  assert.equal(crossedWorldGatheringThreshold(2, 7), true);
  assert.equal(crossedWorldGatheringThreshold(5, 6), false);
  assert.equal(crossedWorldGatheringThreshold(null, 5), false);
  assert.equal(crossedWorldGatheringThreshold(4, null), false);
});

test("a group sitting on the threshold cannot re-announce every cycle", () => {
  const observedAt = new Date("2026-08-14T18:00:00.000Z");
  const fifteenSecondsLater = new Date(observedAt.getTime() + 15_000);
  const afterCooldown = new Date(observedAt.getTime() + worldGatheringCooldownMs);
  assert.equal(worldGatheringDedupeKey("server-1", observedAt), worldGatheringDedupeKey("server-1", fifteenSecondsLater));
  assert.notEqual(worldGatheringDedupeKey("server-1", observedAt), worldGatheringDedupeKey("server-1", afterCooldown));
  assert.notEqual(worldGatheringDedupeKey("server-1", observedAt), worldGatheringDedupeKey("server-2", observedAt));
});
const status: AgentServerStatus = {
  key: "valheim",
  observedAt: new Date().toISOString(),
  process: { running: true, processCount: 1, pid: 11, startedAt: new Date().toISOString(), uptimeSeconds: 10, memoryBytes: 1_024, cpuSeconds: 1 },
  disk: null,
  executable: null,
  query: null,
  log: null,
};

test("a successful agent poll persists only registered agent worlds and skips CAS misses from observed count", async () => {
  const saved: string[] = [];
  const repository = fakeRepository({
    findBySlug: async (slug) => slug === "valheim" ? valheim : slug === "palworld" ? { ...valheim, id: "server-2", slug: "palworld" } : null,
    saveObservation: async (server) => { saved.push(server.slug); return server.slug === "valheim"; },
  });
  const result = await runMonitoringCycle(repository, { pollStatuses: async () => [{ key: "valheim", status }, { key: "palworld", status: { ...status, key: "palworld" } }, { key: "unknown-world", status: { ...status, key: "unknown-world" } }] });
  assert.deepEqual(result, { observed: 1, unknown: 0, ignored: 1, agentAvailable: true });
  assert.deepEqual(saved, ["valheim", "palworld"]);
});

test("parseDragonwildsTimestamp converts Unreal log timestamps to UTC Dates", () => {
  assert.equal(parseDragonwildsTimestamp("2026.08.10-15.31.40:155")?.toISOString(), "2026-08-10T15:31:40.155Z");
  assert.equal(parseDragonwildsTimestamp("not-a-timestamp"), null);
});

test("an unavailable agent marks only previously monitored worlds unknown after two consecutive failed cycles", async () => {
  const unavailable: string[] = [];
  const server: MonitoredServer = { ...valheim, id: "server-unavailable" };
  const repository = fakeRepository({
    findPreviouslyAgentMonitored: async () => [server],
    markAgentUnavailable: async (failedServer) => { unavailable.push(failedServer.slug); },
  });
  const poller = { pollStatuses: async (): Promise<never> => { throw new Error("agent unavailable"); } };
  const first = await runMonitoringCycle(repository, poller, new Date(), 0);
  assert.deepEqual(first, { observed: 0, unknown: 1, ignored: 0, agentAvailable: false });
  assert.deepEqual(unavailable, []);
  const second = await runMonitoringCycle(repository, poller, new Date(), 0);
  assert.deepEqual(second, { observed: 0, unknown: 1, ignored: 0, agentAvailable: false });
  assert.deepEqual(unavailable, ["valheim"]);
});

test("a verified SteamID64 automatically attaches an unclaimed identity", async () => {
  const calls: string[] = [];
  const transaction = {
    userSocialAccount: { findFirst: async () => ({ userId: "user-1" }) },
    playerIdentity: {
      findFirst: async () => ({ id: "identity-1" }),
      findUnique: async () => ({ id: "identity-1", userId: null, displayName: "Player one" }),
      updateMany: async () => ({ count: 1 }),
    },
    identityRewardReconciliation: { upsert: async () => { calls.push("QUEUED"); return {}; } },
    identityOwnershipTransaction: { create: async () => { calls.push("LEDGERED"); return { id: "grant-1" }; } },
    playerIdentityClaim: { updateMany: async ({ data }: { data: { status: string } }) => { calls.push(data.status); return { count: 1 }; } },
    auditLog: { create: async () => { calls.push("AUDITED"); return {}; } },
  } as unknown as Prisma.TransactionClient;
  await autoLinkVerifiedSteamIdentity(transaction, "identity-1", "76561198000000000", new Date("2026-08-11T12:00:00Z"));
  assert.deepEqual(calls, ["QUEUED", "LEDGERED", "AUDITED", "APPROVED", "REJECTED"]);
});

function fakeRepository(overrides: Partial<MonitoringRepository>): MonitoringRepository {
  return {
    findBySlug: async () => null,
    findPreviouslyAgentMonitored: async () => [],
    saveObservation: async () => undefined,
    markAgentUnavailable: async () => undefined,
    ...overrides,
  };
}

test("observations collected before a completed stop cannot reverse its sleeping intent", async () => {
  const { createPostgresMonitoringRepository } = await import("./monitoring.js");
  const db = { $transaction: async () => { assert.fail("Stale telemetry must not write any rows"); } } as unknown as Parameters<typeof createPostgresMonitoringRepository>[0];
  const repository = createPostgresMonitoringRepository(db);
  const changed = { ...valheim, desiredState: "SLEEPING" as const, revision: new Date("2026-11-01T00:36:20Z") };
  await repository.saveObservation(changed, { ...status, observedAt: "2026-11-01T00:36:25Z" }, new Date("2026-11-01T00:36:18Z"));
  await repository.markAgentUnavailable(changed, "agent_unavailable", new Date("2026-11-01T00:36:18Z"));
});

test("a command changing a world between read and commit prevents stale telemetry writes", async () => {
  const { createPostgresMonitoringRepository } = await import("./monitoring.js");
  const revision = new Date("2026-11-01T00:36:18Z");
  let comparisons = 0;
  const db = { $transaction: async (callback: (transaction: unknown) => Promise<void>) => callback({
    gameServer: { updateMany: async (query: { where: { id: string; updatedAt: Date } }) => {
      assert.equal(query.where.id, valheim.id); assert.equal(query.where.updatedAt, revision);
      comparisons += 1;
      // The stored revision changed while the observation was in flight.
      return { count: 0 };
    } },
    serverRuntimeState: { upsert: async () => { assert.fail("Do not write telemetry after losing the revision comparison"); } },
  }) } as unknown as Parameters<typeof createPostgresMonitoringRepository>[0];
  const repository = createPostgresMonitoringRepository(db);
  await repository.saveObservation({ ...valheim, revision }, { ...status, observedAt: "2026-11-01T00:36:25Z" });
  await repository.markAgentUnavailable({ ...valheim, revision }, "agent_unavailable", new Date("2026-11-01T00:36:25Z"));
  assert.equal(comparisons, 2);
});

test("monitoring leaves an active update's desired state under command control", async () => {
  const { settleTransitionalDesiredState } = await import("./monitoring.js");
  assert.equal(settleTransitionalDesiredState({ ...valheim, desiredState: "UPDATING", controlActive: true }, status, new Date()), "UPDATING");
  assert.equal(settleTransitionalDesiredState({ ...valheim, desiredState: "STOPPING", controlActive: true }, { ...status, process: { ...status.process, running: false } }, new Date()), "STOPPING");
});

test("monitoring carries the poll start time through a delayed agent response", async () => {
  const pollStarted = new Date("2026-11-01T00:36:18Z");
  let saved = false;
  const repository: MonitoringRepository = {
    findBySlug: async () => valheim,
    findPreviouslyAgentMonitored: async () => [],
    saveObservation: async (_server, _status, started) => { assert.equal(started, pollStarted); saved = true; },
    markAgentUnavailable: async () => { assert.fail("Agent is available"); },
  };
  await runMonitoringCycle(repository, { pollStatuses: async () => [{ key: "valheim", status }] }, pollStarted);
  assert.equal(saved, true);
});
