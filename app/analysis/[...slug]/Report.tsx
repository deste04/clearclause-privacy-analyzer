"use client";

import Image from "next/image";
import { createContext, Fragment, startTransition, useContext, useEffect, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { usePathname, useSearchParams } from "next/navigation";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Badge } from "@astryxdesign/core/Badge";
import { Collapsible } from "@astryxdesign/core/Collapsible";
import { Divider } from "@astryxdesign/core/Divider";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { Outline } from "@astryxdesign/core/Outline";
import { ScrollableArea } from "@astryxdesign/core/ScrollableArea";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { animate } from "motion/mini";
import { ArrowDown, RotateCcw, SquareArrowOutUpRight } from "lucide-react";
import ReactCountryFlag from "react-country-flag";
import { Scan } from "loading-dev";
import type { Analysis, Item, Passage, Refusal, Section } from "@/lib/analyze";
import { hostOf, logoOf, nameOfSlug, siteBySlug, urlOfSlug } from "@/lib/sites";
import { band, pointsOf, scoreExplained, sectionScore, toneOf, totalScore, worst } from "@/lib/score";
import { isHtml } from "@/lib/fileText";
import { flagsOf, ACTIONS, CATEGORIES, CATEGORY_TEXT, notFound, type Category } from "@/lib/topics";
import { ICONS } from "../../categoryIcons";
import { CountUp } from "../../CountUp";
import { FileBox } from "../../FileBox";
import { PasteBox } from "../../PasteBox";

type Result = Analysis & { title: string; truncated: boolean; analyzedAt: number };
type Outcome = { key: string; result?: Result; error?: string; unread?: boolean };

// Results seen in this tab: going back to one shows it at once.
const seen = new Map<string, Result>();

async function load(key: string, url: string, pasted: boolean): Promise<Outcome> {
  const hit = seen.get(key);
  if (hit) return { key, result: hit };
  const text = pasted ? sessionStorage.getItem(key) : undefined;
  if (pasted && !text) return { key, error: "The pasted text is no longer available" };
  if (!url && !text) return { key, error: "The policy link is missing" };
  try {
    const res = await fetch("/api/analyze", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(text && isHtml(text) ? { html: text } : { url, text }) });
    const data = await res.json();
    if (!res.ok) return { key, error: data.error, unread: data.unread };
    seen.set(key, data);
    return { key, result: data };
  } catch {
    return { key, error: "Something went wrong. Try again" };
  }
}

/** Opens the original page at the quoted sentence (text fragment: browsers scroll to it and highlight it). */
function quoteLink(url: string, text: string) {
  const words = text.split(" ");
  const encode = (w: string[]) => encodeURIComponent(w.join(" ")).replace(/-/g, "%2D");
  const fragment = words.length <= 12 ? encode(words) : `${encode(words.slice(0, 6))},${encode(words.slice(-6))}`;
  return `${url.replace(/#.*$/, "")}#:~:text=${fragment}`;
}

const list = (items: string[]) => new Intl.ListFormat("en").format(items);

/** The section in one sentence, made of its topics' short forms. */
function summary({ id, items }: Section) {
  const yes = items.filter((i) => !i.denied && i.short);
  const shorts = yes.map((i) => i.short);
  const noSale = items.some((i) => i.id === "sale-no") && !items.some((i) => i.id === "sale");
  if (!items.length) return CATEGORY_TEXT[id].missing;
  if (!shorts.length) return items[0].text;
  switch (id) {
    case "collection": return `It collects ${list(shorts)}.`;
    case "usage": return `It uses your data to ${list(shorts)}.`;
    case "sharing": return `Your data can reach ${list(shorts)}.${noSale ? " It says it does not sell it." : ""}`;
    case "retention": {
      const period = yes.find((i) => i.id === "period");
      return period ? `It gives at least one exact time, ${period.short}. Check which data it covers.` : `It keeps it ${list(shorts)}, without a number of days or months.`;
    }
    case "security": return `It mentions ${list(shorts)}.`;
    case "rights": return `You can ${list(shorts)}.`;
    case "profiling": return `It mentions ${list(shorts)}.`;
  }
}

/** The language of the policy, for screen readers: the quotes are in it, the rest of the page is in English. */
const PolicyLang = createContext("en");
const PolicyText = createContext<Passage[]>([]);

