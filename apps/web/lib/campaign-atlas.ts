import type { StoryArcCategory, StoryNodeKind, StoryStatus } from "@habitat/shared";

/**
 * The campaign atlas: the whole main campaign as one continuous graph, and
 * everything that spiders off it.
 *
 * The existing campaign page is arc-level — six chapter cards and the gold
 * lines between them. This is the scene-level map underneath it: every
 * mainline card from the first quest down, every branch inside every chapter,
 * the joins between chapters, and each side board, contract and companion
 * chain hung off the exact card it reaches.
 *
 * **Everything here is derived and nothing is maintained.** Three kinds of
 * join, drawn differently on purpose, because the difference is the point:
 *
 *   `handoff` — an ENDING's `continuesInArcId`. Structural, exported to the
 *               game, the only kind the campaign flow has ever drawn.
 *   `flag`    — a FLAG slug set in one board's effects and read in another's
 *               condition. Real, playable, and invisible to the old map.
 *   `implied` — neither of those: two consecutive mainline chapters that
 *               nothing actually connects. **Drawn as a gap, not a line**,
 *               because a campaign map that quietly stitches its own holes
 *               shut is worse than no map.
 *
 * This module is the pure half — layout and graph maths, no I/O — so the
 * arithmetic can be tested without a database.
 */

export type AtlasNode = {
  id: string;
  key: string;
  kind: StoryNodeKind;
  title: string;
  arcSlug: string;
  /** Only meaningful on ENDING. */
  endingKind: string | null;
  lines: number;
  /** Nothing inside this arc leads here — where a reader starts. */
  entry: boolean;
  /** Nothing leads out of here inside this arc. */
  terminal: boolean;
  /**
   * The card names the campaign's throughline (see `ATLAS_THROUGHLINE`) in
   * its title, summary or body. Read off the text, never tagged by hand.
   */
  carriesThread: boolean;
  /**
   * Set by `foldFlavourChoices`: a choice whose every answer lands on the same
   * next card, folded into the card it left from. The choice still exists on
   * the board; the map just stops drawing it as a fork that is not one.
   */
  folded?: { nodeId: string; title: string; answers: string[] };
};

export type AtlasEdge = {
  id: string;
  from: string;
  to: string;
  label: string | null;
  condition: string | null;
};

export type AtlasArc = {
  slug: string;
  title: string;
  category: StoryArcCategory;
  isMainline: boolean;
  position: number;
  status: StoryStatus;
  locked: boolean;
  summary: string | null;
  hook: string | null;
  nodeCount: number;
  region: { slug: string; title: string } | null;
};

export type AtlasJoinKind = "handoff" | "flag" | "implied";

export type AtlasJoin = {
  kind: AtlasJoinKind;
  fromArc: string;
  /** The exact card the join leaves from, when one is known. */
  fromNode: string | null;
  toArc: string;
  toNode: string | null;
  label: string;
};

export type AtlasCompanion = {
  slug: string;
  title: string;
  /**
   * The earliest mainline card that names them, by chapter order — which is
   * where the chain is drawn from.
   *
   * Deliberately "first named" and not "recruited here": nothing in the data
   * distinguishes the card where a companion joins from the cards that merely
   * mention them, so the map says what it can prove and `namedOn` carries the
   * rest rather than a guess dressed up as a fact.
   */
  atArc: string;
  atNode: string;
  /** Every mainline card that names them, earliest first. */
  namedOn: { arcSlug: string; arcTitle: string; nodeId: string; nodeTitle: string }[];
  missions: { slug: string; title: string; order: number | null; stage: string | null }[];
};

/** An ENDING in a chapter that is not the last one, with nothing after it. */
export type DanglingEnding = { arcSlug: string; arcTitle: string; nodeId: string; nodeTitle: string };

