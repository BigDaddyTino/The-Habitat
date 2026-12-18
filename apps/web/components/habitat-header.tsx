import { cache } from "react";
import Link from "next/link";
import { Award, CalendarRange, ChevronDown, Crown, Landmark, LogIn, Menu, NotebookPen, Radio, ScrollText, Settings, Swords, Target, Trophy, UserRound, Users } from "lucide-react";
import { getPrismaClient } from "@habitat/db/client";
import { auth } from "@/auth";
import { HeaderNavLink, HeaderNavSummary } from "@/components/header-nav-link";
import { NavDisclosure } from "@/components/nav-disclosure";
import { getLiveStreamSummary } from "@/lib/stream-showcase";

const HEADER_STATUS_TTL_MS = 20_000;
let headerStatusCache: { expiresAt: number; value: { label: string; tone: "ok" | "warn" | "down" } } | null = null;

const getRegistryStatus = cache(async (): Promise<{ label: string; tone: "ok" | "warn" | "down" }> => {
  const now = Date.now();
  if (headerStatusCache && now < headerStatusCache.expiresAt) return headerStatusCache.value;
  try {
    const db = getPrismaClient();
    const [heartbeat, criticalSignals] = await Promise.all([
      db.serviceHeartbeat.findUnique({ where: { service: "WORKER" }, select: { observedAt: true, intervalMs: true } }),
      db.pulseSignal.count({ where: { status: "CRITICAL" } }),
    ]);
    const staleLimitMs = Math.max((heartbeat?.intervalMs ?? 15_000) * 6, 120_000);
    const value: { label: string; tone: "ok" | "warn" | "down" } = !heartbeat
      ? { label: "Telemetry pending", tone: "warn" }
      : now - heartbeat.observedAt.getTime() > staleLimitMs
        ? { label: "Monitor stale", tone: "down" }
        : criticalSignals > 0
          ? { label: "Pulse alert", tone: "warn" }
          : { label: "Registry online", tone: "ok" };
    headerStatusCache = { expiresAt: now + HEADER_STATUS_TTL_MS, value };
    return value;
  } catch {
    return { label: "Registry checking", tone: "warn" };
  }
});

type HeaderDestination = { href: string; label: string; icon: typeof Landmark; related?: readonly string[] };

const navigation: HeaderDestination[] = [
  { href: "/", label: "Great Hall", icon: Landmark },
  { href: "/games", label: "Games", icon: Swords, related: ["/worlds", "/club-games"] },
  { href: "/chronicle", label: "Chronicle", icon: ScrollText },
];

const communityNavigation: HeaderDestination[] = [
  { href: "/members", label: "Members", icon: Users },
];

const progressNavigation: HeaderDestination[] = [
  { href: "/achievements", label: "Achievements", icon: Award },
  { href: "/leaderboards", label: "Leaderboards", icon: Trophy },
  { href: "/quests", label: "Quests", icon: Target },
  { href: "/seasons", label: "Seasons", icon: CalendarRange },
  { href: "/halls", label: "Halls", icon: Crown, related: ["/hall-of-legends", "/hall-of-shame"] },
];

/** Everything behind the Explore menu, so its summary lights up on those pages. */
const exploreSections = [
  "/codex",
  ...[...communityNavigation, ...progressNavigation].flatMap(({ href, related = [] }) => [href, ...related]),
];