/** The address of a sentence in the whole policy. */
const sentenceId = (passage: number, sentence: number) => `policy-${passage}-${sentence}`;

/** Where the whole policy has a quote: its sentence, or the first one when the quote is a whole clause. The same words can come back
 *  in several places, so the search starts from the quote's own paragraph, and from the top only if that finds nothing. */
function findQuote(policy: Passage[], { text, section, paragraph }: Refusal["quote"]) {
  let heading = "", count = 0;
  const start = policy.findIndex(({ kind, sentences }) => {
    if (kind === "heading") { heading = sentences[0]; count = 0; } else count++;
    return kind !== "heading" && heading === section && count === paragraph;
  });
  for (const from of [Math.max(start, 0), 0]) for (const matches of [(s: string) => s === text, (s: string) => text.startsWith(`${s} `)]) {
    for (let i = from; i < policy.length; i++) {
      const at = policy[i].kind === "heading" ? -1 : policy[i].sentences.findIndex(matches);
      if (at >= 0) return sentenceId(i, at);
    }
  }
}

/** Lights an element up for a moment, to show where a link has led. */
function lightUp(el: HTMLElement | null) {
  const light = (percent: number) => `color-mix(in srgb, var(--color-text-primary) ${percent}%, transparent)`;
  // The shadow widens the light past the text, which has no padding of its own on the sides.
  if (el) animate(el, { backgroundColor: [light(12), light(12), light(0)], boxShadow: [12, 12, 0].map((p) => `8px 0 ${light(p)}, -8px 0 ${light(p)}`) }, { duration: 1.6, ease: "easeOut" });
}

/** The whole paragraph lights up, as an explanation does, and the sentence in it twice as much. */
function revealSentence(id: string) {
  const sentence = document.getElementById(id);
  lightUp(sentence);
  lightUp(sentence?.closest<HTMLElement>("li, p") ?? null);
}

function Original({ quote }: { quote: Refusal["quote"] }) {
  const lang = useContext(PolicyLang);
  const id = findQuote(useContext(PolicyText), quote);
  const place = quote.section && `${quote.section},`;
  return (
    <figure className="original">
      <blockquote lang={lang}><Text textWrap="pretty">{quote.text}</Text></blockquote>
      <figcaption>
        {id ? (
          <Link href={`#${id}`} onClick={() => revealSentence(id)}>
            {/* On two lines the arrow stays with the last words, which never part from their number. */}
            {place} <span style={{ whiteSpace: "nowrap" }}>paragraph {quote.paragraph} <ArrowDown size={13} aria-label="In the whole policy" style={{ display: "inline", verticalAlign: "-2px" }} /></span>
          </Link>
        ) : <Text type="supporting" color="secondary">{place} paragraph {quote.paragraph}</Text>}
      </figcaption>
    </figure>
  );
}


const signed = (n: number) => n.toLocaleString("en-US", { signDisplay: "always" });
function Points({ value }: { value: number }) {
  return <span className="pill" data-tone={value > 0 ? "good" : "bad"}>{signed(value)} {Math.abs(value) === 1 ? "point" : "points"}</span>;
}

/** Opens the section of an explanation, which must be on the page before it can scroll there, and lights the explanation up for a moment. */
function reveal(onOpen: (id: Category) => void, category: Category, itemId: string) {
  flushSync(() => onOpen(category));
  const el = document.getElementById(anchorOf(category, itemId));
  lightUp(el);
  return el;
}

