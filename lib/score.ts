import type { Section } from "./analyze";
import type { Category } from "./topics";

/**
 * How favorable to the reader the declared practices are. Fixed points, chosen by hand and shown next to each clause:
 * a category starts at `start`, adds the points of every topic found and stays between 0 and 10.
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

/** 0 to 10, or undefined when the category can't be judged. */
export function sectionScore({ id, items }: Pick<Section, "id" | "items">): number | undefined {
  const { start, missing } = RULES[id];
  if (!items.length) return missing;
  if (items[0].id === "other") return undefined;
  return Math.min(10, Math.max(0, items.reduce((sum, i) => sum + pointsOf(id, i.id), start)));
}

/** 0 to 100: the mean of the categories that can be judged. */
export function totalScore(sections: Pick<Section, "id" | "items">[]) {
  const scores = sections.map(sectionScore).filter((s) => s !== undefined);
  return Math.round((scores.reduce((a, b) => a + b, 0) / Math.max(scores.length, 1)) * 10);
}

/** Same bands for the total and the categories, on a 0 to 100 scale. */
export function band(score: number) {
  if (score >= 70) return { label: "Favorable to you", tone: "good" } as const;
  if (score >= 45) return { label: "Some reservations", tone: "mid" } as const;
  return { label: "Read with care", tone: "bad" } as const;
}

/** The band of the total, which the mean can push up over one very bad category: with any under 3 it stops at "Some reservations". */
export function verdict(sections: Pick<Section, "id" | "items">[]) {
  const weak = sections.some((s) => (sectionScore(s) ?? 10) < 3);
  return band(Math.min(totalScore(sections), weak ? 69 : 100));
}
