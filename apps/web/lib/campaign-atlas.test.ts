import assert from "node:assert/strict";
import test from "node:test";
import { alternativeGroups, atlasHealth, chapterLabels, chapterStats, clusterBoards, foldFlavourChoices, frontierBoards, interactionCounts, interactionOf, isUnlinked, layoutSpine, longestPathDepth, openEndings, playOrder, shortCondition, throughline, ATLAS_COL, ATLAS_ROW, type CampaignAtlas } from "./campaign-atlas";

const node = (id: string, arcSlug: string, extra: Partial<CampaignAtlas["nodes"][number]> = {}) => ({
  id, key: id, kind: "SCENE" as const, title: id, arcSlug,
  endingKind: null, lines: 0, entry: false, terminal: false, carriesThread: false, ...extra,
});

test("longest-path depth puts a convergence below both of its branches", () => {
  const depth = longestPathDepth(["a", "b", "c", "d"], [
    { from: "a", to: "b" },
    { from: "a", to: "c" },
    { from: "b", to: "d" },
    { from: "c", to: "d" },
  ]);
  assert.equal(depth.get("a"), 0);
  assert.equal(depth.get("b"), 1);
  assert.equal(depth.get("c"), 1);
  // Shortest path would also say 1 here, and the merge would draw level with
  // the branches it merges. Longest is what makes a convergence read as one.
  assert.equal(depth.get("d"), 2);
});

test("a long leg pushes the convergence all the way down", () => {
  const depth = longestPathDepth(["a", "b1", "b2", "b3", "c", "end"], [
    { from: "a", to: "b1" }, { from: "b1", to: "b2" }, { from: "b2", to: "b3" }, { from: "b3", to: "end" },
    { from: "a", to: "c" }, { from: "c", to: "end" },
  ]);
  assert.equal(depth.get("end"), 4, "the ending sits below the longest road into it, not the shortest");
});

test("a cycle flattens instead of hanging the page", () => {
  const depth = longestPathDepth(["a", "b"], [{ from: "a", to: "b" }, { from: "b", to: "a" }]);
  // Neither node ever reaches indegree zero, so Kahn's queue starts empty and
  // both keep their initial depth. A board drawn with a loop still renders.
  assert.equal(depth.get("a"), 0);
  assert.equal(depth.get("b"), 0);
});

test("edges naming an unknown node, or a node naming itself, are ignored", () => {
  const depth = longestPathDepth(["a"], [{ from: "a", to: "ghost" }, { from: "a", to: "a" }]);
  assert.equal(depth.size, 1);
  assert.equal(depth.get("a"), 0);
});

test("each chapter gets its own lane, left to right in campaign order", () => {
  const atlas = {
    spine: [
      { slug: "one", title: "One", category: "MAINLINE" as const, isMainline: true, position: 0, status: "CANON" as const, locked: false, summary: null, hook: null, nodeCount: 2, region: null },
      { slug: "two", title: "Two", category: "MAINLINE" as const, isMainline: true, position: 1, status: "CANON" as const, locked: false, summary: null, hook: null, nodeCount: 1, region: null },
    ],
    nodes: [
      node("a", "one", { entry: true }),
      node("a-end", "one", { kind: "ENDING", terminal: true }),
      node("b", "two", { entry: true }),
    ],
    edges: [{ id: "e", from: "a", to: "a-end", label: null, condition: null }],
    joins: [{ kind: "handoff" as const, fromArc: "one", fromNode: "a-end", toArc: "two", toNode: null, label: "on" }],
  };
  const { placed, lanes } = layoutSpine(atlas);
  // Depth is per chapter, so the next chapter starts at the top of its own
  // lane rather than continuing the previous one downward. One global spine
  // was tried first and came out 87 rows deep and one card wide.
  assert.equal(placed.get("a")?.y, 0);
  assert.equal(placed.get("a-end")?.y, ATLAS_ROW, "a branch still runs downward inside its chapter");
  assert.equal(placed.get("b")?.y, 0, "the next chapter starts at the top of its own lane");
  assert.ok(placed.get("b")!.x > placed.get("a")!.x, "and to the right of the one before it");
  assert.deepEqual(lanes.map((lane) => lane.arcSlug), ["one", "two"], "lanes come back in campaign order");
});