/** The practices that weigh the most on the score, for who only has a moment. */
function KnowFirst({ sections, onOpen }: { sections: Section[]; onOpen: (id: Category) => void }) {
  const found = worst(sections);
  if (!found.length) return null;
  return (
    <VStack gap={4}>
      <VStack gap={1}>
        <Heading level={2}>What to know first</Heading>
        <Text color="secondary" textWrap="pretty">{found.length > 1 ? "The practices that cost this policy the most points" : "The practice that costs this policy the most points"}</Text>
      </VStack>
      <Grid columns={{ minWidth: 260, max: 3 }} gap={4}>
        {/* Buttons and not links: with an href the card skips onClick from the keyboard. */}
        {found.map(({ item, category, points }) => {
          const Icon = ICONS[category];
          return (
            <ClickableCard key={category + item.id} label={`${item.title}, see the clause`} onClick={() => reveal(onOpen, category, item.id)?.scrollIntoView()} padding={5} className="result-card">
              <VStack gap={3} className="know-first">
                <HStack gap={2} vAlign="center" hAlign="between">
                  <HStack gap={2} vAlign="center">
                    <Icon size={18} aria-hidden style={{ flex: "none" }} />
                    <Text type="supporting" color="secondary">{CATEGORY_TEXT[category].title}</Text>
                  </HStack>
                  <Points value={points} />
                </HStack>
                <VStack gap={1}>
                  <Heading level={3}>{item.title}</Heading>
                  <Text color="secondary" textWrap="pretty">{item.text}</Text>
                </VStack>
                <HStack gap={1} vAlign="center"><Text weight="medium">See the clause</Text><ArrowDown size={14} aria-hidden /></HStack>
              </VStack>
            </ClickableCard>
          );
        })}
      </Grid>
    </VStack>
  );
}

type Option = { label: string; quote: Refusal["quote"] };

/** The rights found in the policy, as things to do, without the ones already among the refusals. */
function actionsOf({ sections, refusals }: Result): Option[] {
  const items = sections.find((s) => s.id === "rights")?.items ?? [];
  const covered = (id: string) => (id === "optout" && refusals.length > 0) || refusals.some((r) => r.id === id);
  return ACTIONS.flatMap(([id, label]) => { const item = items.find((i) => i.id === id); return item && !covered(id) ? [{ label, quote: item.quote }] : []; }).sort(anywhereFirst).slice(0, 6);
}

/** What is offered only in some places goes last. */
const anywhereFirst = (a: Option, b: Option) => Number(!!a.quote.place) - Number(!!b.quote.place);

/** Where the option is offered, when the policy limits it. The flags are the system's emoji: no request to other sites. */
function Place({ name }: { name: string }) {
  const flags = [...new Set(flagsOf(name))];
  return <Badge label={name} icon={flags.length > 0 && <span aria-hidden>{flags.map((f) => <ReactCountryFlag key={f} countryCode={f} />)}</span>} />;
}

/** `alone` is a card with no other beside it: as wide as the page, with its list on two columns. */
function Options({ title, options, url, alone }: { title: string; options: Option[]; url: string; alone: boolean }) {
  return (
    <Card padding={5} className="result-card">
      <VStack gap={3}>
        <Heading level={3}>{title}</Heading>
        <ul className={alone ? "options options-wide" : "options"}>
          {options.map(({ label, quote }) => {
            const name = <span className="option-label">{label}{quote.place && <Place name={quote.place} />}</span>;
            return <li key={label}>
              {url ? (
                <Link href={quoteLink(url, quote.text)} target="_blank" rel="noreferrer">
                  <HStack gap={1} vAlign="center">{name}<SquareArrowOutUpRight size={13} aria-label="Opens in a new tab" style={{ flex: "none" }} /></HStack>
                </Link>
              ) : (
                // A pasted text or a page read by the extension has no address to open: the sentence shows here.
                <Collapsible defaultIsOpen={false} trigger={<Text>{name}</Text>}><div className="option-quote"><Original quote={quote} /></div></Collapsible>
              )}
            </li>;
          })}
        </ul>
      </VStack>
    </Card>
  );
}

function CanDo({ result, url }: { result: Result; url: string }) {
  const refusals = [...result.refusals].sort(anywhereFirst);
  const actions = actionsOf(result);
  const limited = [...refusals, ...actions].some((o) => o.quote.place);
  if (!refusals.length && !actions.length) return null;
  const alone = !refusals.length || !actions.length;
  return (
    <VStack gap={4}>
      <VStack gap={1}>
        <Heading level={2}>What you can do</Heading>
        <Text color="secondary" textWrap="pretty">The policy mentions these options, {limited ? "some only for the places on their label" : "which can depend on where you live"}, and each one opens the sentence about it</Text>
      </VStack>
      <Grid columns={{ minWidth: 300, max: alone ? 1 : 2 }} gap={4}>
        {refusals.length > 0 && <Options title="You can refuse" options={refusals} url={url} alone={alone} />}
        {actions.length > 0 && <Options title={refusals.length ? "You can also" : "You can"} options={actions} url={url} alone={alone} />}
      </Grid>
    </VStack>
  );
}

