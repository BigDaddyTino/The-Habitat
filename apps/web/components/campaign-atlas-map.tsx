"use client";

import "@xyflow/react/dist/style.css";
import { Background, Controls, Handle, MarkerType, MiniMap, Position, ReactFlow, type Edge, type Node, type NodeProps } from "@xyflow/react";
import Link from "next/link";
import { ArrowRight, Flag, GitBranch, Lightbulb, Lock, MapPin, MessageSquareText, Split, TriangleAlert, UsersRound } from "lucide-react";
import { useMemo, useState } from "react";
import { storyArcCategoryLabels, storyNodeKindLabels, storyStoryStageLabels, type StoryStoryStage } from "@habitat/shared";
import { ATLAS_COL, ATLAS_ROW, ATLAS_SIDE_GAP, ATLAS_THROUGHLINE, chapterStats, emptyChapterStats, foldFlavourChoices, frontierBoards, interactionOf, isUnlinked, layoutSpine, playOrder, shortCondition, throughline, type AtlasArc, type AtlasCompanion, type AtlasNode, type CampaignAtlas, type ChapterStats, type Interaction, type Lane, type ThreadBeat } from "@/lib/campaign-atlas";

/**
 * The campaign, drawn once, the way it is read: chapters left to right, cards
 * top to bottom in play order, a branch under the choice that opens it, and
 * each side board and companion chain hung off the exact card it reaches.
 *
 * Three things the map does on purpose that a plain graph would not:
 *
 *   - Two chapters that are alternatives (Kestrel, the Evacuation) share a
 *     number and sit under one "either / or" bracket, so nobody reads the
 *     island falling twice.
 *   - A choice whose every answer lands on the same card is folded into the
 *     card before it. It is still on the board; it is just not drawn as a
 *     fork, because it is not one.
 *   - Gaps are drawn as boxes, not listed under the map. An empty dashed
 *     chapter follows the last written one when its endings lead nowhere, the
 *     approved threads stand after it in their own dashed lanes, and every
 *     board nothing reaches hangs beneath, grouped by what it is wired to.
 *
 * Across the top runs the throughline: one strip per chapter saying how many
 * cards carry it and the last one that does — and, in red, where it goes
 * silent. The campaign is about finding one man; the map should say where
 * that stands.
 */

type SpineData = { node: AtlasNode; arc: AtlasArc; index: number; dangling: boolean; unlinked: boolean; interaction: Interaction };

const interactionLabels: Record<Interaction, string> = { decision: "you decide", played: "you play it", passing: "you pass through" };
type SideData = { arc: AtlasArc; why: string };
type CompanionData = { companion: AtlasCompanion };
type LaneData = { lane: Lane; arc: AtlasArc | null; plannedSlug: string | null; width: number; stats: ChapterStats; open: string[]; frontier: AtlasArc[] };
type GroupData = { width: number; rejoin: string | null };
type ThreadData = { beat: ThreadBeat; arc: AtlasArc; width: number };
type ClusterData = { boards: AtlasArc[] };
type AtlasFlowNode =
  | Node<SpineData, "card">
  | Node<SideData, "side">
  | Node<CompanionData, "chain">
  | Node<LaneData, "lane">
  | Node<GroupData, "group">
  | Node<ThreadData, "thread">
  | Node<ClusterData, "cluster">;

const stageLabel = (value: string | null) =>
  value && value in storyStoryStageLabels ? storyStoryStageLabels[value as StoryStoryStage] : value;