export type CampaignAtlas = {
  /** The mainline, in position order. */
  spine: AtlasArc[];
  /** Every mainline card. */
  nodes: AtlasNode[];
  /** Every branch inside a mainline chapter. */
  edges: AtlasEdge[];
  /** Boards that are not mainline but reach it, directly or through others. */
  side: AtlasArc[];
  joins: AtlasJoin[];
  companions: AtlasCompanion[];
  /**
   * Recruitable characters with no mission chain written, so the map can say
   * how many companions the campaign has rather than only how many have one.
   */
  companionsWithoutChain: { slug: string; title: string }[];
  /** Boards nothing connects to at all. Reported, never hidden. */
  orphans: AtlasArc[];
  /**
   * Orphans grouped by what they are wired to. Seven boards that all reach
   * each other and nothing else is one problem; seven loose boards are seven.
   * The map is more use if it says which.
   */
  orphanClusters: AtlasArc[][];
  /**
   * An ENDING that stops. The chapter-level gap catches two chapters nothing
   * joins; this catches the sharper case — a card the story is supposed to
   * leave by, in the middle of the campaign, with nothing leading out of it.
   */
  danglingEndings: DanglingEnding[];
  /**
   * Approved story threads that have not become a board yet: the campaign's
   * forward edge, so the map does not simply stop at the last written card.
   */
  planned: { slug: string; title: string; summary: string | null }[];
};

// ---------------------------------------------------------------- the layout

export const ATLAS_ROW = 118;
export const ATLAS_COL = 300;
export const ATLAS_SIDE_GAP = 470;
export const ATLAS_LANE_GAP = 190;

export type Placed = { x: number; y: number };

/**
 * Longest-path depth over a directed graph, by Kahn's algorithm.
 *
 * Longest rather than shortest so a card that two branches both reach sits
 * *below* both of them instead of level with the earlier one — which is what
 * makes a convergence read as a convergence. Kahn also gives a cycle a safe
 * failure mode: anything still holding an indegree when the queue empties
 * keeps the depth it had, so a loop drawn by mistake flattens instead of
 * hanging the page.
 */
export function longestPathDepth(ids: readonly string[], links: readonly { from: string; to: string }[]): Map<string, number> {
  const known = new Set(ids);
  const out = new Map<string, string[]>();
  const indegree = new Map<string, number>(ids.map((id) => [id, 0]));
  for (const link of links) {
    if (!known.has(link.from) || !known.has(link.to) || link.from === link.to) continue;
    out.set(link.from, [...(out.get(link.from) ?? []), link.to]);
    indegree.set(link.to, (indegree.get(link.to) ?? 0) + 1);
  }
  const depth = new Map<string, number>(ids.map((id) => [id, 0]));
  const queue = ids.filter((id) => (indegree.get(id) ?? 0) === 0);
  while (queue.length > 0) {
    const id = queue.shift() as string;
    for (const child of out.get(id) ?? []) {
      depth.set(child, Math.max(depth.get(child) ?? 0, (depth.get(id) ?? 0) + 1));
      const left = (indegree.get(child) ?? 0) - 1;
      indegree.set(child, left);
      if (left === 0) queue.push(child);
    }
  }
  return depth;
}

/**
 * Where a lane starts and how wide it turned out. A `chapter` lane holds a
 * written mainline arc. A `gap` lane is an empty dashed box after a chapter
 * whose endings lead nowhere: the next chapter, not written. A `planned` lane
 * is an approved thread that is not a board yet — the campaign's forward edge,
 * drawn in its place instead of listed under the map.
 */
export type Lane = { arcSlug: string; kind: "chapter" | "gap" | "planned"; x: number; width: number; rows: number; title: string; label: string };

/**
 * Chapters that are alternatives, not a sequence: two arcs handed off from the
 * same parent chapter, neither of which leads to the other. Kestrel and the
 * Evacuation are both "chapter 2"; a reader going left to right must not play
 * the island falling twice.
 */
export type LaneGroup = { arcSlugs: string[]; x: number; width: number };

export type SpineLayout = { placed: Map<string, Placed>; lanes: Lane[]; groups: LaneGroup[]; width: number; rows: number };

/**
 * The order a player meets the cards: depth first from the chapter's first
 * card, taking the options in the order they were written, so a branch's
 * cards follow the choice that opens it rather than sitting wherever the
 * database returned them. Cards nothing leads to come last, so a card that is
 * on the board but not wired into it is visible as such.
 */
