import type { Block } from "./fetchPolicy";
import { AFTERWARDS_IT, CANNOT_IT, deniedIt, DURATION_IT, KEEP_IT, REFUSALS_IT, RETENTION_IT, TOPICS_IT } from "./italian";
import { classify } from "./model";
import { CATEGORIES, CATEGORY_TEXT, DURATION, duration, placeOf, REFUSALS, TOPICS, type Category, type Lang } from "./topics";

export type Quote = { text: string; section: string; paragraph: number; confidence: number; byRule: boolean; place?: string };
/** `mentions` are all the sentences that say it, the quoted one included. */
export type Item = { id: string; title: string; text: string; short: string; denied: boolean; quote: Quote; mentions: string[] };
export type Section = { id: Category; items: Item[]; clauses: Quote[] };
export type Refusal = { id: string; label: string; quote: Pick<Quote, "text" | "section" | "paragraph" | "place"> };
/** A block of the policy cut into the same sentences the quotes are taken from, so that a quote can be found again in the whole text. */
export type Passage = { kind: Block["kind"]; sentences: string[] };
export type Analysis = { lang: Lang; words: number; clauses: number; sections: Section[]; refusals: Refusal[]; policy: Passage[] };

type Clause = { section: string; paragraph: number; units: string[]; context: string };

const MAX_WORDS = 150;
const count = (s: string) => s.split(/\s+/).filter(Boolean).length;

