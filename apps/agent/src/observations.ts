import { execFile } from "node:child_process";
import { open, stat, statfs } from "node:fs/promises";
import { promisify } from "node:util";
import { GameDig } from "gamedig";
import { isStablePlayerProviderKey } from "./shared/agent.js";
import type { AgentDiskObservation, AgentExecutableObservation, AgentLogObservation, AgentPlayerObservation, AgentProcessObservation, AgentQueryObservation } from "@habitat/shared";
import type { AgentServerConfiguration } from "./config.js";

const execFileAsync = promisify(execFile);
const batchProcessLookupScript = "$processes = @(Get-CimInstance Win32_Process -ErrorAction Stop); $items = @($processes | ForEach-Object { [PSCustomObject]@{ Name = $_.Name; Id = $_.ProcessId; CommandLine = $_.CommandLine; StartTime = if ($_.CreationDate) { $_.CreationDate.ToUniversalTime().ToString('o') } else { $null }; WorkingSet64 = [double]$_.WorkingSetSize; CPU = ([double]$_.KernelModeTime + [double]$_.UserModeTime) / 10000000 } }); $items | ConvertTo-Json -Compress";
const executableVersionScript = "$item = Get-Item -LiteralPath $env:HABITAT_EXECUTABLE_PATH -ErrorAction SilentlyContinue; if ($item) { [PSCustomObject]@{ Version = $item.VersionInfo.FileVersion } | ConvertTo-Json -Compress }";

type WindowsProcess = { Name?: string; Id: number; CommandLine?: string | null; StartTime?: string; WorkingSet64?: number; CPU?: number };

const PROCESS_SNAPSHOT_TTL_MS = 4_000;
let cachedProcessSnapshot: { expiresAt: number; promise: Promise<WindowsProcess[]> } | null = null;
const executableVersionCache = new Map<string, { mtimeMs: number; size: number; version: string | null }>();

export function clearObservationCaches(): void {
  cachedProcessSnapshot = null;
  executableVersionCache.clear();
}

async function fetchWindowsProcessSnapshot(fresh: boolean): Promise<WindowsProcess[]> {
  const now = Date.now();
  if (!fresh && cachedProcessSnapshot && now < cachedProcessSnapshot.expiresAt) {
    return cachedProcessSnapshot.promise;
  }
  const promise = execFileAsync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", batchProcessLookupScript], {
    timeout: 8_000,
    maxBuffer: 16 * 1024 * 1024,
    windowsHide: true,
  }).then(({ stdout }) => parseJsonArray<WindowsProcess>(stdout));

  if (!fresh) {
    const entry = { expiresAt: now + PROCESS_SNAPSHOT_TTL_MS, promise };
    cachedProcessSnapshot = entry;
    promise.catch(() => {
      if (cachedProcessSnapshot === entry) cachedProcessSnapshot = null;
    });
  }
  return promise;
}

export async function observeServer(server: AgentServerConfiguration): Promise<{ process: AgentProcessObservation; disk: AgentDiskObservation | null; executable: AgentExecutableObservation | null; query: AgentQueryObservation | null; log: AgentLogObservation | null }> {
  const [process, disk, executable, query, log] = await Promise.all([
    observeProcess(server.processName, server.processCommandLineIncludes),
    server.installPath ? observeDisk(server.installPath) : Promise.resolve(null),
    server.executablePath ? observeExecutable(server.executablePath) : Promise.resolve(null),
    server.query ? observeGameQuery(server) : Promise.resolve(null),
    server.log ? observeDragonwildsLog(server.log.path) : Promise.resolve(null),
  ]);
  return { process, disk, executable, query, log };
}

export async function observeProcess(configuredProcessName: string, processCommandLineIncludes?: string, strict = false): Promise<AgentProcessObservation> {
  if (process.platform !== "win32") return emptyProcessObservation();
  const executableName = (configuredProcessName.toLowerCase().endsWith(".exe") ? configuredProcessName : `${configuredProcessName}.exe`).toLowerCase();
  const needle = processCommandLineIncludes?.toLowerCase() ?? "";
  let snapshot: WindowsProcess[];
  try {
    snapshot = await fetchWindowsProcessSnapshot(strict);
  } catch (error) {
    // Propagate transient WMI/timeout failures so monitoring debounces into UNKNOWN
    // instead of misclassifying an online server as DOWN_UNEXPECTEDLY.
    throw new Error(strict ? "Process observation failed; refusing lifecycle control." : `Process observation failed: ${error instanceof Error ? error.message : String(error)}`);
  }
  const processes = snapshot.filter((item) => {
    if (!item.Name || item.Name.toLowerCase() !== executableName) return false;
    if (!needle) return true;
    return typeof item.CommandLine === "string" && item.CommandLine.toLowerCase().includes(needle);
  });
  if (processes.length === 0) return emptyProcessObservation();
  const earliestStart = processes.map((item) => item.StartTime ? new Date(item.StartTime) : null).filter((item): item is Date => item !== null && !Number.isNaN(item.getTime())).sort((left, right) => left.getTime() - right.getTime())[0] ?? null;
  return {
    running: true,
    processCount: processes.length,
    pid: processes[0]?.Id ?? null,
    startedAt: earliestStart?.toISOString() ?? null,
    uptimeSeconds: earliestStart ? Math.max(0, Math.floor((Date.now() - earliestStart.getTime()) / 1_000)) : null,
    memoryBytes: sumNullable(processes.map((item) => item.WorkingSet64)),
    cpuSeconds: sumNullable(processes.map((item) => item.CPU)),
  };
}