/** The address of an explanation in the page: its category is a section, the topic a place inside it. */
const anchorOf = (category: Category, itemId: string) => `${category}-${itemId}`;

function Explained({ item, category }: { item: Item; category: Category }) {
  const points = pointsOf(category, item.id);
  return (
    <div id={anchorOf(category, item.id)} className="explained">
      <VStack gap={1}>
        <Heading level={3}>{item.title}</Heading>
        <Text color="secondary" textWrap="pretty">{item.text}</Text>
        {points ? <Points value={points} /> : <Text type="supporting" color="secondary">Doesn&rsquo;t change the score</Text>}
      </VStack>
      <Original quote={item.quote} />
    </div>
  );
}

/** The total as a ring that fills up; the number in the middle says the same, so the drawing is hidden from screen readers. */
function Ring({ value, tone }: { value: number; tone: string }) {
  return (
    <div className="ring" data-tone={tone} style={{ "--v": value } as CSSProperties}>
      <svg viewBox="0 0 120 120" aria-hidden>
        {/* pathLength makes the circle 100 long, so the score is the dash; the CSS draws both arcs from --v. */}
        <circle cx="60" cy="60" r="52" pathLength={100} className="ring-track" />
        <circle cx="60" cy="60" r="52" pathLength={100} className="ring-value" />
      </svg>
      <div className="ring-label">
        <Text type="display-1" weight="semibold" display="block" hasTabularNumbers color="inherit"><CountUp value={value} /></Text>
        <Text type="supporting" color="secondary">out of 100</Text>
      </div>
    </div>
  );
}

/** The same ring while the policy is being read: an arc goes round, with no number, since we don't know how far along it is. */
function ReadingRing() {
  return (
    <div className="ring is-reading" aria-hidden style={{ "--v": 22 } as CSSProperties}>
      <svg viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="52" pathLength={100} className="ring-track" />
        <circle cx="60" cy="60" r="52" pathLength={100} className="ring-value" />
      </svg>
      <div className="ring-label"><Scan size={44} /></div>
    </div>
  );
}

/** "Best on security, weakest on data collected." */
function highlights(sections: Section[]) {
  const rated = sections.flatMap((s) => { const score = sectionScore(s); return score === undefined ? [] : [{ name: CATEGORY_TEXT[s.id].title.toLowerCase(), score }]; })
    .sort((a, b) => b.score - a.score);
  const [best, worst] = [rated[0], rated[rated.length - 1]];
  return !best || best.score === worst.score ? "" : `Best on ${best.name}, weakest on ${worst.name}.`;
}

/** An expected topic with no clause: same row as the found ones, greyed out, with an empty box where the quote would be. */
function Absent({ topic, category }: { topic: ReturnType<typeof notFound>[number]; category: Category }) {
  const points = pointsOf(category, topic.id);
  return (
    <div className="explained">
      <VStack gap={1}>
        <Heading level={3} color="secondary">{topic.title}</Heading>
        <Text color="secondary" textWrap="pretty">We found no mention of {topic.name}.</Text>
        <span className="pill pill-absent">Not found</span>
      </VStack>
      <div className="absent">
        <Text type="supporting" color="secondary" textWrap="pretty">There is no clause to show: the policy may not say it, or we may have missed it. If it were there, it would add {points} {points === 1 ? "point" : "points"}.</Text>
      </div>
    </div>
  );
}

type ChapterProps = { section: Section; isOpen: boolean; onOpenChange: (open: boolean) => void };