export function playOrder(nodes: readonly Pick<AtlasNode, "id" | "entry">[], edges: readonly Pick<AtlasEdge, "from" | "to">[]): Map<string, number> {
  const out = new Map<string, string[]>();
  for (const edge of edges) out.set(edge.from, [...(out.get(edge.from) ?? []), edge.to]);
  const order = new Map<string, number>();
  // A choice's options are numbered together before any of them is followed,
  // so the three answers to one question read 27, 28, 29 and not 27, 34, 35.
  const visit = (id: string) => {
    if (!order.has(id)) order.set(id, order.size);
    const children = (out.get(id) ?? []).filter((next) => !order.has(next));
    for (const next of children) order.set(next, order.size);
    for (const next of children) visit(next);
  };
  // Entries that lead somewhere first; an isolated card is not where a
  // chapter starts, whatever the database says about when it was written.
  const entries = nodes.filter((node) => node.entry);
  for (const node of entries.filter((entry) => (out.get(entry.id) ?? []).length > 0)) visit(node.id);
  for (const node of entries) visit(node.id);
  for (const node of nodes) visit(node.id);
  return order;
}

/** A card with no edge in or out: on the board, not in the story. */
export function isUnlinked(node: Pick<AtlasNode, "entry" | "terminal">): boolean {
  return node.entry && node.terminal;
}

/**
 * Sibling chapters: the targets of two or more handoffs out of the same
 * chapter, when neither hands off to the other.
 */
export function alternativeGroups(spine: readonly Pick<AtlasArc, "slug">[], joins: readonly AtlasJoin[]): string[][] {
  const spineSlugs = new Set(spine.map((arc) => arc.slug));
  const handoffs = joins.filter((join) => join.kind === "handoff" && spineSlugs.has(join.fromArc) && spineSlugs.has(join.toArc));
  const byParent = new Map<string, Set<string>>();
  for (const join of handoffs) byParent.set(join.fromArc, (byParent.get(join.fromArc) ?? new Set<string>()).add(join.toArc));
  const groups: string[][] = [];
  const grouped = new Set<string>();
  for (const targets of byParent.values()) {
    const members = spine.map((arc) => arc.slug).filter((slug) => targets.has(slug) && !grouped.has(slug));
    const independent = members.filter((slug) => !handoffs.some((join) => members.includes(join.fromArc) && join.toArc === slug));
    if (independent.length < 2) continue;
    for (const slug of independent) grouped.add(slug);
    groups.push(independent);
  }
  return groups;
}

/**
 * "Chapter 3", or "Chapter 2A" / "Chapter 2B" for alternatives — so the two
 * roads off the island share a number instead of pretending to be a sequence.
 */
export function chapterLabels(spine: readonly Pick<AtlasArc, "slug">[], groups: readonly string[][]): Map<string, string> {
  const labels = new Map<string, string>();
  let number = 0;
  for (const arc of spine) {
    if (labels.has(arc.slug)) continue;
    const group = groups.find((members) => members.includes(arc.slug));
    number += 1;
    if (!group) { labels.set(arc.slug, `Chapter ${number}`); continue; }
    group.forEach((slug, index) => labels.set(slug, `Chapter ${number}${String.fromCharCode(65 + index)}`));
  }
  return labels;
}

/**
 * Endings in the last written chapter that lead nowhere: the campaign's open
 * end. Not an error the way a dangling ending mid-campaign is, but the map
 * draws an empty chapter after them rather than simply stopping.
 */
export function openEndings(atlas: Pick<CampaignAtlas, "spine" | "nodes" | "joins">): AtlasNode[] {
  const last = atlas.spine[atlas.spine.length - 1]?.slug;
  if (!last) return [];
  const leaves = new Set(atlas.joins.filter((join) => join.kind !== "implied" && join.fromNode).map((join) => join.fromNode as string));
  return atlas.nodes.filter((node) => node.arcSlug === last && node.kind === "ENDING" && !leaves.has(node.id));
}

/**
 * The frontier when the last chapter's endings are all spent: a board the
 * mainline hands off to that hands off to nothing further.
 *
 * Without this the map goes quiet at exactly the wrong moment. The Fuse at
 * Heartland ends by handing the player to the Sill board, whose own ending is
 * the five unwritten countries — so every mainline ending is "answered", every
 * gap count reads zero, and the largest hole in the game becomes invisible.
 * A campaign map that stops drawing the frontier the moment somebody wires one
 * more board to it is worse than no map.
 */