export async function observeDisk(installPath: string): Promise<AgentDiskObservation> {
  try {
    const info = await statfs(installPath);
    const totalBytes = Number(info.blocks) * Number(info.bsize);
    const freeBytes = Number(info.bavail) * Number(info.bsize);
    return Number.isFinite(freeBytes) && Number.isFinite(totalBytes) && totalBytes > 0
      ? { available: true, freeBytes, totalBytes }
      : { available: false, freeBytes: null, totalBytes: null };
  } catch {
    return { available: false, freeBytes: null, totalBytes: null };
  }
}

export async function observeExecutable(executablePath: string): Promise<AgentExecutableObservation> {
  try {
    const fileStats = await stat(executablePath);
    if (!fileStats.isFile()) return { available: false, version: null };
    const cached = executableVersionCache.get(executablePath);
    if (cached && cached.mtimeMs === fileStats.mtimeMs && cached.size === fileStats.size) {
      return { available: true, version: cached.version };
    }
    let version: string | null = null;
    if (process.platform === "win32") {
      try {
        const { stdout } = await execFileAsync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", executableVersionScript], {
          timeout: 5_000,
          windowsHide: true,
          env: { ...process.env, HABITAT_EXECUTABLE_PATH: executablePath },
        });
        const value = parseSingleJson<{ Version?: string }>(stdout);
        version = value?.Version?.trim() || null;
      } catch {
        version = null;
      }
    }
    executableVersionCache.set(executablePath, { mtimeMs: fileStats.mtimeMs, size: fileStats.size, version });
    return { available: true, version };
  } catch {
    executableVersionCache.delete(executablePath);
    return { available: false, version: null };
  }
}

export function buildGameDigQueryOptions(query: NonNullable<AgentServerConfiguration["query"]>) {
  return {
    type: query.type as never,
    host: query.host,
    port: query.port,
    socketTimeout: query.timeoutMs,
    requestPlayers: query.type === "palworld",
    requestRules: false,
    ...(query.type === "palworld" ? { username: "admin", password: process.env.HABITAT_PALWORLD_ADMIN_PASSWORD?.trim() } : {}),
  };
}

async function observeGameQuery(server: AgentServerConfiguration): Promise<AgentQueryObservation> {
  const query = server.query;
  if (!query) return { attempted: false, reachable: null, pingMs: null, playerCount: null, maxPlayers: null, version: null, players: null };
  try {
    const result = await GameDig.query(buildGameDigQueryOptions(query));
    return {
      attempted: true,
      reachable: true,
      pingMs: Number.isFinite(result.ping) ? result.ping : null,
      playerCount: query.playerCountSupported && Number.isFinite(result.numplayers) ? result.numplayers : null,
      maxPlayers: query.playerCountSupported && Number.isFinite(result.maxplayers) ? result.maxplayers : null,
      version: result.version || null,
      players: query.type === "palworld" ? parsePalworldPlayers(result.players) : null,
    };
  } catch {
    return { attempted: true, reachable: false, pingMs: null, playerCount: null, maxPlayers: null, version: null, players: null };
  }
}

export async function observePalworldKnownPlayers(host: string, port: number | undefined, timeoutMs: number): Promise<AgentPlayerObservation[] | null> {
  const password = process.env.HABITAT_PALWORLD_ADMIN_PASSWORD?.trim();
  if (!password || !port) return null;
  try {
    const response = await fetch(`http://${host}:${port}/v1/api/game-data`, {
      headers: { authorization: `Basic ${Buffer.from(`admin:${password}`).toString("base64")}`, accept: "application/json" },
      redirect: "error",
      signal: AbortSignal.timeout(Math.max(timeoutMs, 10_000)),
    });
    if (!response.ok) return null;
    const length = Number(response.headers.get("content-length") ?? "0");
    if (Number.isFinite(length) && length > 16_777_216) return null;
    return parsePalworldKnownPlayers(await response.json());
  } catch {
    return null;
  }
}

