-- Additive remediation indexes and CollectorSourceState composite key fix.
-- Safe against live rows: every existing CollectorSourceState row already has a non-null label.

CREATE INDEX IF NOT EXISTS "ServerMetricSample_observedAt_idx"
  ON "ServerMetricSample" ("observedAt");

CREATE INDEX IF NOT EXISTS "ServerStatusHistory_observedAt_idx"
  ON "ServerStatusHistory" ("observedAt");

CREATE INDEX IF NOT EXISTS "DiscordNotification_sentAt_idx"
  ON "DiscordNotification" ("sentAt");

CREATE INDEX IF NOT EXISTS "ServerEvent_gameType_occurredAt_idx"
  ON "ServerEvent" ("gameType", "occurredAt");

CREATE INDEX IF NOT EXISTS "ServerEvent_serverId_eventType_idx"
  ON "ServerEvent" ("serverId", "eventType");

CREATE INDEX IF NOT EXISTS "PlayerIdentity_serverId_updatedAt_idx"
  ON "PlayerIdentity" ("serverId", "updatedAt");

CREATE INDEX IF NOT EXISTS "PlayerIdentity_userId_idx"
  ON "PlayerIdentity" ("userId");

CREATE INDEX IF NOT EXISTS "Session_expires_idx"
  ON "Session" ("expires");

CREATE INDEX IF NOT EXISTS "SteamLinkNonce_expiresAt_idx"
  ON "SteamLinkNonce" ("expiresAt");

CREATE INDEX IF NOT EXISTS "TwitchLinkNonce_expiresAt_idx"
  ON "TwitchLinkNonce" ("expiresAt");

ALTER TABLE "CollectorSourceState"
  DROP CONSTRAINT "CollectorSourceState_pkey",
  ADD CONSTRAINT "CollectorSourceState_pkey" PRIMARY KEY ("serverId", "sourceKind", "label");