test("a lane is as wide as its widest row, and no wider", () => {
  const wide = {
    spine: [{ slug: "one", title: "One", category: "MAINLINE" as const, isMainline: true, position: 0, status: "CANON" as const, locked: false, summary: null, hook: null, nodeCount: 3, region: null }],
    nodes: [node("a", "one", { entry: true }), node("l", "one"), node("r", "one")],
    edges: [
      { id: "e1", from: "a", to: "l", label: null, condition: null },
      { id: "e2", from: "a", to: "r", label: null, condition: null },
    ],
    joins: [],
  };
  const branching = layoutSpine(wide);
  assert.equal(branching.lanes[0]!.width, ATLAS_COL * 2, "two siblings on one row make a two-column lane");

  const linear = layoutSpine({ ...wide, nodes: [node("a", "one", { entry: true }), node("l", "one")], edges: [{ id: "e1", from: "a", to: "l", label: null, condition: null }] });
  assert.equal(linear.lanes[0]!.width, ATLAS_COL, "a chapter that never branches does not reserve the room");
});

test("cards sharing a row straddle the centre of their own lane", () => {
  const atlas = {
    spine: [{ slug: "one", title: "One", category: "MAINLINE" as const, isMainline: true, position: 0, status: "CANON" as const, locked: false, summary: null, hook: null, nodeCount: 3, region: null }],
    nodes: [node("a", "one", { entry: true }), node("l", "one"), node("r", "one")],
    edges: [
      { id: "e1", from: "a", to: "l", label: null, condition: null },
      { id: "e2", from: "a", to: "r", label: null, condition: null },
    ],
    joins: [],
  };
  const { placed, lanes } = layoutSpine(atlas);
  const centre = lanes[0]!.x + lanes[0]!.width / 2;
  assert.equal(placed.get("a")?.x, centre, "a lone card sits on its lane's centre line");
  const xs = [placed.get("l")!.x, placed.get("r")!.x].sort((a, b) => a - b);
  assert.ok(xs[0]! < centre && xs[1]! > centre, "two siblings straddle it");
  assert.equal((xs[0]! + xs[1]!) / 2, centre, "symmetrically");
});

test("an empty chapter still takes a lane rather than collapsing the map", () => {
  const { lanes, width } = layoutSpine({
    spine: [
      { slug: "empty", title: "Empty", category: "MAINLINE" as const, isMainline: true, position: 0, status: "CANON" as const, locked: false, summary: null, hook: null, nodeCount: 0, region: null },
      { slug: "one", title: "One", category: "MAINLINE" as const, isMainline: true, position: 1, status: "CANON" as const, locked: false, summary: null, hook: null, nodeCount: 1, region: null },
    ],
    nodes: [node("a", "one", { entry: true })],
    edges: [],
    joins: [],
  });
  assert.equal(lanes.length, 2);
  assert.equal(lanes[0]!.rows, 0);
  assert.ok(width > ATLAS_COL, "the empty chapter still occupies width, so nothing draws on top of it");
});

test("health counts each join kind apart, because they mean different things", () => {
  const arc = (slug: string) => ({ slug, title: slug, category: "MAINLINE" as const, isMainline: true, position: 0, status: "CANON" as const, locked: false, summary: null, hook: null, nodeCount: 0, region: null });
  const health = atlasHealth({
    spine: [arc("one"), arc("two")],
    nodes: [node("a", "one")],
    edges: [],
    side: [],
    companions: [],
    companionsWithoutChain: [],
    orphans: [],
    orphanClusters: [],
    danglingEndings: [],
    planned: [],
    joins: [
      { kind: "handoff", fromArc: "one", fromNode: "a", toArc: "two", toNode: null, label: "x" },
      { kind: "flag", fromArc: "one", fromNode: "a", toArc: "two", toNode: null, label: "y" },
      { kind: "implied", fromArc: "two", fromNode: null, toArc: "three", toNode: null, label: "z" },
    ],
  });
  assert.equal(health.handoffs, 1);
  assert.equal(health.flagJoins, 1);
  assert.equal(health.gaps, 1);
  assert.deepEqual(health.gapLabels, ["two → three"]);
});

test("boards are clustered by what they reach, so seven wired together read as one problem", () => {
  const arc = (slug: string) => ({ slug, title: slug, category: "SIDE_QUEST" as const, isMainline: false, position: 0, status: "CANON" as const, locked: false, summary: null, hook: null, nodeCount: 0, region: null });
  const boards = [arc("a"), arc("b"), arc("c"), arc("lonely")];
  const clusters = clusterBoards(boards, [
    { kind: "flag", fromArc: "a", fromNode: null, toArc: "b", toNode: null, label: "x" },
    { kind: "handoff", fromArc: "b", fromNode: null, toArc: "c", toNode: null, label: "y" },
    // A join reaching outside the set must not drag anything in with it.
    { kind: "flag", fromArc: "c", fromNode: null, toArc: "somewhere-else", toNode: null, label: "z" },
  ]);
  assert.equal(clusters.length, 2, "three wired boards and one on its own");
  assert.deepEqual(clusters[0]!.map((board) => board.slug), ["a", "b", "c"], "biggest cluster first");
  assert.deepEqual(clusters[1]!.map((board) => board.slug), ["lonely"]);
});

