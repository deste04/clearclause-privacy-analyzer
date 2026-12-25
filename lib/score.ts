import type { Section } from "./analyze";
import type { Category } from "./topics";

/**
 * How favorable to the reader the declared practices are. Fixed points, chosen by hand and shown next to each clause:
 * a category starts at `start`, gains points up to 10 and then loses the others, down to 0: a 10 has nothing against it.
 * `missing` is the score when nothing was found: 0 where saying nothing leaves the reader without an answer,
 * undefined (left out of the total) where the network may simply have missed it.
 */
const RULES: Record<Category, { start: number; missing?: number; points: Record<string, number> }> = {
  collection: { start: 10, points: { biometric: -2, health: -2, addressbook: -1.5, identity: -1, location: -1, others: -1, activity: -1, cookies: -0.5, device: -0.5, payment: -0.5, content: -0.5, demographic: -0.5 } },
  usage: { start: 10, points: { ai: -3, "ai-no": 1, personalize: -2, improve: -1 } },
  sharing: { start: 10, points: { sale: -4, "sale-no": 1, advertisers: -3, "advertisers-no": 1, affiliates: -1, analytics: -1, merger: -1, abroad: -1, public: -0.5, providers: -0.5 } },
  retention: { start: 3, missing: 0, points: { period: 5, delete: 2, forever: -3 } },
  security: { start: 2, missing: 0, points: { encryption: 3, access: 2.5, login: 1.5, measures: 1 } },
  rights: { start: 0, missing: 0, points: { access: 2, delete: 2, correct: 1.5, portability: 1.5, object: 1, optout: 1, consent: 0.5, complaint: 0.5, cookies: 0.5, settings: 0.5 } },
  profiling: { start: 10, points: { ads: -3, "ads-no": 1, tracking: -2.5, inference: -2, marketing: -1, content: -1, "dnt-no": -1, automated: -1, "automated-no": 0.5 } },
};

export const pointsOf = (category: Category, itemId: string) => RULES[category].points[itemId] ?? 0;

/** The colour of a practice in the policy's text: green adds points, amber takes some away, red takes 2 or more. None when the score doesn't change. */
export const toneOf = (points: number) => (points > 0 ? "good" : points <= -2 ? "bad" : points < 0 ? "mid" : undefined);

/** What the topics found add and take away. */
function changes({ id, items }: Pick<Section, "id" | "items">) {
  const all = items.map((i) => pointsOf(id, i.id));
  return { gained: all.filter((p) => p > 0).reduce((a, b) => a + b, 0), lost: -all.filter((p) => p < 0).reduce((a, b) => a + b, 0) };
}

/** 0 to 10, or undefined when the category can't be judged. */
export function sectionScore({ id, items }: Pick<Section, "id" | "items">): number | undefined {
  const { start, missing } = RULES[id];
  if (!items.length) return missing;
  if (items[0].id === "other") return undefined;
  const { gained, lost } = changes({ id, items });
  return Math.max(0, Math.min(10, start + gained) - lost);
}

const points = (n: number) => `${n.toLocaleString("en-US")} ${n === 1 ? "point" : "points"}`;

/** How the score of a category comes out, in words. Empty when it isn't rated. */
export function scoreExplained(section: Pick<Section, "id" | "items">) {
  const score = sectionScore(section);
  const { start } = RULES[section.id];
  if (score === undefined) return "";
  if (!section.items.length) {
    const sum = [start, ...Object.values(RULES[section.id].points).filter((p) => p > 0)].join(" + ");
    return `The score is 0 because we found none of these. ${start ? `Finding at least one gives ${points(start)} to start with, and finding them all gives 10 (${sum}).` : "Each one would add its own points, up to 10."}`;
  }
  const { gained, lost } = changes(section);
  if (!gained && !lost) return `The score starts from ${points(start)} and nothing we found changes it.`;
  const gains = gained && `gains ${points(gained)}${start + gained > 10 ? " up to the maximum of 10" : ""}`;
  const end = Math.min(10, start + gained) - lost < 0 ? "stops at 0, the minimum" : `ends at ${score.toLocaleString("en-US")}`;
  return `The score starts from ${points(start)}, ${[gains, lost && `loses ${points(lost)}`].filter(Boolean).join(", then ")} for what we found and ${end}.`;
}

/** 0 to 100: the mean of the categories that can be judged. */
export function totalScore(sections: Pick<Section, "id" | "items">[]) {
  const scores = sections.map(sectionScore).filter((s) => s !== undefined);
  return Math.round((scores.reduce((a, b) => a + b, 0) / Math.max(scores.length, 1)) * 10);
}

/** The practices that cost the most points, worst first. */
export function worst(sections: Section[], max = 3) {
  return sections.flatMap(({ id, items }) => items.map((item) => ({ item, category: id, points: pointsOf(id, item.id) })))
    .filter((w) => w.points < 0).sort((a, b) => a.points - b.points).slice(0, max);
}

/** Same bands for the total and the categories, on a 0 to 100 scale. */
export function band(score: number) {
  if (score >= 70) return { label: "Favorable to you", tone: "good" } as const;
  if (score >= 45) return { label: "Some reservations", tone: "mid" } as const;
  return { label: "Read with care", tone: "bad" } as const;
}
