import { getPrismaClient, type Prisma } from "@habitat/db/client";
import type { AgentLegacyHistory, AgentLegacyPlayerEvent, AgentLegacyPlayerEvidence } from "@habitat/shared";
import { evaluateAchievementsForEvent, evaluateAchievementsForLegacyEvidence } from "./achievements.js";
import { recordEvaluationFailure, resolveEvaluationFailures } from "./evaluation-failures.js";
import { autoLinkVerifiedSteamIdentity } from "./monitoring.js";
import { evaluateRecordsForEvent } from "./records.js";
import { processProgressionForEvent } from "./progression.js";
import { reconcileSteamIdentityNames } from "./steam-personas.js";
import { queueDiscordNotification } from "./discord-notifications.js";

export type LegacyHistoryReader = { readLegacyHistories(): Promise<AgentLegacyHistory[]> };
export type LegacyImportResult = { servers: number; evidenceImported: number; eventsImported: number; sessionsImported: number; namesReconciled: number; ignored: number; failed: number };

export async function importLegacyHistory(reader: LegacyHistoryReader): Promise<LegacyImportResult> {
  const db = getPrismaClient();
  const histories = await reader.readLegacyHistories();
  const result: LegacyImportResult = { servers: 0, evidenceImported: 0, eventsImported: 0, sessionsImported: 0, namesReconciled: 0, ignored: 0, failed: 0 };
  for (const history of histories) {
    const server = await db.gameServer.findUnique({ where: { slug: history.key }, select: { id: true, gameType: true, slug: true, displayName: true } });
    if (!server) { result.ignored += 1; continue; }
    result.servers += 1;
    const scannedAt = parseScanTimestamp(history.scannedAt);
    for (const source of history.sources) {
      let imported = 0;
      let failures = 0;
      let lastError: string | null = null;
      if (source.available) {
        // Batch pre-filter already-imported rows whose identity has not been
        // upgraded by Steam correlation, avoiding thousands of wasted transactions.
        const existingEvidenceByKey = new Map<string, { providerKey: string; externalAccountId: string | null }>();
        if (source.evidence.length > 0) {
          const evidenceKeys = source.evidence.map((item) => `legacy:${server.id}:${source.kind}:${item.sourceRecordHash}`);
          for (let offset = 0; offset < evidenceKeys.length; offset += 500) {
            const rows = await db.legacyPlayerEvidence.findMany({
              where: { dedupeKey: { in: evidenceKeys.slice(offset, offset + 500) } },
              select: { dedupeKey: true, playerIdentity: { select: { providerKey: true, externalAccountId: true } } },
            });
            for (const row of rows) existingEvidenceByKey.set(row.dedupeKey, row.playerIdentity);
          }
        }
        const existingEventsByKey = new Map<string, { providerKey: string; externalAccountId: string | null } | null>();
        if (source.events.length > 0) {
          const eventKeys = source.events.map((item) => `legacy-event:${server.id}:${source.kind}:${item.sourceRecordHash}`);
          for (let offset = 0; offset < eventKeys.length; offset += 500) {
            const rows = await db.serverEvent.findMany({
              where: { dedupeKey: { in: eventKeys.slice(offset, offset + 500) } },
              select: { dedupeKey: true, playerIdentity: { select: { providerKey: true, externalAccountId: true } } },
            });
            for (const row of rows) if (row.dedupeKey) existingEventsByKey.set(row.dedupeKey, row.playerIdentity);
          }
        }

        for (const item of source.evidence) {
          const existingIdentity = existingEvidenceByKey.get(`legacy:${server.id}:${source.kind}:${item.sourceRecordHash}`);
          if (existingIdentity && existingIdentity.providerKey === item.providerKey && (item.externalAccountId === null || existingIdentity.externalAccountId === item.externalAccountId)) {
            continue;
          }
          try {
            const outcome = await db.$transaction((transaction) => importEvidence(transaction, server, source.kind, source.label, item));
            await resolveEvaluationFailures("LEGACY_EVIDENCE", [item.sourceRecordHash], `${server.slug}:${source.kind}`);
            if (outcome.created) {
              result.evidenceImported += 1;
              imported += 1;
              if (item.kind === "SESSION") result.sessionsImported += 1;
            }
          } catch (error) {
            // One poisoned record used to abort the entire scan for every world.
            // It is now skipped, counted, and left visible on Habitat Pulse.
            failures += 1;
            lastError = error instanceof Error ? error.message : String(error);
            await recordEvaluationFailure({ kind: "LEGACY_EVIDENCE", scope: `${server.slug}:${source.kind}`, reference: item.sourceRecordHash, error });
          }
        }
        for (const item of source.events) {
          const existingKey = `legacy-event:${server.id}:${source.kind}:${item.sourceRecordHash}`;
          if (existingEventsByKey.has(existingKey)) {
            const existingIdentity = existingEventsByKey.get(existingKey);
            if (existingIdentity && existingIdentity.providerKey === item.providerKey && (item.externalAccountId === null || existingIdentity.externalAccountId === item.externalAccountId)) {
              continue;
            }
          }
          try {
            const created = await db.$transaction((transaction) => importHistoricalEvent(transaction, server, source.kind, source.label, item));
            await resolveEvaluationFailures("LEGACY_EVENT", [item.sourceRecordHash], `${server.slug}:${source.kind}`);
            if (created) {
              result.eventsImported += 1;
              imported += 1;
            }
          } catch (error) {
            failures += 1;
            lastError = error instanceof Error ? error.message : String(error);
            await recordEvaluationFailure({ kind: "LEGACY_EVENT", scope: `${server.slug}:${source.kind}`, reference: item.sourceRecordHash, error });
          }
        }
      }
      result.failed += failures;
      await recordCollectorSourceState(server.id, source, scannedAt, imported, lastError);
    }
    const configuredSources = history.sources.map((source) => ({ sourceKind: source.kind, label: source.label.slice(0, 120) }));
    await db.collectorSourceState.deleteMany({
      where: {
        serverId: server.id,
        ...(configuredSources.length ? { NOT: { OR: configuredSources } } : {}),
      },
    });
  }
  result.namesReconciled = await reconcileSteamIdentityNames();
  return result;
}