function SpineCard({ data }: NodeProps<Node<SpineData, "card">>) {
  const { node, arc, index, dangling, unlinked, interaction } = data;
  return (
    <Link className={`atlas-card kind-${node.kind.toLowerCase()} is-${interaction}${node.entry ? " is-entry" : ""}${node.kind === "ENDING" ? " is-ending" : ""}${dangling || unlinked ? " is-dangling" : ""}`} href={`/codex/arc/${arc.slug}?node=${node.id}`}>
      <Handle className="atlas-handle" position={Position.Top} type="target" />
      <span className="atlas-card-kicker">
        <i>{index + 1}</i>
        {storyNodeKindLabels[node.kind]}
        <em>{node.lines > 0 ? `${node.lines} line${node.lines === 1 ? "" : "s"} · ` : ""}<span className="atlas-card-play">{interactionLabels[interaction]}</span></em>
      </span>
      <strong>{node.title}</strong>
      <span className="atlas-card-arc">{arc.title}</span>
      {node.folded ? <span className="atlas-card-fold" title={node.folded.answers.join(" / ")}><MessageSquareText aria-hidden="true" size={10} /> {node.folded.answers.length} answers · all continue</span> : null}
      {dangling ? <span className="atlas-card-warn"><TriangleAlert aria-hidden="true" size={10} /> nothing leads out of this ending</span> : null}
      {unlinked ? <span className="atlas-card-warn"><TriangleAlert aria-hidden="true" size={10} /> on the board, not wired into it</span> : null}
      <Handle className="atlas-handle" position={Position.Bottom} type="source" />
    </Link>
  );
}

function SideBoard({ data }: NodeProps<Node<SideData, "side">>) {
  const { arc, why } = data;
  return (
    <Link className={`atlas-side category-${arc.category.toLowerCase()}${arc.locked ? " is-locked" : ""}`} href={`/codex/arc/${arc.slug}`}>
      <Handle className="atlas-handle" position={Position.Top} type="target" />
      <span className="atlas-side-kicker">
        {arc.locked ? <Lock aria-hidden="true" size={10} /> : <GitBranch aria-hidden="true" size={10} />}
        {storyArcCategoryLabels[arc.category]}
      </span>
      <strong>{arc.title}</strong>
      {arc.summary ? <small>{arc.summary}</small> : null}
      <span className="atlas-side-foot">
        {arc.region ? <i><MapPin aria-hidden="true" size={9} /> {arc.region.title}</i> : null}
        <em>{arc.nodeCount} card{arc.nodeCount === 1 ? "" : "s"} <ArrowRight aria-hidden="true" size={10} /></em>
      </span>
      <span className="atlas-side-why">{why}</span>
    </Link>
  );
}

function CompanionChain({ data }: NodeProps<Node<CompanionData, "chain">>) {
  const { companion } = data;
  return (
    <div className="atlas-chain">
      <Handle className="atlas-handle" position={Position.Top} type="target" />
      <span className="atlas-chain-kicker"><UsersRound aria-hidden="true" size={10} /> Companion chain</span>
      <Link className="atlas-chain-name" href={`/codex/bible/${companion.slug}`}>{companion.title}</Link>
      <ol>
        {companion.missions.map((mission) => (
          <li key={mission.slug}>
            <Link href={`/codex/bible/${mission.slug}`}>
              <i>{mission.order ?? "·"}</i>
              <span>{mission.title}</span>
              {mission.stage ? <em>{stageLabel(mission.stage)}</em> : null}
            </Link>
          </li>
        ))}
      </ol>
      <span className="atlas-chain-foot">Runs on its own clock. The campaign never waits for it.</span>
    </div>
  );
}

/**
 * A chapter's banner across the top of its lane. A gap lane is the same
 * banner drawn empty and dashed in red: the next chapter, not written. A
 * planned lane is an approved thread standing where its board will go.
 */