test("an implied gap never counts as a wire between two boards", () => {
  const arc = (slug: string) => ({ slug, title: slug, category: "SIDE_QUEST" as const, isMainline: false, position: 0, status: "CANON" as const, locked: false, summary: null, hook: null, nodeCount: 0, region: null });
  const clusters = clusterBoards([arc("a"), arc("b")], [
    { kind: "implied", fromArc: "a", fromNode: null, toArc: "b", toNode: null, label: "gap" },
  ]);
  // The whole point of an implied join is that nothing connects them, so it
  // must not be the thing that makes them look connected.
  assert.equal(clusters.length, 2);
});

test("a lane banner counts cards, decisions, exits and voiced lines per chapter", () => {
  const card = (id: string, arcSlug: string, kind: "SCENE" | "CHOICE" | "ENDING", lines: number) =>
    ({ id, key: id, kind, title: id, arcSlug, endingKind: null, lines, entry: false, terminal: false, carriesThread: false });
  const stats = chapterStats({ nodes: [card("a", "one", "SCENE", 4), card("b", "one", "CHOICE", 0), card("c", "one", "ENDING", 2), card("d", "two", "CHOICE", 1)] });
  assert.deepEqual(stats.get("one"), { cards: 3, decisions: 1, endings: 1, lines: 6 });
  assert.deepEqual(stats.get("two"), { cards: 1, decisions: 1, endings: 0, lines: 1 });
  assert.equal(stats.get("three"), undefined, "a chapter with no cards has no entry, and the banner falls back to zeros");
});

test("a branch condition is cut back to the flag that another chapter set", () => {
  assert.equal(shortCondition("defended-the-island — the party held Forward Camp Kestrel"), "defended-the-island");
  assert.equal(shortCondition("walked-the-east-road"), "walked-the-east-road");
  // Prose conditions stay prose, but never run the whole width of the map.
  assert.equal(shortCondition("The party holds Pearl prisoners or recovered intelligence worth the cargo space"), "The party holds Pearl prisoners or…");
});

test("a card is a decision, played, or passing, by what the player does on it", () => {
  const card = (kind: "SCENE" | "BEAT" | "CHOICE" | "QUEST_STEP" | "DIALOGUE" | "ENDING", lines: number) => ({ kind, lines });
  const one = [{ label: null }];
  const two = [{ label: "Go left" }, { label: "Go right" }];
  assert.equal(interactionOf(card("CHOICE", 0), one), "decision");
  assert.equal(interactionOf(card("SCENE", 0), two), "decision", "two labelled ways on is a choice whatever the kind says");
  assert.equal(interactionOf(card("QUEST_STEP", 0), one), "played");
  assert.equal(interactionOf(card("DIALOGUE", 0), one), "played");
  assert.equal(interactionOf(card("SCENE", 3), one), "played", "somebody speaks to the player");
  assert.equal(interactionOf(card("BEAT", 0), one), "passing");
  assert.equal(interactionOf(card("ENDING", 0), []), "passing");
  assert.equal(interactionOf(card("ENDING", 2), []), "played");
});

test("interaction counts add up to every card", () => {
  const node = (id: string, kind: "SCENE" | "CHOICE" | "QUEST_STEP", lines: number) => ({ id, key: id, kind, title: id, arcSlug: "one", endingKind: null, lines, entry: false, terminal: false, carriesThread: false });
  const counts = interactionCounts({
    nodes: [node("a", "SCENE", 0), node("b", "CHOICE", 0), node("c", "QUEST_STEP", 0), node("d", "SCENE", 1)],
    edges: [{ id: "e1", from: "a", to: "b", label: null, condition: null }],
  });
  assert.deepEqual(counts, { decision: 1, played: 2, passing: 1 });
});

// ----------------------------------------------------- read like a book