export function frontierBoards(atlas: Pick<CampaignAtlas, "spine" | "joins"> & Partial<Pick<CampaignAtlas, "side">>): AtlasArc[] {
  const last = atlas.spine[atlas.spine.length - 1]?.slug;
  if (!last) return [];
  const handoffs = atlas.joins.filter((join) => join.kind === "handoff");
  const reached = new Set(handoffs.filter((join) => join.fromArc === last).map((join) => join.toArc));
  return (atlas.side ?? []).filter((arc) => reached.has(arc.slug) && !handoffs.some((join) => join.fromArc === arc.slug));
}

/**
 * Places every mainline card: one lane per chapter, left to right in campaign
 * order, each lane flowing top to bottom.
 *
 * Depth is computed **inside a chapter**, not across the whole campaign. One
 * global spine was the first thing tried and it is unreadable: 107 cards came
 * out 87 rows deep and about one card wide, so fitting it to a landscape
 * canvas zoomed every card down to a smudge. Lanes give the map an aspect
 * ratio a screen actually has, and the joins between chapters still carry the
 * eye across, which is what makes it one map rather than six.
 *
 * A lane is as wide as its widest row, so a chapter that branches four ways
 * gets the room and a linear one does not waste it.
 */
export function layoutSpine(atlas: Pick<CampaignAtlas, "spine" | "nodes" | "edges" | "joins"> & Partial<Pick<CampaignAtlas, "planned" | "side">>): SpineLayout {
  const byArc = new Map<string, AtlasNode[]>();
  for (const node of atlas.nodes) byArc.set(node.arcSlug, [...(byArc.get(node.arcSlug) ?? []), node]);
  const edgesByArc = new Map<string, { from: string; to: string }[]>();
  const arcOfNode = new Map(atlas.nodes.map((node) => [node.id, node.arcSlug]));
  for (const edge of atlas.edges) {
    const arc = arcOfNode.get(edge.from);
    if (!arc || arcOfNode.get(edge.to) !== arc) continue;
    edgesByArc.set(arc, [...(edgesByArc.get(arc) ?? []), { from: edge.from, to: edge.to }]);
  }

  const placed = new Map<string, Placed>();
  const lanes: Lane[] = [];
  const labels = chapterLabels(atlas.spine, alternativeGroups(atlas.spine, atlas.joins));
  let cursor = 0;

  for (const arc of atlas.spine) {
    const members = byArc.get(arc.slug) ?? [];
    const label = labels.get(arc.slug) ?? "Chapter";
    if (members.length === 0) {
      lanes.push({ arcSlug: arc.slug, kind: "chapter", x: cursor, width: ATLAS_COL, rows: 0, title: arc.title, label });
      cursor += ATLAS_COL + ATLAS_LANE_GAP;
      continue;
    }
    const order = playOrder(members, edgesByArc.get(arc.slug) ?? []);
    const depth = longestPathDepth(members.map((node) => node.id), edgesByArc.get(arc.slug) ?? []);
    const rows = new Map<number, AtlasNode[]>();
    for (const node of members) {
      const row = depth.get(node.id) ?? 0;
      rows.set(row, [...(rows.get(row) ?? []), node]);
    }
    let widest = 1;
    for (const row of rows.values()) widest = Math.max(widest, row.length);
    const laneWidth = widest * ATLAS_COL;

    for (const [row, cards] of rows) {
      // Play order across a row, so a branch's cards sit under the option
      // that opens it and the eye reads left to right the way the player does.
      cards.sort((left, right) => (order.get(left.id) ?? 0) - (order.get(right.id) ?? 0));
      cards.forEach((node, index) => {
        // Centred inside the lane, so a wide row and a single card below it
        // still read as one column of story rather than a ragged edge.
        const offset = (index - (cards.length - 1) / 2) * ATLAS_COL;
        placed.set(node.id, { x: cursor + laneWidth / 2 + offset, y: row * ATLAS_ROW });
      });
    }
    lanes.push({ arcSlug: arc.slug, kind: "chapter", x: cursor, width: laneWidth, rows: rows.size, title: arc.title, label });
    cursor += laneWidth + ATLAS_LANE_GAP;
  }

  // The open end: an empty chapter after the last one, when its endings lead
  // nowhere. Then the approved threads, each in its own dashed lane, so the
  // campaign's forward edge is on the map and not only under it.
  const open = openEndings(atlas);
  const frontier = frontierBoards(atlas);
  const last = atlas.spine[atlas.spine.length - 1];
  if (last && (open.length > 0 || frontier.length > 0)) {
    // Named for whatever the road actually ends on — the last chapter when its
    // own endings stop, or the board it handed the player to when they do not.
    const after = frontier[0]?.title ?? last.title;
    lanes.push({ arcSlug: `gap:${last.slug}`, kind: "gap", x: cursor, width: ATLAS_COL, rows: 0, title: "Not written yet", label: `After ${after}` });
    cursor += ATLAS_COL + ATLAS_LANE_GAP;
  }
  for (const thread of atlas.planned ?? []) {
    lanes.push({ arcSlug: `planned:${thread.slug}`, kind: "planned", x: cursor, width: ATLAS_COL, rows: 0, title: thread.title, label: "Approved thread · no board yet" });
    cursor += ATLAS_COL + ATLAS_LANE_GAP;
  }

  const groups: LaneGroup[] = alternativeGroups(atlas.spine, atlas.joins).map((members) => {
    const own = lanes.filter((lane) => members.includes(lane.arcSlug));
    const x = Math.min(...own.map((lane) => lane.x));
    const right = Math.max(...own.map((lane) => lane.x + lane.width));
    return { arcSlugs: members, x, width: right - x };
  });

  let deepest = 0;
  for (const spot of placed.values()) deepest = Math.max(deepest, spot.y);
  return { placed, lanes, groups, width: Math.max(0, cursor - ATLAS_LANE_GAP), rows: Math.round(deepest / ATLAS_ROW) + 1 };
}