function LaneHeading({ data }: NodeProps<Node<LaneData, "lane">>) {
  const { lane, arc, plannedSlug, width, stats, open, frontier } = data;
  if (lane.kind === "gap") {
    const leads = open.length + frontier.length;
    return (
      <div className="atlas-lane is-gap" style={{ width }}>
        <Handle className="atlas-handle" position={Position.Top} type="target" />
        <span className="atlas-lane-kicker"><TriangleAlert aria-hidden="true" size={9} /> {lane.label}</span>
        <strong>{lane.title}</strong>
        <span className="atlas-lane-foot"><i>{leads} ending{leads === 1 ? "" : "s"} lead{leads === 1 ? "s" : ""} here and nothing is written for {leads === 1 ? "it" : "them"}</i></span>
        <Handle className="atlas-handle" position={Position.Bottom} type="source" />
      </div>
    );
  }
  if (lane.kind === "planned") {
    return (
      <Link className="atlas-lane is-planned" href={`/codex/bible/${plannedSlug}`} style={{ width }}>
        <span className="atlas-lane-kicker"><Lightbulb aria-hidden="true" size={9} /> {lane.label}</span>
        <strong>{lane.title}</strong>
        <span className="atlas-lane-foot"><i>settled in the writers&apos; room · not a board yet</i></span>
      </Link>
    );
  }
  if (!arc) return null;
  return (
    <Link className={`atlas-lane${arc.locked ? " is-locked" : ""}`} href={`/codex/arc/${arc.slug}`} style={{ width }}>
      <span className="atlas-lane-kicker">{lane.label}{arc.locked ? <Lock aria-hidden="true" size={9} /> : null}</span>
      <strong>{arc.title}</strong>
      <span className="atlas-lane-foot">
        {arc.region ? <i><MapPin aria-hidden="true" size={9} /> {arc.region.title}</i> : <i className="is-missing"><TriangleAlert aria-hidden="true" size={9} /> no region</i>}
        <em className="atlas-lane-stats">
          <i>{stats.cards}</i> card{stats.cards === 1 ? "" : "s"} · <i>{stats.decisions}</i> decision{stats.decisions === 1 ? "" : "s"} · <i>{stats.lines}</i> line{stats.lines === 1 ? "" : "s"}
          <ArrowRight aria-hidden="true" size={10} />
        </em>
      </span>
    </Link>
  );
}

/** The bracket over two alternative chapters: one road or the other, never both. */
function GroupBracket({ data }: NodeProps<Node<GroupData, "group">>) {
  return (
    <div className="atlas-group" style={{ width: data.width }}>
      <Split aria-hidden="true" size={12} />
      <strong>Either / or</strong>
      <span>You play one of these, not both{data.rejoin ? ` — both roads reach ${data.rejoin}` : ""}.</span>
    </div>
  );
}

/** One strip of the throughline ribbon, over its chapter. */
function ThreadStrip({ data }: NodeProps<Node<ThreadData, "thread">>) {
  const { beat, arc, width } = data;
  const silent = beat.cards === 0;
  return (
    <div className={`atlas-thread${silent ? " is-silent" : ""}`} style={{ width }}>
      <span className="atlas-thread-kicker">{silent ? <TriangleAlert aria-hidden="true" size={9} /> : <Flag aria-hidden="true" size={9} />} {ATLAS_THROUGHLINE.label}</span>
      {silent
        ? <strong>Thread goes silent here</strong>
        : <strong>{beat.cards} card{beat.cards === 1 ? "" : "s"} carr{beat.cards === 1 ? "ies" : "y"} it</strong>}
      {beat.last
        ? <Link href={`/codex/arc/${arc.slug}?node=${beat.last.nodeId}`}>last: {beat.last.title}</Link>
        : <span>No card in this chapter names him.</span>}
    </div>
  );
}