const arc = (slug: string, position: number, over: Partial<CampaignAtlas["spine"][number]> = {}) => ({
  slug, title: slug, category: "MAINLINE" as const, isMainline: true, position, status: "CANON" as const,
  locked: false, summary: null, hook: null, nodeCount: 0, region: null, ...over,
});
const edge = (from: string, to: string, label: string | null = null, condition: string | null = null) => ({ id: `${from}>${to}:${label ?? ""}`, from, to, label, condition });
const emptyAtlas = (over: Partial<CampaignAtlas>): CampaignAtlas => ({
  spine: [], nodes: [], edges: [], side: [], joins: [], companions: [], companionsWithoutChain: [],
  orphans: [], orphanClusters: [], danglingEndings: [], planned: [], ...over,
});

test("play order follows the edges from the first card, options in the order written", () => {
  // The database returned these alphabetically; the player meets them start,
  // choice, both options together, then their roads.
  const nodes = [node("b-road", "one"), node("a-road", "one"), node("choice", "one"), node("start", "one", { entry: true }), node("end", "one", { terminal: true })];
  const order = playOrder(nodes, [edge("start", "choice"), edge("choice", "b-road", "first"), edge("choice", "a-road", "second"), edge("b-road", "end"), edge("a-road", "end")]);
  assert.deepEqual([...order.entries()].sort((l, r) => l[1] - r[1]).map(([id]) => id), ["start", "choice", "b-road", "a-road", "end"]);
});

test("an isolated card is not where the chapter starts, whatever was written first", () => {
  const nodes = [node("stray", "one", { entry: true, terminal: true }), node("start", "one", { entry: true }), node("next", "one")];
  const order = playOrder(nodes, [edge("start", "next")]);
  assert.equal(order.get("start"), 0);
  assert.equal(order.get("stray"), 2, "the card nothing leads to or from comes last");
  assert.ok(isUnlinked(nodes[0]!));
  assert.ok(!isUnlinked(nodes[1]!));
});

test("two chapters handed off from the same parent are either/or and share a number", () => {
  const spine = [arc("prologue", 0), arc("hold", 1), arc("flee", 2), arc("city", 3)];
  const joins = [
    { kind: "handoff" as const, fromArc: "prologue", fromNode: "p-end-a", toArc: "hold", toNode: null, label: "hold" },
    { kind: "handoff" as const, fromArc: "prologue", fromNode: "p-end-b", toArc: "flee", toNode: null, label: "flee" },
    { kind: "handoff" as const, fromArc: "hold", fromNode: "h-end", toArc: "city", toNode: null, label: "on" },
    { kind: "handoff" as const, fromArc: "flee", fromNode: "f-end", toArc: "city", toNode: null, label: "on" },
  ];
  const groups = alternativeGroups(spine, joins);
  assert.deepEqual(groups, [["hold", "flee"]]);
  const labels = chapterLabels(spine, groups);
  assert.equal(labels.get("prologue"), "Chapter 1");
  assert.equal(labels.get("hold"), "Chapter 2A");
  assert.equal(labels.get("flee"), "Chapter 2B");
  assert.equal(labels.get("city"), "Chapter 3", "the chapter they rejoin in is numbered after both, not after four");
});

test("a chapter that hands off to its sibling is a sequence, not an alternative", () => {
  const spine = [arc("one", 0), arc("two", 1), arc("three", 2)];
  const joins = [
    { kind: "handoff" as const, fromArc: "one", fromNode: "a", toArc: "two", toNode: null, label: "" },
    { kind: "handoff" as const, fromArc: "one", fromNode: "b", toArc: "three", toNode: null, label: "" },
    { kind: "handoff" as const, fromArc: "two", fromNode: "c", toArc: "three", toNode: null, label: "" },
  ];
  assert.deepEqual(alternativeGroups(spine, joins), [], "three follows two, so they are not one-or-the-other");
});