/**
 * Persists what this scan saw for one world's source.
 *
 * A source that is readable but parses nothing is recorded as such rather than
 * as a success, because a silently broken parser is indistinguishable from an
 * empty log unless the yield is written down. `lastYieldAt` therefore only
 * advances when the source both opened and produced records.
 */
async function recordCollectorSourceState(
  serverId: string,
  source: AgentLegacyHistory["sources"][number],
  scannedAt: Date,
  importedLastScan: number,
  lastError: string | null,
): Promise<void> {
  const recordsLastScan = source.available ? source.evidence.length + source.events.length : 0;
  const newestRecordAt = newestOccurrence(source);
  const normalizedLabel = source.label.slice(0, 120);
  const state = {
    available: source.available,
    truncated: source.truncated,
    lastScanAt: scannedAt,
    recordsLastScan,
    importedLastScan,
    lastError: lastError ? lastError.slice(0, 240) : null,
  };
  const advanced = {
    ...(recordsLastScan > 0 ? { lastYieldAt: scannedAt } : {}),
    ...(newestRecordAt ? { lastRecordAt: newestRecordAt } : {}),
  };
  try {
    await getPrismaClient().collectorSourceState.upsert({
      where: { serverId_sourceKind_label: { serverId, sourceKind: source.kind, label: normalizedLabel } },
      create: { serverId, sourceKind: source.kind, label: normalizedLabel, ...state, ...advanced },
      update: { ...state, ...advanced },
    });
  } catch (error) {
    // Collector bookkeeping must never be the reason an import fails.
    console.error("[legacy-history] could not record collector state:", error instanceof Error ? error.message : String(error));
  }
}

function newestOccurrence(source: AgentLegacyHistory["sources"][number]): Date | null {
  let newest: number | null = null;
  for (const item of [...source.evidence, ...source.events]) {
    const occurred = Date.parse(item.occurredAt);
    if (Number.isNaN(occurred)) continue;
    if (newest === null || occurred > newest) newest = occurred;
  }
  return newest === null ? null : new Date(newest);
}

function parseScanTimestamp(value: string): Date {
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? new Date() : new Date(parsed);
}