/** Boards nothing reaches, one box per cluster, hung under the open end. */
function OrphanCluster({ data }: NodeProps<Node<ClusterData, "cluster">>) {
  const { boards } = data;
  const regions = [...new Set(boards.map((arc) => arc.region?.title).filter((title): title is string => Boolean(title)))];
  return (
    <div className="atlas-cluster-box">
      <Handle className="atlas-handle" position={Position.Top} type="target" />
      <span className="atlas-cluster-kicker"><TriangleAlert aria-hidden="true" size={10} /> {boards.length === 1 ? "On its own" : `${boards.length} boards wired to each other`} · nothing in the campaign reaches {boards.length === 1 ? "it" : "them"}</span>
      {regions.length ? <span className="atlas-cluster-regions"><MapPin aria-hidden="true" size={9} /> {regions.join(" · ")}</span> : null}
      <ul>
        {boards.map((arc) => (
          <li key={arc.slug}>
            <Link className={`category-${arc.category.toLowerCase()}`} href={`/codex/arc/${arc.slug}`}>
              <span>{arc.title}</span>
              <i>{storyArcCategoryLabels[arc.category]}</i>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

const nodeTypes = { card: SpineCard, side: SideBoard, chain: CompanionChain, lane: LaneHeading, group: GroupBracket, thread: ThreadStrip, cluster: OrphanCluster };

const joinStyle = {
  handoff: { stroke: "#c6974c", strokeWidth: 3 },
  flag: { stroke: "#7f9bb8", strokeWidth: 2, strokeDasharray: "7 5" },
  implied: { stroke: "#a2494a", strokeWidth: 2, strokeDasharray: "3 7" },
} as const;

const gapEdge = (id: string, source: string, target: string, label: string): Edge => ({
  id, source, target, label,
  markerEnd: { type: MarkerType.ArrowClosed, color: "#a2494a" },
  style: joinStyle.implied,
  zIndex: 4,
  labelStyle: { fill: "#dd9a9a", fontSize: 9, fontWeight: 700 },
  labelBgStyle: { fill: "#12170f", fillOpacity: 0.96 },
  labelBgPadding: [7, 4],
});

function build(raw: CampaignAtlas): { nodes: AtlasFlowNode[]; edges: Edge[]; width: number; folded: number } {
  const beats = throughline(raw);
  const { atlas, folded } = foldFlavourChoices(raw);
  const { placed, lanes, groups, rows } = layoutSpine(atlas);
  const width = lanes.length ? Math.max(...lanes.map((lane) => lane.x + lane.width)) : 0;
  const stats = chapterStats(atlas);
  const arcOf = new Map(atlas.spine.map((arc) => [arc.slug, arc]));
  const nodeById = new Map(atlas.nodes.map((node) => [node.id, node]));
  const dangling = new Set(atlas.danglingEndings.map((ending) => ending.nodeId));
  const laneOf = new Map(lanes.map((lane) => [lane.arcSlug, lane]));

  // Numbered the way the player meets them, per chapter.
  const orderInArc = new Map<string, number>();
  for (const arc of atlas.spine) {
    const members = atlas.nodes.filter((node) => node.arcSlug === arc.slug);
    const ids = new Set(members.map((node) => node.id));
    for (const [id, index] of playOrder(members, atlas.edges.filter((edge) => ids.has(edge.from)))) orderInArc.set(id, index);
  }

  const gapLane = lanes.find((lane) => lane.kind === "gap") ?? null;
  // Boards the mainline hands off to that hand off to nothing further. Without
  // these the map goes quiet the moment somebody wires one more board onto the
  // end of the campaign, and the biggest hole in the game stops being drawn.
  const frontier = gapLane ? frontierBoards(atlas) : [];
  const openIds = gapLane ? atlas.nodes.filter((node) => node.arcSlug === atlas.spine[atlas.spine.length - 1]?.slug && node.kind === "ENDING" && node.terminal && !atlas.joins.some((join) => join.fromNode === node.id)).map((node) => node.id) : [];

  const laneNodes: AtlasFlowNode[] = lanes.map((lane) => ({
    id: `lane:${lane.arcSlug}`,
    type: "lane" as const,
    // Explicit geometry so the minimap has something to draw before React
    // Flow has measured the DOM — without it the overview renders empty.
    width: lane.width,
    height: 86,
    position: { x: lane.x, y: -ATLAS_ROW * 1.5 },
    data: {
      lane,
      arc: arcOf.get(lane.arcSlug) ?? null,
      plannedSlug: lane.kind === "planned" ? lane.arcSlug.slice("planned:".length) : null,
      width: lane.width,
      stats: stats.get(lane.arcSlug) ?? emptyChapterStats,
      open: openIds,
      frontier,
    },
    draggable: false,
    selectable: false,
  }));

  // The either/or bracket over sibling chapters, naming where they rejoin.
  const groupNodes: AtlasFlowNode[] = groups.map((group) => {
    const rejoinSlug = atlas.joins.find((join) => join.kind === "handoff" && group.arcSlugs.includes(join.fromArc) && !group.arcSlugs.includes(join.toArc))?.toArc ?? null;
    return {
      id: `group:${group.arcSlugs.join("+")}`,
      type: "group" as const,
      width: group.width,
      height: 46,
      position: { x: group.x, y: -ATLAS_ROW * 2.15 },
      data: { width: group.width, rejoin: rejoinSlug ? arcOf.get(rejoinSlug)?.title ?? null : null },
      draggable: false,
      selectable: false,
    };
  });

  // The throughline ribbon: one strip per written chapter.
  const threadNodes: AtlasFlowNode[] = beats.flatMap((beat) => {
    const lane = laneOf.get(beat.arcSlug);
    const arc = arcOf.get(beat.arcSlug);
    if (!lane || !arc) return [];
    return [{
      id: `thread:${beat.arcSlug}`,
      type: "thread" as const,
      width: lane.width,
      height: 78,
      position: { x: lane.x, y: -ATLAS_ROW * 3.05 },
      data: { beat, arc, width: lane.width },
      draggable: false,
      selectable: false,
    }];
  });

  const outgoing = new Map<string, typeof atlas.edges>();
  for (const edge of atlas.edges) outgoing.set(edge.from, [...(outgoing.get(edge.from) ?? []), edge]);

  const nodes: AtlasFlowNode[] = atlas.nodes.map((node) => ({
    id: node.id,
    type: "card" as const,
    width: 236,
    height: 78,
    position: placed.get(node.id) ?? { x: 0, y: 0 },
    data: { node, arc: arcOf.get(node.arcSlug)!, index: orderInArc.get(node.id) ?? 0, dangling: dangling.has(node.id), unlinked: isUnlinked(node), interaction: interactionOf(node, outgoing.get(node.id) ?? []) },
    draggable: false,
    selectable: false,
  }));

  // Everything hung beside the lanes goes below them rather than to the side:
  // the lanes already run the full width of the canvas, and a column bolted to
  // the right of six chapters would be off screen at any readable zoom.
  const shelfY = rows * ATLAS_ROW + ATLAS_SIDE_GAP;

  // Side boards, filed at the depth of the mainline card that reaches them.
  const edges: Edge[] = [];
  const sideAnchor = new Map<string, string>();
  for (const join of atlas.joins) {
    const fromSpine = arcOf.has(join.fromArc);
    const toSpine = arcOf.has(join.toArc);
    if (fromSpine && !toSpine && join.fromNode) sideAnchor.set(join.toArc, join.fromNode);
    if (toSpine && !fromSpine && join.toNode) sideAnchor.set(join.fromArc, join.toNode);
  }
  // A side board sits on a shelf under the lane it reaches, so the line up to
  // its anchor is short and stays inside the same part of the map.
  atlas.side.forEach((arc, index) => {
    const anchorId = sideAnchor.get(arc.slug);
    const anchor = anchorId ? placed.get(anchorId) : undefined;
    const why = anchorId
      ? `reaches ${arcOf.get(nodeById.get(anchorId)?.arcSlug ?? "")?.title ?? "the campaign"}`
      : "reached through another board";
    nodes.push({
      id: `side:${arc.slug}`,
      type: "side" as const,
      width: 290,
      height: 160,
      position: { x: anchor ? anchor.x - 20 : index * 330, y: shelfY },
      data: { arc, why },
      draggable: false,
      selectable: false,
    });
  });

  // Companion chains go on their own shelf below that one, under the card
  // that first names them.
  atlas.companions.forEach((companion, index) => {
    const anchor = placed.get(companion.atNode);
    nodes.push({
      id: `chain:${companion.slug}`,
      type: "chain" as const,
      width: 300,
      height: 260,
      position: { x: anchor ? anchor.x - 20 : index * 340, y: shelfY + 320 },
      data: { companion },
      draggable: false,
      selectable: false,
    });
    if (anchor) {
      edges.push({
        id: `chain-edge:${companion.slug}`,
        source: companion.atNode,
        target: `chain:${companion.slug}`,
        label: "first named here",
        style: { stroke: "#8f7fae", strokeWidth: 2, strokeDasharray: "5 5" },
        labelStyle: { fill: "#c2b3d8", fontSize: 9, fontWeight: 700 },
        labelBgStyle: { fill: "#12170f", fillOpacity: 0.94 },
        labelBgPadding: [6, 4],
      });
    }
  });

  // Boards nothing reaches: one box per cluster, on the shelf under the open
  // end (or after the last chapter when there is none), so what is waiting
  // for a chapter sits next to the place that chapter would go.
  const clusterStartX = gapLane ? gapLane.x : width + ATLAS_COL / 2;
  atlas.orphanClusters.forEach((cluster, index) => {
    const id = `cluster:${cluster[0]?.slug ?? index}`;
    nodes.push({
      id,
      type: "cluster" as const,
      width: 300,
      height: 80 + cluster.length * 26,
      position: { x: clusterStartX + index * 330, y: shelfY },
      data: { boards: cluster },
      draggable: false,
      selectable: false,
    });
    if (gapLane) edges.push(gapEdge(`waiting:${id}`, `lane:${gapLane.arcSlug}`, id, "waiting for a chapter to hang off"));
  });

  // Branches inside a chapter. A branch gated on a condition is where a chapter
  // reads an earlier decision, so it is drawn as a thread and names the flag —
  // that is the thing a reader following a consequence backwards is looking for.
  for (const edge of atlas.edges) {
    const condition = edge.condition ? shortCondition(edge.condition) : null;
    const fold = edge.id.startsWith("fold:");
    edges.push({
      id: `branch:${edge.id}`,
      source: edge.from,
      target: edge.to,
      label: condition ? `${edge.label ?? "then"} · if ${condition}` : edge.label ?? undefined,
      className: condition ? "is-conditioned" : fold ? "is-fold" : undefined,
      markerEnd: { type: MarkerType.ArrowClosed, color: condition ? "#7f9bb8" : fold ? "#a8a06a" : "#5d6a58" },
      style: condition ? { stroke: "#7f9bb8", strokeWidth: 1.5, strokeDasharray: "4 4" } : fold ? { stroke: "#a8a06a", strokeWidth: 1.6 } : { stroke: "#4d5849", strokeWidth: 1.4 },
      labelStyle: { fill: condition ? "#bcd0e2" : fold ? "#d6cd8f" : "#9aa695", fontSize: 8.5 },
      labelBgStyle: { fill: "#12170f", fillOpacity: 0.9 },
      labelBgPadding: [5, 3],
    });
  }

  // The open end: every ending that stops, drawn into the empty chapter.
  if (gapLane) {
    for (const id of openIds) edges.push(gapEdge(`open:${id}`, id, `lane:${gapLane.arcSlug}`, "no next chapter written"));
    for (const arc of frontier) edges.push(gapEdge(`frontier:${arc.slug}`, `side:${arc.slug}`, `lane:${gapLane.arcSlug}`, "the road ends here; nothing follows it"));
  }

  // The joins between chapters, and out to what spiders off.
  const entryOf = new Map<string, string>();
  for (const node of atlas.nodes) if (node.entry && !node.terminal && !entryOf.has(node.arcSlug)) entryOf.set(node.arcSlug, node.id);
  atlas.joins.forEach((join, index) => {
    const source = join.fromNode ?? entryOf.get(join.fromArc) ?? (arcOf.has(join.fromArc) ? undefined : `side:${join.fromArc}`);
    const target = join.toNode ?? entryOf.get(join.toArc) ?? (arcOf.has(join.toArc) ? undefined : `side:${join.toArc}`);
    if (!source || !target || source === target) return;
    edges.push({
      id: `join:${index}`,
      source,
      target,
      label: join.kind === "implied" ? "no join written yet" : join.label,
      markerEnd: { type: MarkerType.ArrowClosed, color: joinStyle[join.kind].stroke },
      style: joinStyle[join.kind],
      zIndex: 4,
      labelStyle: { fill: join.kind === "implied" ? "#dd9a9a" : join.kind === "flag" ? "#bcd0e2" : "#e8cf95", fontSize: 9, fontWeight: 700 },
      labelBgStyle: { fill: "#12170f", fillOpacity: 0.96 },
      labelBgPadding: [7, 4],
    });
  });

  return { nodes: [...threadNodes, ...groupNodes, ...laneNodes, ...nodes], edges, width, folded };
}

export function CampaignAtlasMap({ atlas }: { atlas: CampaignAtlas }) {
  const flow = useMemo(() => build(atlas), [atlas]);
  // Hovering a card lights only the lines that touch it. With a hundred and
  // more cards on one canvas, the question a reader actually has is "what
  // leads here and where does it go", and the answer should not need a legend.
  const [focus, setFocus] = useState<string | null>(null);
  const edges = useMemo(() => {
    if (!focus) return flow.edges;
    return flow.edges.map((edge) => ({
      ...edge,
      className: [edge.className, edge.source === focus || edge.target === focus ? "is-lit" : "is-dim"].filter(Boolean).join(" "),
    }));
  }, [flow, focus]);
  return (
    <>
      <div className="atlas-canvas">
        <ReactFlow
          edges={edges}
          onNodeMouseEnter={(_, node) => { if (node.type === "card" || node.type === "side" || node.type === "cluster") setFocus(node.id); }}
          onNodeMouseLeave={() => setFocus(null)}
          fitView
          fitViewOptions={{ padding: 0.08 }}
          maxZoom={1.4}
          minZoom={0.05}
          nodes={flow.nodes}
          nodesConnectable={false}
          nodesDraggable={false}
          nodeTypes={nodeTypes}
          panOnScroll
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#333b32" gap={ATLAS_COL / 8} size={1} />
          <Controls showInteractive={false} />
          <MiniMap
            maskColor="rgba(8,12,9,.78)"
            nodeColor={(node) => (node.type === "side" ? "#5f7f9c" : node.type === "chain" ? "#8f7fae" : node.type === "lane" || node.type === "group" || node.type === "thread" ? "#8d8d7a" : node.type === "cluster" ? "#a2494a" : "#c6974c")}
            pannable
            zoomable
          />
        </ReactFlow>
      </div>
      <ul className="atlas-legend">
        <li><span className="swatch is-decision" /> You decide — a choice the game remembers</li>
        <li><span className="swatch is-played" /> You play it — a task, a conversation, or somebody speaking to you</li>
        <li><span className="swatch is-passing" /> You pass through — what happens around you while you walk; no hands on it</li>
        <li><span className="swatch is-fold" /> Answers, all continue — a choice folded into the card before it, because every answer lands on the same next card{flow.folded ? ` (${flow.folded} folded)` : ""}</li>
        <li><span className="swatch is-handoff" /> Structural handoff — an ending that names the next chapter, exported to the game</li>
        <li><span className="swatch is-flag" /> Flag join — set in one board, read in another</li>
        <li><span className="swatch is-implied" /><TriangleAlert aria-hidden="true" size={11} /> A gap — an ending with no next chapter, chapters nothing joins, or boards waiting for one</li>
        <li><span className="swatch is-chain" /> Companion chain — first named here, then runs on its own clock</li>
        <li><span className="swatch is-conditioned" /> Gated branch — a choice that reads an earlier decision; the flag is named on the line</li>
        <li><Flag aria-hidden="true" size={11} /> Hover a card to light only what leads in and out of it; click it to open its board</li>
      </ul>
    </>
  );
}