test("a flavour choice folds into the card before it and its answers become one line", () => {
  const atlas = emptyAtlas({
    spine: [arc("one", 0)],
    nodes: [
      node("ask", "one", { kind: "DIALOGUE", entry: true }),
      node("answer", "one", { kind: "CHOICE" }),
      node("next", "one", { terminal: true }),
    ],
    edges: [edge("ask", "answer"), edge("answer", "next", "Say nothing."), edge("answer", "next", "He is gone."), edge("answer", "next", "Something took him.")],
    companions: [{ slug: "rook", title: "Rook", atArc: "one", atNode: "answer", namedOn: [], missions: [] }],
  });
  const { atlas: folded, folded: count } = foldFlavourChoices(atlas);
  assert.equal(count, 1);
  assert.deepEqual(folded.nodes.map((n) => n.id), ["ask", "next"], "the choice card is not drawn");
  assert.equal(folded.nodes[0]!.folded?.title, "answer");
  assert.deepEqual(folded.nodes[0]!.folded?.answers, ["Say nothing.", "He is gone.", "Something took him."]);
  assert.equal(folded.edges.length, 1, "three answers become one line");
  assert.equal(folded.edges[0]!.from, "ask");
  assert.equal(folded.edges[0]!.to, "next");
  assert.equal(folded.edges[0]!.label, "3 answers · all continue");
  assert.equal(folded.companions[0]!.atNode, "ask", "anything hung off the folded card moves with it");
  assert.equal(atlas.nodes.length, 3, "the board itself is untouched");
});

test("a real fork, a gated answer, or a choice with two ways in is never folded", () => {
  const base = emptyAtlas({
    spine: [arc("one", 0)],
    nodes: [node("ask", "one", { kind: "DIALOGUE", entry: true }), node("choice", "one", { kind: "CHOICE" }), node("l", "one"), node("r", "one")],
  });
  const fork = foldFlavourChoices({ ...base, edges: [edge("ask", "choice"), edge("choice", "l", "left"), edge("choice", "r", "right")] });
  assert.equal(fork.folded, 0, "different targets is a real decision");
  const gated = foldFlavourChoices({ ...base, edges: [edge("ask", "choice"), edge("choice", "l", "a"), edge("choice", "l", "b", "some-flag")] });
  assert.equal(gated.folded, 0, "a conditioned answer reads an earlier decision and stays visible");
  const twoWaysIn = foldFlavourChoices({ ...base, nodes: [...base.nodes, node("other", "one", { entry: true })], edges: [edge("ask", "choice"), edge("other", "choice"), edge("choice", "l", "a"), edge("choice", "l", "b")] });
  assert.equal(twoWaysIn.folded, 0, "a convergence point stays where two roads can see it");
});

test("the last chapter's endings that lead nowhere are the open end, and get an empty lane after them", () => {
  const atlas = emptyAtlas({
    spine: [arc("one", 0), arc("two", 1)],
    nodes: [
      node("a", "one", { entry: true }), node("a-end", "one", { kind: "ENDING", terminal: true }),
      node("b", "two", { entry: true }), node("b-end", "two", { kind: "ENDING", terminal: true }), node("b-end-2", "two", { kind: "ENDING", terminal: true }),
    ],
    edges: [edge("a", "a-end"), edge("b", "b-end"), edge("b", "b-end-2")],
    joins: [{ kind: "handoff", fromArc: "one", fromNode: "a-end", toArc: "two", toNode: null, label: "on" }],
    planned: [{ slug: "the-fuse", title: "The Fuse", summary: null }],
  });
  assert.deepEqual(openEndings(atlas).map((n) => n.id), ["b-end", "b-end-2"]);
  const { lanes, groups } = layoutSpine(atlas);
  assert.deepEqual(lanes.map((lane) => [lane.kind, lane.arcSlug]), [["chapter", "one"], ["chapter", "two"], ["gap", "gap:two"], ["planned", "planned:the-fuse"]]);
  assert.equal(lanes[2]!.label, "After two");
  assert.deepEqual(groups, []);
  // A campaign whose last chapter hands off somewhere has no open end.
  const closed = { ...atlas, joins: [...atlas.joins, { kind: "handoff" as const, fromArc: "two", fromNode: "b-end", toArc: "elsewhere", toNode: null, label: "" }, { kind: "handoff" as const, fromArc: "two", fromNode: "b-end-2", toArc: "elsewhere", toNode: null, label: "" }] };
  assert.equal(layoutSpine(closed).lanes.filter((lane) => lane.kind === "gap").length, 0);
});