function Chapter({ section, isOpen, onOpenChange }: ChapterProps) {
  const Icon = ICONS[section.id];
  const { title, missing } = CATEGORY_TEXT[section.id];
  const score = sectionScore(section);
  const { items, clauses } = section;
  const absent = notFound(section.id, items.map((i) => i.id));
  return (
    <section id={section.id} className="chapter">
      <Card padding={6} className="result-card">
        <VStack gap={4}>
          <HStack gap={3} vAlign="center" hAlign="between">
            <HStack gap={3} vAlign="center"><Icon size={22} aria-hidden style={{ flex: "none" }} /><Heading level={2}>{title}</Heading></HStack>
            {score === undefined
              ? <Text type="supporting" color="secondary">Not rated</Text>
              : <span className="pill pill-lg" data-tone={band(score * 10).tone}>{score.toLocaleString("en-US")}/10</span>}
          </HStack>
          <Text textWrap="pretty">{items.length ? summary(section) : `${missing}. It may be missing, or we may not have recognized it.`}</Text>
          {items.length > 0 && absent.length > 0 && <Text type="supporting" color="secondary" textWrap="pretty">Not found: {absent.map((a) => a.name).join(", ")}.</Text>}
          {items.length + absent.length > 0 && (
            <Collapsible
              isOpen={isOpen}
              onOpenChange={onOpenChange}
              chevronPosition="start"
              trigger={<Text weight="medium" display="block" className="chapter-trigger" textWrap="pretty">{!items.length ? "What we looked for" : `${items.length === 1 ? "Explanation and original clause" : `${items.length} explanations and original clauses`}${absent.length ? `, ${absent.length} not found` : ""}`}</Text>}
            >
              {score !== undefined && <Text type="supporting" color="secondary" display="block" textWrap="pretty" className="score-explained">{scoreExplained(section)}</Text>}
              <div className="explanations">{items.map((item) => <Explained key={item.id} item={item} category={section.id} />)}{absent.map((a) => <Absent key={a.id} topic={a} category={section.id} />)}</div>
              {clauses.length > 0 && <Collapsible
                defaultIsOpen={false}
                chevronPosition="start"
                trigger={<Text weight="medium">{clauses.length === 1 ? "The recognized clause" : `All ${clauses.length} recognized clauses`}</Text>}
              >
                <VStack gap={4} style={{ paddingBlockStart: "var(--spacing-3)" }}>
                  {clauses.map((c, i) => (
                    <VStack key={i} gap={1}>
                      <Text type="supporting" color="secondary" hasTabularNumbers>
                        {c.byRule ? "Found by a fixed rule" : `Network confidence ${Math.round(c.confidence * 100)}%`}
                      </Text>
                      <Original quote={c} />
                    </VStack>
                  ))}
                </VStack>
              </Collapsible>}
            </Collapsible>
          )}
        </VStack>
      </Card>
    </section>
  );
}

type Mark = { id: string; title: string; category: Category; points: number; quoted: boolean };

/** What each sentence says, by its text: first what it is quoted for, then what weighs more on the score. */
function marksOf(sections: Section[]) {
  const marks = new Map<string, Mark[]>();
  for (const { id: category, items } of sections) for (const { id, title, quote, mentions } of items) {
    for (const text of mentions) marks.set(text, [...(marks.get(text) ?? []), { id, title, category, points: pointsOf(category, id), quoted: text === quote.text }]);
  }
  for (const found of marks.values()) found.sort((a, b) => Number(b.quoted) - Number(a.quoted) || Math.abs(b.points) - Math.abs(a.points));
  return marks;
}

const LEGEND = [["bad", "Counts a lot against it"], ["mid", "Counts a little against it"], ["good", "Counts in its favor"], ["none", "Doesn’t change the score"]] as const;
/** The colour of a sentence that says several things: the worst of them. */
const toneOfAll = (found: Mark[]) => LEGEND.map(([tone]) => tone).find((tone) => found.some((m) => toneOf(m.points) === tone));