export function parsePalworldKnownPlayers(value: unknown): AgentPlayerObservation[] | null {
  if (!isRecord(value) || !Array.isArray(value.ActorData) || value.ActorData.length > 100_000) return null;
  const players = new Map<string, AgentPlayerObservation>();
  for (const actor of value.ActorData) {
    if (!isRecord(actor) || actor.UnitType !== "Player") continue;
    const providerKey = typeof actor.InstanceID === "string" ? actor.InstanceID.trim() : "";
    const displayName = typeof actor.NickName === "string" ? actor.NickName.trim() : "";
    if (!isStablePlayerProviderKey(providerKey) || displayName.length < 1 || displayName.length > 80) continue;
    const steamId = extractSteamId64(actor, providerKey);
    players.set(providerKey, { providerKey, displayName, ...(steamId ? { externalProvider: "STEAM" as const, externalAccountId: steamId } : {}) });
    if (players.size >= 500) break;
  }
  return [...players.values()].sort((left, right) => left.providerKey.localeCompare(right.providerKey));
}

export function parsePalworldPlayers(players: Array<{ name?: unknown; raw?: unknown }>): AgentPlayerObservation[] | null {
  if (!Array.isArray(players)) return null;
  const parsed: AgentPlayerObservation[] = [];
  const providerKeys = new Set<string>();
  for (const player of players) {
    const raw = isRecord(player.raw) ? player.raw : null;
    const providerKey = typeof raw?.playerId === "string" ? raw.playerId.trim() : "";
    const displayName = typeof player.name === "string" ? player.name.trim() : typeof raw?.name === "string" ? raw.name.trim() : "";
    if (!isStablePlayerProviderKey(providerKey) || displayName.length < 1 || displayName.length > 80 || providerKeys.has(providerKey)) continue;
    providerKeys.add(providerKey);
    const steamId = extractSteamId64(raw, providerKey);
    parsed.push({ providerKey, displayName, ...(steamId ? { externalProvider: "STEAM" as const, externalAccountId: steamId } : {}) });
  }
  // If players are present on the server but every entry was mid-login/malformed,
  // return null rather than an empty list that would fabricate PLAYER_LEFT events.
  if (players.length > 0 && parsed.length === 0) return null;
  return parsed.sort((left, right) => left.providerKey.localeCompare(right.providerKey));
}

function extractSteamId64(raw: Record<string, unknown> | null, providerKey: string) {
  const candidates = [raw?.steamId, raw?.steamid, raw?.steamID, raw?.userId, raw?.userid, raw?.user_id, raw?.accountId, providerKey];
  for (const value of candidates) {
    if (typeof value !== "string") continue;
    const match = /^(?:steam_)?(7656119\d{10})$/i.exec(value.trim());
    if (match?.[1]) return match[1];
  }
  return null;
}

export async function observeDragonwildsLog(logPath: string): Promise<AgentLogObservation> {
  try {
    const handle = await open(logPath, "r");
    try {
      const { size } = await handle.stat();
      const length = Math.min(size, 262_144);
      const buffer = Buffer.alloc(length);
      await handle.read(buffer, 0, length, Math.max(0, size - length));
      const parsed = parseDragonwildsLog(buffer.toString("utf8"));
      return { available: true, ...parsed };
    } finally {
      await handle.close();
    }
  } catch {
    return { available: false, lastWorldLoadAt: null, lastSaveAt: null };
  }
}

export function parseDragonwildsLog(contents: string): Pick<AgentLogObservation, "lastWorldLoadAt" | "lastSaveAt"> {
  const lastWorldLoadAt = lastDragonwildsTimestamp(contents, /LogPersistence: \[DedicatedServer\] PostLoadWorldState\(\) : World load SUCCEEDED/);
  const lastSaveAt = lastDragonwildsTimestamp(contents, /LogPersistence: \[DedicatedServer\] SaveGame\(\) : Starting save/);
  return { lastWorldLoadAt, lastSaveAt };
}

function lastDragonwildsTimestamp(contents: string, marker: RegExp): string | null {
  let latest: string | null = null;
  for (const line of contents.split(/\r?\n/)) {
    if (!marker.test(line)) continue;
    const timestamp = /^\[([^\]]+)]/.exec(line)?.[1] ?? null;
    if (timestamp) latest = timestamp;
  }
  return latest;
}

function emptyProcessObservation(): AgentProcessObservation {
  return { running: false, processCount: 0, pid: null, startedAt: null, uptimeSeconds: null, memoryBytes: null, cpuSeconds: null };
}

function parseJsonArray<T>(value: string): T[] {
  const parsed = parseSingleJson<T | T[]>(value);
  return Array.isArray(parsed) ? parsed : parsed ? [parsed] : [];
}

function parseSingleJson<T>(value: string): T | null {
  if (!value.trim()) return null;
  try { return JSON.parse(value) as T; } catch { return null; }
}

function sumNullable(values: Array<number | undefined>): number | null {
  const present = values.filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  return present.length > 0 ? present.reduce((total, value) => total + value, 0) : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}