// ------------------------------------------------------- the throughline

/**
 * The one thread the whole campaign is about. Matched against card text so
 * the ribbon across the top of the map is read off the boards, not tagged;
 * a chapter with no card that names him is shown going silent.
 */
export const ATLAS_THROUGHLINE = { label: "Where's Tino", pattern: /\btino\b/i };

export type ThreadBeat = { arcSlug: string; cards: number; last: { nodeId: string; title: string } | null };

/** Per chapter: how many cards carry the throughline, and the last of them in play order. */
export function throughline(atlas: Pick<CampaignAtlas, "spine" | "nodes" | "edges">): ThreadBeat[] {
  return atlas.spine.map((arc) => {
    const members = atlas.nodes.filter((node) => node.arcSlug === arc.slug);
    const ids = new Set(members.map((node) => node.id));
    const order = playOrder(members, atlas.edges.filter((edge) => ids.has(edge.from)));
    const carrying = members.filter((node) => node.carriesThread).sort((left, right) => (order.get(left.id) ?? 0) - (order.get(right.id) ?? 0));
    const last = carrying[carrying.length - 1];
    return { arcSlug: arc.slug, cards: carrying.length, last: last ? { nodeId: last.id, title: last.title } : null };
  });
}

// --------------------------------------------------- flavour choices, folded

/**
 * A choice whose every answer lands on the same next card is flavour: the
 * player picks, the pick is remembered, the road does not fork. Drawn as a
 * fan that re-merges it looks like a branch and is not one — ten of them and
 * the map looks like it branches far more than the story does. So when such
 * a choice has exactly one plain way in, it is folded into the card it left
 * from: that card gains "3 answers · all continue" and the choice card is not
 * drawn. Nothing on the board changes; the card count the page states is the
 * board's, and the fold is reported separately.
 */