/** The whole text, with the sentences on the topics we found in colour. Each is followed by what it means, so the colour never stands alone. */
function WholePolicy({ policy, sections, onOpen }: { policy: Passage[]; sections: Section[]; onOpen: (id: Category) => void }) {
  const lang = useContext(PolicyLang);
  const marks = marksOf(sections);
  const at = new Map(policy.map((p, i) => [p, i]));
  const passage = (p: Passage) => p.sentences.map((text, i) => {
    const found = marks.get(text);
    return (
      <Fragment key={i}>
        {i > 0 && " "}
        <span id={sentenceId(at.get(p)!, i)} className="policy-sentence">{found ? <mark className="policy-mark" data-tone={toneOfAll(found)}>{text}</mark> : text}</span>
        {found?.map(({ id, title, category, points }) => (
          <Fragment key={category + title}>{" "}<a href={`#${anchorOf(category, id)}`} onClick={() => reveal(onOpen, category, id)} className="pill policy-label" data-tone={toneOf(points)}>{title}</a></Fragment>
        ))}
      </Fragment>
    );
  });
  // Items in a row make one list.
  const groups: Passage[][] = [];
  for (const p of policy) {
    if (p.kind === "item" && groups.at(-1)?.[0].kind === "item") groups.at(-1)!.push(p);
    else groups.push([p]);
  }
  return (
    <VStack gap={4}>
      <VStack gap={2}>
        <Heading level={2}>The whole policy</Heading>
        <Text color="secondary" textWrap="pretty">Every sentence on a topic we found is in color, and its labels open the explanations. Each topic counts only once in the score.</Text>
        <HStack gap={2} wrap="wrap">{LEGEND.map(([tone, label]) => <span key={tone} className="pill" data-tone={tone}>{label}</span>)}</HStack>
      </VStack>
      <Card padding={0}>
        <ScrollableArea label="The whole policy" role="region" height="min(75vh, 800px)" padding={6}>
          <div lang={lang} className="policy">
            {groups.map((group, i) => group[0].kind === "item"
              ? <ul key={i}>{group.map((p, j) => <li key={j}><Text>{passage(p)}</Text></li>)}</ul>
              : group[0].kind === "heading"
                ? <Heading key={i} level={3}>{group[0].sentences[0]}</Heading>
                : <Text key={i} as="p">{passage(group[0])}</Text>)}
          </div>
        </ScrollableArea>
      </Card>
    </VStack>
  );
}