export async function HabitatHeader() {
  const [session, liveStreams, registryStatus] = await Promise.all([auth(), getLiveStreamSummary(), getRegistryStatus()]);
  const canOpenCodex = Boolean(session?.user?.isActive && session.user.role !== "VIEWER");
  const streamLabel = liveStreams.liveCount > 0 ? `${liveStreams.liveCount} Live` : "Streams";

  const streamLink = (
    <HeaderNavLink href="/streams" aria-label={liveStreams.liveCount > 0 ? `Streams, ${liveStreams.liveCount} live` : "Streams"}>
      {liveStreams.liveCount > 0
        ? <span className="nav-live-flag"><i aria-hidden="true" /><span>{streamLabel}</span></span>
        : <><Radio aria-hidden="true" size={16} strokeWidth={1.8} /><span>Streams</span></>}
    </HeaderNavLink>
  );

  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="The Habitat home">
        <span className="brand-mark" aria-hidden="true">H</span>
        <span>
          <span className="brand-name">The Habitat</span>
          <span className="brand-subtitle">God&apos;s Country</span>
        </span>
      </Link>
      <nav aria-label="Primary navigation" className="primary-nav">
        {navigation.map(({ href, label, icon: Icon, related }) => (
          <HeaderNavLink href={href} key={href} related={related} aria-label={label}>
            <Icon aria-hidden="true" size={16} strokeWidth={1.8} />
            <span className="nav-label">{label}</span>
          </HeaderNavLink>
        ))}
        {streamLink}
        <NavDisclosure className="nav-cluster">
          <HeaderNavSummary aria-label="More destinations" sections={exploreSections}><Menu aria-hidden="true" size={16} strokeWidth={1.8} /><span className="nav-label">Explore</span><ChevronDown aria-hidden="true" className="nav-cluster-caret" size={13} /></HeaderNavSummary>
          <div className="nav-cluster-panel">
            <p>Clubhouse</p>
            {communityNavigation.map(({ href, label, icon: Icon, related }) => <HeaderNavLink href={href} key={href} related={related}><Icon aria-hidden="true" size={16} /><span>{label}</span></HeaderNavLink>)}
            {/* Unreleased plot for a game that has not shipped, so it is only
                advertised to members who can actually open it. */}
            {canOpenCodex ? <HeaderNavLink href="/codex"><NotebookPen aria-hidden="true" size={16} /><span>Codex</span></HeaderNavLink> : null}
            <p>Progress</p>
            {progressNavigation.map(({ href, label, icon: Icon, related }) => <HeaderNavLink href={href} key={href} related={related}><Icon aria-hidden="true" size={16} /><span>{label}</span></HeaderNavLink>)}
          </div>
        </NavDisclosure>
      </nav>
      <div className="header-actions">
        <div className={`header-status status-${registryStatus.tone}`}><span /> {registryStatus.label}</div>
        {session?.user?.isActive ? (
          <>
            {session.user.role === "ADMIN" ? <HeaderNavLink className="profile-link" href="/admin"><Settings aria-hidden="true" size={15} /> Admin</HeaderNavLink> : null}
            <HeaderNavLink className="profile-link" href="/profile"><UserRound aria-hidden="true" size={15} /> Profile</HeaderNavLink>
          </>
        ) : (
          <Link className="profile-link" href="/sign-in"><LogIn aria-hidden="true" size={15} /> Sign in</Link>
        )}
      </div>
      <NavDisclosure className="mobile-navigation">
        <summary><Menu aria-hidden="true" size={19} /><span>Menu</span><ChevronDown aria-hidden="true" size={14} /></summary>
        <div className="mobile-navigation-panel">
          <p>Clubhouse</p>
          <nav aria-label="Mobile primary navigation">
            {navigation.map(({ href, label, icon: Icon, related }) => <HeaderNavLink href={href} key={href} related={related}><Icon aria-hidden="true" size={18} /><span>{label}</span></HeaderNavLink>)}
            {communityNavigation.map(({ href, label, icon: Icon, related }) => <HeaderNavLink href={href} key={href} related={related}><Icon aria-hidden="true" size={18} /><span>{label}</span></HeaderNavLink>)}
            {streamLink}
            {canOpenCodex ? <HeaderNavLink href="/codex"><NotebookPen aria-hidden="true" size={18} /><span>Codex</span></HeaderNavLink> : null}
          </nav>
          <p>Progress</p>
          <nav aria-label="Mobile progress navigation">
            {progressNavigation.map(({ href, label, icon: Icon, related }) => <HeaderNavLink href={href} key={href} related={related}><Icon aria-hidden="true" size={18} /><span>{label}</span></HeaderNavLink>)}
          </nav>
          <p>Account</p>
          <nav aria-label="Mobile account navigation">
            {session?.user?.isActive ? (
              <>
                {session.user.role === "ADMIN" ? <HeaderNavLink href="/admin"><Settings aria-hidden="true" size={18} /><span>Admin</span></HeaderNavLink> : null}
                <HeaderNavLink href="/profile"><UserRound aria-hidden="true" size={18} /><span>Profile</span></HeaderNavLink>
              </>
            ) : <Link href="/sign-in"><LogIn aria-hidden="true" size={18} /><span>Sign in</span></Link>}
          </nav>
        </div>
      </NavDisclosure>
    </header>
  );
}