export function foldFlavourChoices(atlas: CampaignAtlas): { atlas: CampaignAtlas; folded: number } {
  const outgoing = new Map<string, AtlasEdge[]>();
  const incoming = new Map<string, AtlasEdge[]>();
  for (const edge of atlas.edges) {
    outgoing.set(edge.from, [...(outgoing.get(edge.from) ?? []), edge]);
    incoming.set(edge.to, [...(incoming.get(edge.to) ?? []), edge]);
  }
  const byId = new Map(atlas.nodes.map((node) => [node.id, node]));
  const remap = new Map<string, string>();
  const foldedInto = new Map<string, NonNullable<AtlasNode["folded"]>>();
  for (const choice of atlas.nodes) {
    if (choice.kind !== "CHOICE") continue;
    const outs = outgoing.get(choice.id) ?? [];
    if (outs.length < 2 || outs.some((edge) => edge.condition) || new Set(outs.map((edge) => edge.to)).size !== 1) continue;
    const ins = incoming.get(choice.id) ?? [];
    if (ins.length !== 1) continue;
    const way = ins[0]!;
    const parent = byId.get(way.from);
    if (!parent || parent.kind === "ENDING" || parent.kind === "CHOICE" || way.label || way.condition || (outgoing.get(parent.id) ?? []).length !== 1 || foldedInto.has(parent.id) || remap.has(parent.id)) continue;
    remap.set(choice.id, parent.id);
    foldedInto.set(parent.id, { nodeId: choice.id, title: choice.title, answers: outs.map((edge) => edge.label ?? "").filter(Boolean) });
  }
  if (remap.size === 0) return { atlas, folded: 0 };

  const target = (id: string) => remap.get(id) ?? id;
  const nodes = atlas.nodes
    .filter((node) => !remap.has(node.id))
    .map((node) => (foldedInto.has(node.id) ? { ...node, folded: foldedInto.get(node.id) } : node));
  const edges: AtlasEdge[] = [];
  const seenEdge = new Set<string>();
  for (const edge of atlas.edges) {
    // The way into a folded choice disappears; its answers become one edge
    // out of the parent, labelled with how many there were.
    if (remap.has(edge.to)) continue;
    const from = target(edge.from);
    if (remap.has(edge.from)) {
      const key = `${from}>${edge.to}`;
      if (seenEdge.has(key)) continue;
      seenEdge.add(key);
      const fold = foldedInto.get(from)!;
      edges.push({ id: `fold:${edge.from}`, from, to: edge.to, label: `${fold.answers.length} answers · all continue`, condition: null });
      continue;
    }
    edges.push(edge);
  }
  const joins = atlas.joins.map((join) => ({ ...join, fromNode: join.fromNode ? target(join.fromNode) : null, toNode: join.toNode ? target(join.toNode) : null }));
  const companions = atlas.companions.map((companion) => ({ ...companion, atNode: target(companion.atNode) }));
  return { atlas: { ...atlas, nodes, edges, joins, companions }, folded: remap.size };
}

/**
 * How complete the campaign's connective tissue is, as a number the page can
 * state plainly. A map that shows gaps should also count them.
 */
export function atlasHealth(atlas: CampaignAtlas) {
  const gaps = atlas.joins.filter((join) => join.kind === "implied");
  return {
    chapters: atlas.spine.length,
    cards: atlas.nodes.length,
    branches: atlas.edges.length,
    handoffs: atlas.joins.filter((join) => join.kind === "handoff").length,
    flagJoins: atlas.joins.filter((join) => join.kind === "flag").length,
    gaps: gaps.length,
    gapLabels: gaps.map((join) => `${join.fromArc} → ${join.toArc}`),
    sideBoards: atlas.side.length,
    companions: atlas.companions.length,
    companionsWithoutChain: atlas.companionsWithoutChain.length,
    orphans: atlas.orphans.length,
    orphanClusters: atlas.orphanClusters.length,
    danglingEndings: atlas.danglingEndings.length,
    planned: atlas.planned.length,
    /** Everything the map is asking somebody to finish, as one number. */
    loose: gaps.length + atlas.danglingEndings.length + atlas.orphans.length,
  };
}

/**
 * Connected components over a set of boards, given the joins between them.
 * Used to group orphans: boards that reach each other but not the campaign.
 */