async function importEvidence(
  transaction: Prisma.TransactionClient,
  server: { id: string; gameType: Prisma.LegacyPlayerEvidenceCreateInput["gameType"]; displayName?: string },
  sourceKind: string,
  sourceLabel: string,
  item: AgentLegacyPlayerEvidence,
) {
  const identity = await ensureIdentity(transaction, server, item);

  const dedupeKey = `legacy:${server.id}:${sourceKind}:${item.sourceRecordHash}`;
  const existing = await transaction.legacyPlayerEvidence.findUnique({ where: { dedupeKey }, select: { id: true, playerIdentityId: true } });
  const evidence = existing ?? await transaction.legacyPlayerEvidence.create({
    data: {
      serverId: server.id,
      playerIdentityId: identity.id,
      gameType: server.gameType,
      kind: item.kind,
      occurredAt: new Date(item.occurredAt),
      endedAt: item.endedAt ? new Date(item.endedAt) : null,
      durationSeconds: item.durationSeconds,
      sourceKind,
      sourceLabel,
      sourceRecordHash: item.sourceRecordHash,
      dedupeKey,
    },
    select: { id: true },
  });
  if (existing && existing.playerIdentityId !== identity.id) {
    await transaction.legacyPlayerEvidence.update({ where: { id: existing.id }, data: { playerIdentityId: identity.id } });
    await removeEmptyUnclaimedIdentity(transaction, existing.playerIdentityId);
  }

  if (item.kind === "SESSION" && item.endedAt && item.durationSeconds !== null) {
    // The same physical join can be recorded by two sources: the game's own log
    // (this SESSION) and the HabitatCore chronicle. Once identity correlation has
    // attached both to one identity, keep the chronicle join instead of doubling it.
    const existingJoin = await transaction.serverEvent.findUnique({ where: { dedupeKey: `legacy-join:${server.id}:${item.sourceRecordHash}` }, select: { id: true } });
    const chronicleJoin = existingJoin ? null : await findCrossSourceJoin(transaction, server.id, identity.id, new Date(item.occurredAt), "HABITAT_NATIVE_HISTORY");
    const joinEvent = chronicleJoin ?? await transaction.serverEvent.upsert({
      where: { dedupeKey: `legacy-join:${server.id}:${item.sourceRecordHash}` },
      create: {
        serverId: server.id,
        gameType: server.gameType,
        eventType: "PLAYER_JOINED",
        occurredAt: new Date(item.occurredAt),
        playerIdentityId: identity.id,
        actorText: item.displayName,
        source: "LEGACY_HISTORY_IMPORT",
        sourceConfidence: 100,
        dedupeKey: `legacy-join:${server.id}:${item.sourceRecordHash}`,
        metadata: { evidenceId: evidence.id, sourceKind, durationSeconds: item.durationSeconds },
      },
      update: { playerIdentityId: identity.id, actorText: item.displayName },
    });
    await transaction.serverEvent.upsert({
      where: { dedupeKey: `legacy-left:${server.id}:${item.sourceRecordHash}` },
      create: {
        serverId: server.id,
        gameType: server.gameType,
        eventType: "PLAYER_LEFT",
        occurredAt: new Date(item.endedAt),
        playerIdentityId: identity.id,
        actorText: item.displayName,
        valueNumber: item.durationSeconds,
        source: "LEGACY_HISTORY_IMPORT",
        sourceConfidence: 100,
        dedupeKey: `legacy-left:${server.id}:${item.sourceRecordHash}`,
        metadata: { evidenceId: evidence.id, sourceKind, durationSeconds: item.durationSeconds },
      },
      update: { playerIdentityId: identity.id, actorText: item.displayName, valueNumber: item.durationSeconds },
    });
    await evaluateAchievementsForEvent(transaction, joinEvent.id);
    await evaluateRecordsForEvent(transaction, joinEvent.id);
    const leaveEvent = await transaction.serverEvent.findUniqueOrThrow({ where: { dedupeKey: `legacy-left:${server.id}:${item.sourceRecordHash}` }, select: { id: true } });
    await processProgressionForEvent(transaction, leaveEvent.id);
  }
  await evaluateAchievementsForLegacyEvidence(transaction, evidence.id);
  return { created: !existing };
}

async function importHistoricalEvent(
  transaction: Prisma.TransactionClient,
  server: { id: string; gameType: Prisma.LegacyPlayerEvidenceCreateInput["gameType"]; displayName?: string },
  sourceKind: string,
  sourceLabel: string,
  item: AgentLegacyPlayerEvent,
) {
  const identity = await ensureIdentity(transaction, server, item);
  const dedupeKey = `legacy-event:${server.id}:${sourceKind}:${item.sourceRecordHash}`;
  const existing = await transaction.serverEvent.findUnique({ where: { dedupeKey }, select: { id: true, playerIdentityId: true } });
  if (existing) {
    if (existing.playerIdentityId !== identity.id) {
      await transaction.serverEvent.update({ where: { id: existing.id }, data: { playerIdentityId: identity.id, actorText: item.displayName } });
      if (existing.playerIdentityId) await removeEmptyUnclaimedIdentity(transaction, existing.playerIdentityId);
    }
    return false;
  }
  if (item.eventType === "PLAYER_JOINED" && await findCrossSourceJoin(transaction, server.id, identity.id, new Date(item.occurredAt), "LEGACY_HISTORY_IMPORT")) return false;
  const event = await transaction.serverEvent.create({
    data: {
      serverId: server.id,
      gameType: server.gameType,
      eventType: item.eventType,
      occurredAt: new Date(item.occurredAt),
      playerIdentityId: identity.id,
      actorText: item.displayName,
      valueText: item.valueText,
      source: "HABITAT_NATIVE_HISTORY",
      sourceConfidence: 100,
      dedupeKey,
      metadata: { sourceKind, sourceLabel, recovered: true },
    },
  });
  await evaluateAchievementsForEvent(transaction, event.id);
  await evaluateRecordsForEvent(transaction, event.id);
  await processProgressionForEvent(transaction, event.id);
  if (item.eventType === "BOSS_KILLED" && isAnnounceableBossKill(new Date(item.occurredAt))) {
    await queueDiscordNotification(transaction, {
      serverEventId: event.id,
      kind: "BOSS_KILLED",
      content: `A server-wide boss fell in **${server.displayName ?? server.gameType.replaceAll("_", " ")}** to **${item.displayName}**. The Chronicle has raised a trophy.`,
    });
  }
  return true;
}