export function Report() {
  const slug = usePathname().replace(/^\/analysis\//, "");
  const params = useSearchParams();
  const search = params.toString();
  const pasted = slug.startsWith("text-");
  const url = urlOfSlug(slug, search);
  const key = pasted ? slug : url;
  // The Chrome extension hands over the page's HTML and says which site it comes from.
  const from = pasted ? params.get("site") : null;
  const [outcome, setOutcome] = useState<Outcome>();
  // Closed at first, apart from one that shows what is inside: seven summaries fit in a glance. On phones that one alone is several screens long, so it is closed too.
  const [open, setOpen] = useState<Category[]>(() => (typeof window !== "undefined" && matchMedia("(min-width: 769px)").matches ? ["collection"] : []));
  const toggle = (id: Category, isOpen: boolean) => setOpen((ids) => (isOpen ? [...ids.filter((i) => i !== id), id] : ids.filter((i) => i !== id)));

  useEffect(() => {
    let stale = false;
    load(key, url, pasted).then((o) => { if (!stale) startTransition(() => setOutcome(o)); });
    return () => { stale = true; };
  }, [key, url, pasted]);

  const name = nameOfSlug(slug) ?? (from ? hostOf(`https://${from}`) : "Analysis");
  // An outcome for another address is an old one: still loading.
  const { result, error, unread } = outcome?.key === key ? outcome : {};

  if (error) {
    return (
      <VStack gap={6}>
        <Text as="h1" type="display-2">{name}</Text>
        <div className="paste-banner">
          <Banner status="error" title={error} description={unread && url
            ? <>On a computer, our <Link href="/extension" type="inherit" color="inherit" hasUnderline>Chrome extension</Link> can read the page you have open, or you can paste the policy&rsquo;s text or choose a file below.</>
            : "You can copy the policy's text from your browser and paste it below, or choose a file."} collapsible={false}>
            <VStack gap={4}><PasteBox /><Divider label="or" /><FileBox /></VStack>
          </Banner>
        </div>
        <div><Button label="Back to the home page" variant="secondary" href="/" /></div>
      </VStack>
    );
  }

  // Loading and result share one layout, so React keeps the page in place and the scores fill it in.
  const total = result && totalScore(result.sections);
  const verdict = total === undefined ? undefined : band(total);
  return (
    <>
      <VStack gap={2} className="rise">
        <HStack gap={3} vAlign="center">
          {siteBySlug(slug) && <Image src={logoOf(urlOfSlug(slug))} alt="" width={40} height={40} className="site-icon" unoptimized />}
          {/* A long domain breaks after its dots on phones. */}
          <Text as="h1" type="display-2" textWrap="balance" style={{ minWidth: 0, overflowWrap: "anywhere" }}>{name.split(/(?<=\.)/).map((part, i) => <Fragment key={i}>{i > 0 && <wbr />}{part}</Fragment>)}</Text>
        </HStack>
        <HStack gap={3} vAlign="center" wrap="wrap" className="report-meta">
          <Text color="secondary" hasTabularNumbers>{result ? `${result.words.toLocaleString("en-US")} words read, ${result.clauses} clauses` : "Usually takes a few seconds"}</Text>
          {url && <Button label="Open the original" variant="secondary" size="sm" href={url} target="_blank" rel="noreferrer" endContent={<SquareArrowOutUpRight size={14} aria-hidden />} />}
        </HStack>
      </VStack>
      {result?.truncated && <Banner status="warning" title="Very long text" description="We only read the first part." collapsible={false} />}

      <Card elevation="med" padding={6} className="result-card rise" style={{ "--i": 1 } as CSSProperties}>
        <div className="overview">
          <div className="overview-total">
            {verdict ? <Ring value={total!} tone={verdict.tone} /> : <ReadingRing />}
            <VStack gap={2} aria-live="polite">
              <Text as="h2" type="display-3" weight="semibold" textWrap="balance">{verdict ? verdict.label : "Reading the policy"}</Text>
              <Text textWrap="pretty">{result ? highlights(result.sections) : "We sort its clauses into these categories."}</Text>
              <Text type="supporting" color="secondary" textWrap="pretty">The score adds up fixed points for what the policy declares and is not a verdict on GDPR compliance.</Text>
            </VStack>
          </div>
          <nav aria-label="Scores by category" aria-busy={!result} className="scores">
            {CATEGORIES.map((id, i) => {
              const Icon = ICONS[id];
              const section = result?.sections.find((s) => s.id === id);
              const score = section && sectionScore(section);
              return (
                <a key={id} href={section && `#${id}`} onClick={section && (() => toggle(id, true))} className="score-row" style={{ "--i": i } as CSSProperties} data-tone={score === undefined ? undefined : band(score * 10).tone}>
                  <Icon size={18} aria-hidden />
                  <Text weight="medium">{CATEGORY_TEXT[id].title}</Text>
                  <span className={section ? "bar" : "bar is-reading"} aria-hidden><span style={section && { width: `${(score ?? 0) * 10}%` }} /></span>
                  <span className="score-value">{section && (score === undefined ? "Not rated" : <CountUp value={score} />)}</span>
                </a>
              );
            })}
          </nav>
        </div>
      </Card>

      {result && (
        <PolicyLang value={result.lang}><PolicyText value={result.policy}>
          <div className="rise" style={{ "--i": 2 } as CSSProperties}><KnowFirst sections={result.sections} onOpen={(id) => toggle(id, true)} /></div>
          <div className="rise" style={{ "--i": 3 } as CSSProperties}><CanDo result={result} url={url} /></div>
          <div className="chapters rise" style={{ "--i": 4 } as CSSProperties}>
            <div className="chapters-outline">
              <Outline
                label="Report sections"
                items={result.sections.map((s) => ({ id: s.id, label: CATEGORY_TEXT[s.id].title, level: 2 }))}
                onNavigateStart={(id) => toggle(id as Category, true)}
              />
            </div>
            <VStack gap={4} style={{ minWidth: 0 }}>
              {result.sections.map((s) => <Chapter key={s.id} section={s} isOpen={open.includes(s.id)} onOpenChange={(o) => toggle(s.id, o)} />)}
            </VStack>
          </div>

          <WholePolicy policy={result.policy} sections={result.sections} onOpen={(id) => toggle(id, true)} />

          <HStack gap={3} vAlign="center" wrap="wrap" className="result-actions">
            <Button label="Analyze another policy" variant="secondary" icon={<RotateCcw size={16} />} href="/" />
            <VStack gap={0} className="result-notes">
              <Text type="supporting" color="secondary">Analysis updated on {new Date(result.analyzedAt).toLocaleString("en-US", { dateStyle: "long", timeStyle: "short" })}</Text>
              <Text type="supporting" color="secondary">An automated reading that can be wrong and is not legal advice</Text>
            </VStack>
          </HStack>
        </PolicyText></PolicyLang>
      )}
    </>
  );
}