export function clusterBoards(boards: readonly AtlasArc[], joins: readonly AtlasJoin[]): AtlasArc[][] {
  const inSet = new Map(boards.map((arc) => [arc.slug, arc]));
  const neighbours = new Map<string, Set<string>>();
  for (const join of joins) {
    if (join.kind === "implied") continue;
    if (!inSet.has(join.fromArc) || !inSet.has(join.toArc)) continue;
    neighbours.set(join.fromArc, (neighbours.get(join.fromArc) ?? new Set<string>()).add(join.toArc));
    neighbours.set(join.toArc, (neighbours.get(join.toArc) ?? new Set<string>()).add(join.fromArc));
  }
  const seen = new Set<string>();
  const clusters: AtlasArc[][] = [];
  for (const arc of boards) {
    if (seen.has(arc.slug)) continue;
    const cluster: AtlasArc[] = [];
    const frontier = [arc.slug];
    seen.add(arc.slug);
    while (frontier.length > 0) {
      const slug = frontier.shift() as string;
      const found = inSet.get(slug);
      if (found) cluster.push(found);
      for (const next of neighbours.get(slug) ?? []) {
        if (seen.has(next)) continue;
        seen.add(next);
        frontier.push(next);
      }
    }
    clusters.push(cluster.sort((left, right) => left.title.localeCompare(right.title)));
  }
  return clusters.sort((left, right) => right.length - left.length);
}

// -------------------------------------------------------- what a lane holds

export type ChapterStats = { cards: number; decisions: number; endings: number; lines: number };
export const emptyChapterStats: ChapterStats = { cards: 0, decisions: 0, endings: 0, lines: 0 };

/**
 * What each chapter actually holds, for its lane banner: how many cards, how
 * many of them are decisions the player makes, how many exits, and how much of
 * it is voiced. A chapter with thirteen cards and one decision is a corridor;
 * the banner should say so without anybody having to count.
 */
export function chapterStats(atlas: Pick<CampaignAtlas, "nodes">): Map<string, ChapterStats> {
  const stats = new Map<string, ChapterStats>();
  for (const node of atlas.nodes) {
    const current = stats.get(node.arcSlug) ?? { ...emptyChapterStats };
    current.cards += 1;
    if (node.kind === "CHOICE") current.decisions += 1;
    if (node.kind === "ENDING") current.endings += 1;
    current.lines += node.lines;
    stats.set(node.arcSlug, current);
  }
  return stats;
}

/**
 * A branch condition, short enough to sit on a line.
 *
 * Conditions are free text the game interprets; by convention the flag slug
 * comes first and a prose gloss follows a dash ("defended-the-island — the
 * party held Forward Camp Kestrel"). The map wants the slug, because the slug
 * is the thing another chapter set, and a reader following the thread back
 * needs the name and not the sentence.
 */
export function shortCondition(condition: string, max = 44): string {
  const head = (condition.split(/\s+[—–-]{1,2}\s+/)[0] ?? condition).trim();
  if (head.length <= max) return head;
  // Cut on a word, not mid-word, unless the first word alone is most of the room.
  const cut = head.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max / 2 ? cut.slice(0, space) : cut).trimEnd()}…`;
}

// ------------------------------------------------------ how a card is played

/**
 * What the player actually does on a card, read off the board rather than
 * tagged by hand:
 *
 *   `decision` — the card is a CHOICE, or offers two or more labelled ways on.
 *                The player picks, and the pick is remembered.
 *   `played`   — the player acts or is addressed: a quest start or step, a
 *                dialogue, or any card with voiced lines on it.
 *   `passing`  — narration with one way out and nobody speaking. What is
 *                happening around the player while they walk through it.
 *
 * Endings are classified like anything else — an ending with lines is played,
 * a silent one is passing — because the question is about the player's hands,
 * not about where the card sits.
 */
export type Interaction = "decision" | "played" | "passing";

export function interactionOf(node: Pick<AtlasNode, "kind" | "lines">, outgoing: readonly Pick<AtlasEdge, "label">[]): Interaction {
  const labelled = outgoing.filter((edge) => edge.label?.trim()).length;
  if (node.kind === "CHOICE" || labelled >= 2) return "decision";
  if (node.kind === "QUEST_START" || node.kind === "QUEST_STEP" || node.kind === "DIALOGUE" || node.lines > 0) return "played";
  return "passing";
}

export function interactionCounts(atlas: Pick<CampaignAtlas, "nodes" | "edges">): Record<Interaction, number> {
  const outgoing = new Map<string, AtlasEdge[]>();
  for (const edge of atlas.edges) outgoing.set(edge.from, [...(outgoing.get(edge.from) ?? []), edge]);
  const counts: Record<Interaction, number> = { decision: 0, played: 0, passing: 0 };
  for (const node of atlas.nodes) counts[interactionOf(node, outgoing.get(node.id) ?? [])] += 1;
  return counts;
}