/**
 * A history import recovers the whole log, so the first scan that ever sees
 * `BOSS` lines discovers every past kill at once. Recovering them into the
 * Chronicle is correct; announcing them is not, because months of history would
 * arrive in the announcement channel as breaking news. Only a kill that is still
 * fresh at import time is announced. The consequence is deliberate: if the
 * collector is down past this window, those kills land in the Chronicle silently.
 */
export const bossAnnouncementFreshnessMs = 30 * 60_000;

export function isAnnounceableBossKill(occurredAt: Date, now = new Date()): boolean {
  const age = now.getTime() - occurredAt.getTime();
  // An unparseable timestamp, and one far enough ahead of the clock to be a
  // source error rather than skew, are both treated as unannounceable.
  return Number.isFinite(age) && age < bossAnnouncementFreshnessMs && age > -bossAnnouncementFreshnessMs;
}

/** Matches the agent's Valheim chronicle/Steam-log correlation window. */
const crossSourceJoinWindowMs = 30_000;

async function findCrossSourceJoin(transaction: Prisma.TransactionClient, serverId: string, playerIdentityId: string, occurredAt: Date, source: string) {
  return transaction.serverEvent.findFirst({
    where: {
      serverId,
      playerIdentityId,
      eventType: "PLAYER_JOINED",
      source,
      occurredAt: { gte: new Date(occurredAt.getTime() - crossSourceJoinWindowMs), lte: new Date(occurredAt.getTime() + crossSourceJoinWindowMs) },
    },
    select: { id: true },
  });
}

async function removeEmptyUnclaimedIdentity(transaction: Prisma.TransactionClient, identityId: string) {
  const identity = await transaction.playerIdentity.findUnique({
    where: { id: identityId },
    select: {
      userId: true,
      reconciliation: { select: { id: true } },
      // An ownership ledger row is permanent history even after rollback. An
      // otherwise-empty identity that carries one must never be garbage-collected.
      _count: { select: { events: true, claims: true, recordHolders: true, recordHistory: true, legacyEvidence: true, ownershipLedger: true } },
    },
  });
  if (!identity || identity.userId || identity.reconciliation) return;
  if (Object.values(identity._count).some((count) => count > 0)) return;
  await transaction.playerIdentity.deleteMany({ where: { id: identityId, userId: null } });
}

async function ensureIdentity(
  transaction: Prisma.TransactionClient,
  server: { id: string; gameType: Prisma.LegacyPlayerEvidenceCreateInput["gameType"] },
  item: Pick<AgentLegacyPlayerEvidence, "providerKey" | "displayName" | "externalProvider" | "externalAccountId">,
) {
  const matchedIdentity = item.externalProvider === "STEAM" && item.externalAccountId
    ? await transaction.playerIdentity.findFirst({ where: { gameType: server.gameType, externalProvider: "STEAM", externalAccountId: item.externalAccountId }, select: { id: true } })
    : null;
  const fallbackName = item.externalAccountId ? `Steam ${item.externalAccountId.slice(-6)}` : "Recovered player";
  const identity = matchedIdentity
    ? await transaction.playerIdentity.update({ where: { id: matchedIdentity.id }, data: { serverId: server.id, ...(item.displayName ? { displayName: item.displayName } : {}) }, select: { id: true, userId: true } })
    : await transaction.playerIdentity.upsert({
      where: { gameType_providerKey: { gameType: server.gameType, providerKey: item.providerKey } },
      create: { gameType: server.gameType, providerKey: item.providerKey, displayName: item.displayName ?? fallbackName, serverId: server.id, externalProvider: item.externalProvider, externalAccountId: item.externalAccountId },
      update: { serverId: server.id, externalProvider: item.externalProvider, externalAccountId: item.externalAccountId, ...(item.displayName ? { displayName: item.displayName } : {}) },
      select: { id: true, userId: true },
    });
  if (!identity.userId && item.externalProvider === "STEAM" && item.externalAccountId) {
    await autoLinkVerifiedSteamIdentity(transaction, identity.id, item.externalAccountId, new Date());
  }
  return identity;
}
