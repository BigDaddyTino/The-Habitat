import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { parseStoryProse, storyProseLinkLabel, type ProseToken } from "@/lib/story-prose";

/**
 * Renders a line of codex prose carrying `[[slug]]` references, `**bold**`,
 * and `*italic*` emphasis using the shared `parseStoryProse` tokenizer.
 *
 * `[[slug|label]]` is deliberately NOT supported. The codex has no piped-link
 * syntax and never has — writing one renders as literal text in a dossier and
 * is invisible to the unwritten-link audit, so it fails silently twice.
 */

/** Slugs are kebab; entries are proper nouns. "elias-vey" → "Elias Vey". */
export function codexSlugLabel(slug: string) {
  return slug.split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}

function renderTokens(tokens: ProseToken[], keyPrefix: string): ReactNode[] {
  return tokens.map((token, index) => {
    const key = `${keyPrefix}-${index}`;
    if (token.kind === "text") return <Fragment key={key}>{token.text}</Fragment>;
    if (token.kind === "bold") return <strong key={key}>{renderTokens(token.children, key)}</strong>;
    if (token.kind === "italic") return <em key={key}>{renderTokens(token.children, key)}</em>;
    return (
      <Link key={`${key}-${token.slug}`} className="codex-ref" href={`/codex/bible/${token.slug}`}>
        {storyProseLinkLabel(codexSlugLabel(token.slug), token.elideLeadingThe)}
      </Link>
    );
  });
}

export function CodexProse({ text }: { text: string }) {
  return <>{renderTokens(parseStoryProse(text), "p")}</>;
}
