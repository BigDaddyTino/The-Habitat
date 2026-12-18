import "./leaderboards.css";
import { LeaderboardScopeTabs } from "./leaderboard-scope-tabs";

export default function LeaderboardsLayout({ children }: { children: React.ReactNode }) {
  return <><div className="page-shell leaderboard-scope-nav"><LeaderboardScopeTabs /></div>{children}</>;
}