/** Splits a paragraph into sentences, keeping abbreviations such as "e.g." and "U.S." whole. */
export function sentences(text: string): string[] {
  const out: string[] = [];
  for (const part of text.split(/(?<=[.!?]["”)]?)\s+(?=["“«(]?[A-ZÀÈÉÌÒÙ])/)) {
    if (out.length && /\b(e\.g|i\.e|etc|inc|ltd|llc|corp|co|no|art|vs|u\.s|u\.k|dr|mr|ms|es|ecc|artt|lett|dott|s\.r\.l|s\.p\.a)\.$/i.test(out[out.length - 1])) out[out.length - 1] += ` ${part}`;
    else out.push(part);
  }
  return out;
}

/** Groups blocks into clauses: a paragraph, or a list together with the sentence that introduces it. */
export function toClauses(blocks: Block[]): Clause[] {
  const clauses: Clause[] = [];
  let section = "";
  let paragraph = 0;
  let previous: Block["kind"] = "heading";
  let context = ""; // the sentence that introduces the current list
  for (const { kind, text } of blocks) {
    if (kind === "heading") {
      section = text;
      paragraph = 0;
      context = "";
    } else {
      paragraph++;
      const last = clauses[clauses.length - 1];
      const listGoesOn = kind === "item" && last && (previous === "item" || (previous === "text" && context));
      if (listGoesOn && count(last.units.join(" ")) + count(text) <= MAX_WORDS) last.units.push(...sentences(text));
      else {
        let units: string[] = [];
        for (const s of sentences(text)) {
          if (units.length && count(units.join(" ")) + count(s) > MAX_WORDS) {
            clauses.push({ section, paragraph, units, context: "" });
            units = [];
          }
          units.push(s);
        }
        clauses.push({ section, paragraph, units, context: listGoesOn ? context : "" });
      }
      if (kind === "text") context = /:$/.test(text) ? sentences(text).at(-1)! : "";
    }
    previous = kind;
  }
  return clauses.filter((c) => count(c.units.join(" ")) >= 4);
}

/** The limit may sit in the sentence itself, in the one that introduces its list or in the title above it. Some options are in
 *  everyone's hands, such as an unsubscribe link, whatever rights they are listed with: there only the sentence counts. */
const HANDS_ON = ["cookies", "settings", "marketing", "location"];
const placeIn = ({ section, context, units }: Pick<Clause, "section" | "context" | "units">, text: string, id: string, lang: Lang) =>
  placeOf(text, lang) ?? (HANDS_ON.includes(id) ? undefined : placeOf(context, lang) ?? (/:$/.test(units[0]) ? placeOf(units[0], lang) : undefined) ?? placeOf(section, lang));

// The words right before a match deny it: "we do not sell", "never shared with". "Not only" and "not limited to" don't.
const DENIAL = /\b(?:do not|don['’]t|does not|doesn['’]t|did not|never|will not|won['’]t|are not|is not|aren['’]t|isn['’]t|not be|nor|cannot|neither)\b(?! (?:only|limited|just|necessarily))[^.;]{0,70}$/i;
// A "but" or "unless" in between turns it back: "we do not sell data but we share it with partners".
const TURN = /\b(?:but|however|unless|except|although|other than|instead|if you)\b/i;

// The denial may also follow, when the match is in the subject: "payment details are also excluded". A new subject or verb in between breaks the link.
const DENIED_AFTER = /^(?:(?!\b(?:we|you|they|it|which|that|is|are|was|were|may|can|will|to|for|when)\b)[^.;:]){0,100}\b(?:is|are|was|were|will be)(?: \w+)? (?:excluded|(?:not|never)(?: \w+)? (?:collected|recorded|captured))\b/i;

export function denied(sentence: string, at: number) {
  // With a "we" before, the match is more likely an object: "we collect payment details, and health data is excluded".
  if (DENIED_AFTER.test(sentence.slice(at)) && !/\bwe\b/i.test(sentence.slice(0, at)) && !/\buntil\b/i.test(sentence.slice(at)) && !TURN.test(sentence.slice(at))) return true;
  const hit = sentence.slice(0, at).match(DENIAL);
  if (hit) return !TURN.test(hit[0]);
  // "not sell or rent data" as a list item, "not based on selling".
  if (/\bnot (?:based on )?$/i.test(sentence.slice(0, at))) return true;
  // "no marketing", "without advertising": only right before the match.
  return /\b(?:no|without)(?: [\w-]+){0,2} $/i.test(sentence.slice(0, at)) && !/\bno (?:longer|later|matter)\b/i.test(sentence.slice(0, at).slice(-30));
}

// The network can miss a retention clause, so this rule adds the ones that state a time or a limit.
const RETENTION = /\b(?:retain|keep|store|retention|delete)\w*\b[^.;]{0,120}\b(?:(?:as|so) long as|for (?:a|the) (?:period|duration)|no longer (?:needed|necessary|required)|until|(?:within|for|after|up to)\b[^.;]{0,20}\b(?:day|week|month|year)s?)\b/i;

const KEEP = /\b(retain|retention|keep|kept|stor(e|ed|age)|delet|eras|remov|expir|anonymi)/i;

const COMMON: Record<Lang, Set<string>> = {
  en: new Set("the of and to in that for it with as on be by this are have from we you your our or".split(" ")),
  it: new Set("di e il la che per un una non i le del della dei delle da con al alla sono nel o si ai gli dati".split(" ")),
};
/** By the share of very common words: about 0.35 in policies of that language, under 0.1 in the others. */
export function languageOf(text: string): Lang | undefined {
  const words = text.toLowerCase().match(/\p{L}+/gu)?.slice(0, 3000) ?? [];
  const share = (lang: Lang) => words.filter((w) => COMMON[lang].has(w)).length / Math.max(words.length, 1);
  const lang = share("it") > share("en") ? "it" : "en";
  return share(lang) > (lang === "it" ? 0.24 : 0.18) ? lang : undefined;
}

/**
 * The network only knows policies and would find categories in any text, a recipe included. A policy talks about personal data
 * all along and in the first person: 87 well known ones read on 2026-12-19 have at least 5 such words and 14 "we" per thousand.
 * API docs, terms of service and encyclopedia entries fall short on one of the two.
 * Italian ones often speak of the "Titolare" and the "utente" instead of "we".
 * ponytail: a policy that never says "we" is refused, and a page where a company talks about privacy at length still passes.
 */
export function isPolicy(text: string, lang: Lang) {
  const perThousand = (re: RegExp) => ((text.match(re)?.length ?? 0) / count(text)) * 1000;
  if (lang === "it") return perThousand(/\bprivacy\b|\bdat[io] personal[ie]\b|\b(tuoi|suoi|vostri) dati\b|\binformazioni personali\b|\bGDPR\b|\bterz[ei]\b/gi) >= 4
    && perThousand(/\b(noi|ci|nostr[oaie]|titolare|interessat[oi]|utent[ei])\b|\p{L}{3,}iamo\b/giu) >= 10;
  return perThousand(/\bprivacy\b|\b(personal|your) (data|information)\b|\bGDPR\b|\bthird part(y|ies)\b/gi) >= 4 && perThousand(/\b(we|us|our)\b/gi) >= 10;
}

/**
 * What the policy says the reader can refuse, each with the sentence that says so. "You cannot unsubscribe" doesn't count, and a sentence
 * on what happens afterwards ("if you block cookies, some features will not work") is the quote only when there is no other.
 * One limited to some places comes after one that isn't.
 */
export function refusals(clauses: Clause[], lang: Lang): Refusal[] {
  const units = clauses.flatMap((c) => c.units.map((text) => ({ text, clause: c })));
  const cannot = lang === "it" ? CANNOT_IT : /\b(?:cannot|can['’]t|not able to|unable to)\b/i;
  const after = (text: string) => Number((lang === "it" ? AFTERWARDS_IT : /\b(?:if|when|once) you\b|\b(?:still|impair|affect|less relevant)\b/i).test(text));
  return REFUSALS.flatMap(({ id, label, re }) => {
    const found = units.filter(({ text }) => { const match = text.match(lang === "it" ? REFUSALS_IT[id] : re); return match && !cannot.test(text.slice(0, match.index! + match[0].length)); })
      .map(({ text, clause: c }) => ({ text, section: c.section, paragraph: c.paragraph, place: placeIn(c, text, id, lang) }));
    const last = (u: Refusal["quote"]) => (u.place ? 2 : 0) + after(u.text);
    const quote = found.sort((a, b) => last(a) - last(b))[0];
    return quote ? [{ id, label, quote }] : [];
  });
}

export async function analyze(blocks: Block[], lang: Lang = "en"): Promise<Analysis> {
  const it = lang === "it";
  const reOf = (topic: (typeof TOPICS)[number]) => (it ? (topic.re === DURATION ? DURATION_IT : TOPICS_IT[`${topic.category}/${topic.id}`]) : topic.re);
  const [retention, keep, isDenied] = it ? [RETENTION_IT, KEEP_IT, deniedIt] : [RETENTION, KEEP, denied];
  const clauses = toClauses(blocks);
  const full = clauses.map((c) => `${c.context} ${c.units.join(" ")}`.trim());
  const { scores, thresholds } = await classify(full, lang);
  const byRule = full.map((text) => retention.test(text));
  const has = (i: number, c: Category) => scores[i][c] >= thresholds[c] || (c === "retention" && byRule[i]);

  // Every sentence that matches a template inside a clause of that template's category can be its quote.
  type Candidate = { topic: (typeof TOPICS)[number]; clause: number; unit: string; match: RegExpMatchArray; no: boolean };
  const candidates: Candidate[] = [];
  const mentions = new Map<string, Set<string>>();
  const idOf = (topic: Candidate["topic"], no: boolean) => (no ? `${topic.id}-no` : topic.id);
  const keyOf = (topic: Candidate["topic"], no: boolean) => `${topic.category}/${idOf(topic, no)}`;
  for (const topic of TOPICS) {
    // Surest clauses first, and only a few quotes per topic: each one costs a run of the network.
    const left = { yes: 5, no: 5 };
    const order = clauses.map((_, i) => i).filter((i) => has(i, topic.category)).sort((a, b) => scores[b][topic.category] - scores[a][topic.category]);
    for (const i of order) {
      const clause = clauses[i];
      for (const unit of clause.units) {
        const match = unit.match(reOf(topic));
        if (!match) continue;
        // A time counts as retention only next to words about keeping or deleting: not "13 years old".
        if (topic.re === DURATION && !keep.test(unit)) continue;
        // For a list item the denial may sit in the sentence that introduces it.
        const no = isDenied(`${clause.context} ${unit}`, clause.context.length + 1 + match.index!);
        if (no && !topic.no) continue;
        mentions.set(keyOf(topic, no), (mentions.get(keyOf(topic, no)) ?? new Set()).add(unit));
        if (left[no ? "no" : "yes"]-- > 0) candidates.push({ topic, clause: i, unit, match, no });
      }
    }
  }

  // The quote is the candidate whose sentence, read on its own, the network finds clearest for that category.
  const units = [...new Set(candidates.map((c) => c.unit))];
  const unitScores = new Map((await classify(units, lang)).scores.map((s, i) => [units[i], s]));
  const rank = (c: Candidate) => {
    const length = count(c.unit);
    return unitScores.get(c.unit)![c.topic.category] + scores[c.clause][c.topic.category] - (length < 6 || length > 70 ? 0.5 : 0);
  };
  const quote = (i: number, text: string, category: Category, topic = ""): Quote => ({
    text, section: clauses[i].section, paragraph: clauses[i].paragraph, confidence: scores[i][category], byRule: scores[i][category] < thresholds[category],
    ...(category === "rights" && { place: placeIn(clauses[i], text, topic, lang) }),
  });

  const sections = CATEGORIES.map((id): Section => {
    const items: Item[] = [];
    for (const topic of TOPICS.filter((t) => t.category === id)) {
      for (const no of [false, true]) {
        const ranked = candidates.filter((c) => c.topic === topic && c.no === no).sort((a, b) => rank(b) - rank(a));
        if (!ranked.length) continue;
        // A right given to all is quoted before the same one given in some places, when its sentence is nearly as clear.
        const best = (id === "rights" && ranked.find((c) => rank(c) > rank(ranked[0]) - 0.5 && !placeIn(clauses[c.clause], c.unit, topic.id, lang))) || ranked[0];
        const fill = (s: string) => (topic.re === DURATION ? s.replace("{match}", duration(best.match)) : s);
        items.push({
          id: idOf(topic, no), denied: no, mentions: [...mentions.get(keyOf(topic, no))!], short: fill(topic.short),
          title: no ? topic.no!.title : topic.title, text: no ? topic.no!.text : fill(topic.text),
          quote: quote(best.clause, best.unit, id, topic.id),
        });
      }
    }
    const found = clauses.map((_, i) => i).filter((i) => has(i, id)).sort((a, b) => scores[b][id] - scores[a][id]);
    // The network recognized the category but no template covers the wording: the clause speaks for itself.
    if (!items.length && found.length)
      items.push({ id: "other", denied: false, mentions: [], short: "", title: CATEGORY_TEXT[id].title, text: "The policy mentions this, but in words we can't sum up. Read the original clause.", quote: quote(found[0], clauses[found[0]].units.join(" "), id) });
    return { id, items, clauses: found.map((i) => quote(i, clauses[i].units.join(" "), id)) };
  });

  return {
    lang, words: count(full.join(" ")), clauses: clauses.length, sections, refusals: refusals(clauses, lang),
    policy: blocks.map(({ kind, text }) => ({ kind, sentences: kind === "heading" ? [text] : sentences(text) })),
  };
}