test("cards on a row sit in play order, and the either/or bracket spans both sibling lanes", () => {
  const atlas = emptyAtlas({
    spine: [arc("p", 0), arc("hold", 1), arc("flee", 2)],
    nodes: [
      node("start", "p", { entry: true }), node("choice", "p", { kind: "CHOICE" }),
      node("z-first", "p", { kind: "ENDING", terminal: true }), node("a-second", "p", { kind: "ENDING", terminal: true }),
      node("h", "hold", { entry: true, terminal: true }), node("f", "flee", { entry: true, terminal: true }),
    ],
    edges: [edge("start", "choice"), edge("choice", "z-first", "Hold"), edge("choice", "a-second", "Flee")],
    joins: [
      { kind: "handoff", fromArc: "p", fromNode: "z-first", toArc: "hold", toNode: null, label: "" },
      { kind: "handoff", fromArc: "p", fromNode: "a-second", toArc: "flee", toNode: null, label: "" },
    ],
  });
  const { placed, lanes, groups } = layoutSpine(atlas);
  assert.ok(placed.get("z-first")!.x < placed.get("a-second")!.x, "the first option's card is on the left, alphabet or not");
  assert.equal(groups.length, 1);
  const hold = lanes.find((lane) => lane.arcSlug === "hold")!;
  const flee = lanes.find((lane) => lane.arcSlug === "flee")!;
  assert.equal(groups[0]!.x, hold.x);
  assert.equal(groups[0]!.width, flee.x + flee.width - hold.x);
  assert.equal(lanes[1]!.label, "Chapter 2A");
  assert.equal(lanes[2]!.label, "Chapter 2B");
});

test("the throughline says per chapter how many cards carry it and the last one in play order", () => {
  const atlas = emptyAtlas({
    spine: [arc("one", 0), arc("quiet", 1)],
    nodes: [
      node("a", "one", { entry: true, carriesThread: true, title: "Taken" }),
      node("b", "one", { carriesThread: false }),
      node("c", "one", { terminal: true, carriesThread: true, title: "Where is your partner?" }),
      node("q", "quiet", { entry: true, terminal: true }),
    ],
    edges: [edge("a", "b"), edge("b", "c")],
  });
  const beats = throughline(atlas);
  assert.deepEqual(beats, [
    { arcSlug: "one", cards: 2, last: { nodeId: "c", title: "Where is your partner?" } },
    { arcSlug: "quiet", cards: 0, last: null },
  ]);
});

test("the frontier is a board the last chapter hands off to that leads nowhere further", () => {
  const sill = { slug: "sill", title: "The Lever at the Sill", category: "SIDE_QUEST" as const, isMainline: false, position: 0, status: "CANON" as const, locked: false, summary: null, hook: null, nodeCount: 5, region: null };
  const atlas = emptyAtlas({
    spine: [arc("one", 0), arc("two", 1)],
    nodes: [
      node("a", "one", { entry: true }), node("a-end", "one", { kind: "ENDING", terminal: true }),
      node("b", "two", { entry: true }), node("b-end", "two", { kind: "ENDING", terminal: true }),
    ],
    edges: [edge("a", "a-end"), edge("b", "b-end")],
    side: [sill],
    joins: [
      { kind: "handoff", fromArc: "one", fromNode: "a-end", toArc: "two", toNode: null, label: "on" },
      { kind: "handoff", fromArc: "two", fromNode: "b-end", toArc: "sill", toNode: null, label: "the road up" },
    ],
  });
  // Every mainline ending is answered, so the old check sees no gap at all —
  // which is exactly how the largest hole in the game went invisible.
  assert.deepEqual(openEndings(atlas), []);
  assert.deepEqual(frontierBoards(atlas).map((board) => board.slug), ["sill"]);
  const { lanes } = layoutSpine(atlas);
  const gap = lanes.find((lane) => lane.kind === "gap");
  assert.ok(gap, "the map still draws an empty chapter after the board the road ends on");
  assert.equal(gap!.label, "The Lever at the Sill".replace(/^/, "After "), "and names the board, not the chapter");

  // Wire that board onward and the frontier moves off it.
  const carried = { ...atlas, joins: [...atlas.joins, { kind: "handoff" as const, fromArc: "sill", fromNode: "s-end", toArc: "beyond", toNode: null, label: "" }] };
  assert.deepEqual(frontierBoards(carried), []);
  assert.equal(layoutSpine(carried).lanes.filter((lane) => lane.kind === "gap").length, 0);
});

test("a side board the last chapter never reaches is not the frontier", () => {
  const stray = { slug: "stray", title: "Stray", category: "SIDE_QUEST" as const, isMainline: false, position: 0, status: "CANON" as const, locked: false, summary: null, hook: null, nodeCount: 1, region: null };
  const atlas = emptyAtlas({
    spine: [arc("one", 0)],
    nodes: [node("a", "one", { entry: true, terminal: true })],
    side: [stray],
    joins: [{ kind: "flag", fromArc: "one", fromNode: "a", toArc: "stray", toNode: null, label: "a flag, not a handoff" }],
  });
  assert.deepEqual(frontierBoards(atlas), [], "a flag join is not the road ending on it");
});
