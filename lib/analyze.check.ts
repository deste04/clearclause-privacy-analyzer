// Run: npx tsx lib/analyze.check.ts
import assert from "node:assert";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { parseHTML } from "linkedom";
import { deniedIt, DURATION_IT, TOPICS_IT } from "./italian";
import { analyze, denied, isPolicy, languageOf, refusals, sentences, toClauses } from "./analyze";
import { decode, isHtml, pdfToText } from "./fileText";
import { readHtml, robotsReserves as r, textToBlocks, toBlocks } from "./fetchPolicy";
import { classify } from "./model";
import { pointsOf, scoreExplained, sectionScore, toneOf, totalScore, worst } from "./score";
import { SITES, analysisPath, nameOfSlug, searchSites, slugOf, urlOfSlug } from "./sites";
import { ACTIONS, CATEGORIES, CATEGORY_TEXT, DURATION, TOPICS, duration, flagsOf, notFound, placeOf } from "./topics";

const refused = (...units: string[]) => refusals([{ section: "", paragraph: 1, units, context: "" }], "en").map((x) => x.id).join();
assert.equal(refused("You can opt out of personalized ads.", "Click the unsubscribe link in our emails.", "You may refuse cookies."), "ads,marketing,cookies");
assert.equal(refused("You cannot unsubscribe from transactional messages.", "We use cookies for targeted advertising.", "If you disable cookies on the Marketing Pages, ads change."), "cookies");
assert.equal(refusals([{ section: "", paragraph: 1, context: "", units: ["If you block cookies, some features will not work.", "You can block cookies in your browser."] }], "en")[0].quote.text, "You can block cookies in your browser.");
const placed = (section: string, ...units: string[]) => refusals([{ section, paragraph: 1, units, context: "" }], "en")[0].quote.place;
assert.equal(placed("Your California Privacy Rights", "You can opt out of the sale of your data."), "California");
assert.equal(placed("", "California residents can opt out of the sale of their data.", "You can opt out of the sale of your data."), undefined);
assert.equal(placed("", "If you live in the EEA or the UK:", "You can opt out of profiling."), "Europe");
assert.equal(placed("Your GDPR rights", "You may refuse cookies."), undefined);
assert.deepEqual([flagsOf("Europe, California"), flagsOf("Some countries")], [["EU", "US"], []]);
assert.deepEqual(["UK users", "For non-EEA/EU/UK users", "Residents of Colorado and California", "In the EU, Brazil and Japan", "Depending on where you live, you can", "All users, in the EU too,", "Contact us", "the EU-U.S. Data Privacy Framework"].map((s) => placeOf(s, "en")), ["United Kingdom", undefined, "Some US states", "Some countries", "Some countries", undefined, undefined, undefined]);
assert(r("User-agent: GPTBot\nDisallow: /", "/privacy"));
assert(!r("User-agent: Googlebot\nDisallow: /\n\nUser-agent: GPTBot\nAllow: /", "/x"));
assert(!r("User-agent: *\nDisallow: /*.html$", "/a/b.html?x"));

const html = `<html><body><nav>Menu</nav><h2>What we <b>collect</b></h2><p>We collect:</p><ul><li>your name</li><li>your <i>email</i> address</li></ul><div>Loose text.</div></body></html>`;
assert.deepEqual(toBlocks(parseHTML(html).document.body), [
  { kind: "heading", text: "What we collect" }, { kind: "text", text: "We collect:" },
  { kind: "item", text: "your name" }, { kind: "item", text: "your email address" }, { kind: "text", text: "Loose text." },
]);
assert.deepEqual(readHtml(`<html><head><title>My  policy</title></head><body><script>x()</script><main><h2>Data</h2><ul><li>your name</li></ul></main></body></html>`), {
  title: "My policy", blocks: [{ kind: "heading", text: "Data" }, { kind: "item", text: "your name" }],
});
assert.deepEqual(toBlocks(parseHTML(`<html><body><p>IV. Your rights</p><p><strong>Data we keep</strong></p><p>We keep <b>some</b> data</p><p>1. You agree to these terms.</p><div><a>Back to top</a></div></body></html>`).document.body), [
  { kind: "heading", text: "IV. Your rights" }, { kind: "heading", text: "Data we keep" }, { kind: "text", text: "We keep some data" }, { kind: "text", text: "1. You agree to these terms." },
]);
assert.deepEqual(toBlocks(parseHTML(`<html><body><ol><li><strong>Your rights</strong><ol><li>You can ask.</li></ol></li><li><b>Note:</b> we keep it</li></ol></body></html>`).document.body), [
  { kind: "heading", text: "Your rights" }, { kind: "item", text: "You can ask." }, { kind: "item", text: "Note: we keep it" },
]);
assert.deepEqual(sentences("We share data, e.g. Your name. We use U.S. Servers. Done."), ["We share data, e.g. Your name.", "We use U.S. Servers.", "Done."]);
const [list] = toClauses(textToBlocks("Data\nWe collect the following:\n- your name\n- your email"));
assert.deepEqual([list.section, list.units], ["Data", ["We collect the following:", "your name", "your email"]]);

// The zip offered on /extension holds the current extension.
for (const file of readdirSync("extension").filter((f) => !f.startsWith(".")))
  assert(execFileSync("unzip", ["-p", "public/clearclause-extension.zip", `clearclause-extension/${file}`]).equals(readFileSync(`extension/${file}`)), `${file}: run npm run extension`);

const no = (s: string, word: string) => denied(s, s.indexOf(word));
assert(no("Our business is funded by subscriptions, not based on selling your personal information.", "selling") && no("not sell or rent personal data;", "sell"));
// Every topic has its Italian words, and none is left over.
assert.deepEqual(Object.keys(TOPICS_IT).sort(), TOPICS.filter((t) => t.re !== DURATION).map((t) => `${t.category}/${t.id}`).sort());
const noIt = (s: string, word: string) => deniedIt(s, s.indexOf(word));
assert(noIt("Non vendiamo i tuoi dati", "vendiamo") && noIt("I dati non saranno mai ceduti agli inserzionisti", "inserzionisti") && noIt("I dati sanitari non vengono raccolti", "dati sanitari"));
assert(!noIt("Condividiamo dati non personali con gli inserzionisti", "inserzionisti") && !noIt("Non vendiamo dati, ma li condividiamo con i partner", "partner") && !noIt("Se non desideri la pubblicità mirata", "pubblicità"));
assert.deepEqual(["per trenta (30) giorni", "per 1 anno", "entro due mesi", "24 ore"].map((s) => duration(s.match(DURATION_IT)!)), ["30 days", "1 year", "2 months", "24 hours"]);
assert.deepEqual(["Ai sensi del GDPR hai il diritto di accesso", "Se risiedi in California", "Se ti trovi nello Spazio economico europeo", "A seconda del paese in cui vivi"].map((s) => placeOf(s, "it")), [undefined, "California", "Europe", "Some countries"]);
const inference = TOPICS.find((t) => t.id === "inference")!.re;
assert(!inference.test("No automated decision making (including profiling) takes place.") && !inference.test("grounds which override your interests, rights and freedoms") && inference.test("We use profiling to learn your interests and habits."));
const sale = TOPICS.find((t) => t.id === "sale")!.re;
for (const s of ["You have the right to know the categories of third parties to whom we sold your information", "the business or commercial purpose for collecting, selling, or sharing personal information", "If we sell your data, we will provide an opt out", "If we plan to merge, sell, or reorganize our business, we may disclose your personal information", "Once you have opted out, we will no longer sell your personal data"]) assert(!sale.test(s), s);
for (const s of ["We sell or share certain cookies and usage data with advertisers", "Third parties to which we sell personal information", "We do not sell your data"]) assert(sale.test(s), s);
assert(sale.test("We may sell your personal information.") && !sale.test("You can request that we stop \"selling\" their personal information."));
assert(no("We do not sell your data", "sell"));
assert(no("Your data is never shared with advertisers", "advertisers"));
assert(no("That's right: no marketing", "marketing"));
assert(!no("Data no longer needed for marketing", "marketing"));
assert(!no("We do not sell data but we share it with partners", "partners"));
assert(!no("This includes, but is not limited to, advertisers", "advertisers"));
assert(no("Screens where you provide age assurance data, identity documents, or payment details are also excluded.", "payment details"));
assert(no("Health data, precise location and contacts are not collected", "Health"));
assert(!no("We collect payment details, and health data is excluded", "payment"));
assert(!no("Payment details are not shared with advertisers", "Payment"));
assert(!no("Location is not collected unless you allow it", "Location"));
assert.equal(duration("within thirty (30) days".match(DURATION)!), "30 days");
assert.equal(duration("for 1 year".match(DURATION)!), "1 year");
assert.deepEqual(["We collect the data that you give to us and we use it for the service", "Raccogliamo i dati che ci fornisci e li usiamo per il servizio in conformità alla legge", "Recopilamos los datos que nos proporcionas y los usamos para el servicio de acuerdo con la ley", "Nous collectons les données que vous nous donnez et nous les utilisons pour le service"].map(languageOf), ["en", "it", undefined, undefined]);

const filler = "The method returns a list of messages and the client stores them. ".repeat(40);
assert(isPolicy("We collect your personal data and our partners receive it. ".repeat(20), "en"));
assert(isPolicy("Il Titolare tratta i dati personali dell’utente per fornire il servizio. ".repeat(20), "it"));
assert(!isPolicy("Sbattere le uova con lo zucchero, unire la farina e il burro, poi cuocere in forno per trenta minuti. ".repeat(20), "it"));
assert(!isPolicy(`Privacy. ${filler} Privacy settings. ${filler} Privacy.`, "en")); // API docs that name it three times
assert(!isPolicy("The GDPR protects personal data and the privacy of people. ".repeat(20), "en")); // about privacy, but nobody's policy

assert.equal(analysisPath("https://help.netflix.com/legal/privacy"), "/analysis/netflix");
assert.equal(urlOfSlug("netflix"), "https://help.netflix.com/legal/privacy");
assert.equal(analysisPath("https://www.x.org/a/privacy?l=en#top"), "/analysis/www.x.org/a/privacy?l=en");
assert.equal(urlOfSlug("www.x.org/a/privacy", "l=en"), "https://www.x.org/a/privacy?l=en");
assert.equal(urlOfSlug("boh"), "");
assert.deepEqual(["netflix", "www.x.org/a/privacy", "text-1"].map(nameOfSlug), ["Netflix", "x.org", undefined]);
assert.equal(searchSites("").length, SITES.length);
assert.equal(searchSites("?!").length, 0);
for (const q of ["netf", "STACKOVERFLOW", "stack over", "https://www.netflix.com"]) assert.match(searchSites(q)[0]?.name ?? "", /^(Netflix|Stack Overflow)$/, q);
for (const { name, url } of SITES) {
  assert.equal(urlOfSlug(slugOf(name)), url, `${name}: slug not unique`);
}

assert.deepEqual(notFound("security", ["access", "measures"]), [{ id: "encryption", name: "encryption", title: "Encryption" }, { id: "login", name: "account protection", title: "Account protection" }]);
assert.deepEqual([notFound("security", ["other"]), notFound("usage", ["service"])], [[], []]);
// Every expected topic exists: with all of a category's topics found, nothing is left to report.
for (const { category } of TOPICS) assert.deepEqual(notFound(category, TOPICS.filter((t) => t.category === category).map((t) => t.id)), []);

// Where silence scores 0, the report lists every topic worth points: together with the start they reach 10.
for (const [category, start] of [["retention", 3], ["security", 2], ["rights", 0]] as const) {
  const gains = TOPICS.filter((t) => t.category === category && pointsOf(category, t.id) > 0).map((t) => t.id);
  assert.deepEqual(notFound(category, []).map((t) => t.id).sort(), gains.sort());
  assert(start + gains.reduce((sum, id) => sum + pointsOf(category, id), 0) >= 10);
}
assert(scoreExplained({ id: "retention", items: [] }).endsWith("gives 3 points to start with, and finding them all gives 10 (3 + 5 + 2)."));
assert(scoreExplained({ id: "security", items: [] }).endsWith("gives 2 points to start with, and finding them all gives 10 (2 + 3 + 2.5 + 1.5 + 1)."));

// A PDF's lines become paragraphs again: wrapped lines and pages join, titles, bullets, headers and page numbers don't.
const at = (str: string, y: number, fontSize = 10, width = str.length * 5, x = 50) => ({ str, x, y, width, fontSize });
const page = (n: number, ...items: ReturnType<typeof at>[]) => [at(`Acme policy, page ${n}`, 800, 8), ...items, at(String(n), 20, 8)];
assert.equal(pdfToText([
  page(1, at("Your data", 700, 16), at("We collect your name and your email address when", 670), at("you open an account with us, and we keep them for", 656)),
  page(2, at("as long as the account is active.", 700), at("•", 670, 10, 4), at("Your phone number", 670, 10, 85, 60), at("•", 656, 10, 4), at("Your address", 656, 10, 60, 60)),
  page(3, at("Contact us, we don\u02BCt bite.", 700)),
]), "Your data\nWe collect your name and your email address when you open an account with us, and we keep them for as long as the account is active.\n- Your phone number\n- Your address\nContact us, we don’t bite.");
// "è" is one byte in the old encodings and two in UTF-8.
const old = (html: string) => Uint8Array.from(html, (c) => c.charCodeAt(0));
assert.deepEqual([decode(new TextEncoder().encode("è")), decode(old("è \x92")), decode(old('<meta charset="iso-8859-2">\xb1')).at(-1), decode(old("\xb1"), "text/html; charset=ISO-8859-2"), decode(old("è"), "text/html; charset=boh")], ["è", "è ’", "ą", "ą", "è"]);
assert(isHtml("<!DOCTYPE html><html>") && isHtml('<html lang="en">') && !isHtml("We collect <html> data"));

async function main() {
  // TensorFlow.js must give the scores Python gave for the same texts.
  for (const lang of ["en", "it"] as const) {
    const parity: { text: string; scores: number[] }[] = JSON.parse(readFileSync(`models/${lang}/parity.json`, "utf8"));
    const { scores } = await classify(parity.map((p) => p.text), lang);
    parity.forEach((p, i) => Object.values(scores[i]).forEach((v, j) => assert(Math.abs(v - p.scores[j]) < 1e-3, `${p.text}: ${v} != ${p.scores[j]}`)));
  }

  const text = "Sharing\nWe do not sell your personal information to anyone.\nWe share your personal information with service providers who host our website on our behalf.\nRetention\nWe retain your account information for 90 days after you close your account, then we delete it.";
  const result = await analyze(textToBlocks(text));
  const ids = result.sections.flatMap((s) => s.items.map((i) => `${s.id}/${i.id}`));
  for (const want of ["sharing/sale-no", "sharing/providers", "retention/period"]) assert(ids.includes(want), `${want} missing from ${ids}`);
  assert(!ids.includes("sharing/sale"));
  // 10 + 1 (no sale), capped at 10, - 0.5 (providers); 3 + 5 (stated time) + 2 (deletion); silent on security and rights: 0.
  assert.equal(sectionScore(result.sections[2]), 9.5);
  assert.equal(sectionScore(result.sections[3]), 10);
  assert.equal(sectionScore({ id: "security", items: [] }), 0);
  const found = (id: string) => ({ ...result.sections[2].items[0], id });
  assert.deepEqual(worst([{ id: "sharing", items: [found("merger"), found("sale"), found("sale-no")], clauses: [] }, { id: "usage", items: [found("ai")], clauses: [] }]).map((w) => w.item.id), ["sale", "ai", "merger"]);
  assert(ACTIONS.every(([id]) => TOPICS.some((t) => t.category === "rights" && t.id === id)));
  assert.equal(sectionScore({ id: "profiling", items: [] }), undefined);
  assert.equal(totalScore([{ id: "security", items: [] }, result.sections[3]]), 50);
  assert.equal(scoreExplained(result.sections[2]), "The score starts from 10 points, gains 1 point up to the maximum of 10, then loses 0.5 points for what we found and ends at 9.5.");
  assert.equal(scoreExplained(result.sections[3]), "The score starts from 3 points, gains 7 points for what we found and ends at 10.");
  // Every explanation quotes the original, word for word.
  for (const s of result.sections) for (const i of s.items) assert(text.includes(i.quote.text));
  // The whole text comes back, and every quote is one of its sentences: the report finds it there to colour it.
  assert.equal(result.policy.map((p) => p.sentences.join(" ")).join("\n"), text);
  for (const s of result.sections) for (const i of s.items) assert(result.policy.some((p) => p.sentences.includes(i.quote.text)));
  assert.deepEqual([-4, -2, -1.5, 0, 0.5].map(toneOf), ["bad", "bad", "mid", "none", "good"]);
  // The report colours every sentence on a topic: the quoted one is among them, and all are in the text.
  for (const s of result.sections) for (const i of s.items) if (i.id !== "other") assert(i.mentions.includes(i.quote.text) && i.mentions.every((m) => result.policy.some((p) => p.sentences.includes(m))));
  // The example sentences of the home page are read as it says.
  for (const id of CATEGORIES) {
    const { topic, text } = CATEGORY_TEXT[id].example;
    assert((await analyze(textToBlocks(text))).sections.find((x) => x.id === id)?.items.some((i) => i.id === topic && !i.denied), `${id}: ${text}`);
  }
  const twice = await analyze(textToBlocks("We share your personal information with advertisers.\nWe also disclose your personal information to advertisers and ad networks."));
  assert.equal(twice.sections[2].items.find((i) => i.id === "advertisers")?.mentions.length, 2);

  // The same in Italian: the quotes stay in the policy's language.
  const italian = "Condivisione\nNon vendiamo i tuoi dati personali a nessuno.\nCondividiamo i tuoi dati personali con fornitori di servizi che trattano i dati per nostro conto.\nConservazione\nConserviamo i dati del tuo account per trenta giorni dalla chiusura, poi li cancelliamo.\nDiritti\nPuoi disattivare gli annunci personalizzati nelle impostazioni.\nHai il diritto di accedere ai tuoi dati personali e di chiederne la rettifica.";
  const it = await analyze(textToBlocks(italian), "it");
  const itIds = it.sections.flatMap((s) => s.items.map((i) => `${s.id}/${i.id}`));
  for (const want of ["sharing/sale-no", "sharing/providers", "retention/period", "retention/delete", "rights/access", "rights/correct"]) assert(itIds.includes(want), `${want} missing from ${itIds}`);
  assert(!itIds.includes("sharing/sale"));
  assert.equal(it.sections[3].items.find((i) => i.id === "period")?.short, "30 days");
  assert.deepEqual(it.refusals.map((r) => r.id), ["ads"]);
  for (const s of it.sections) for (const i of s.items) assert(italian.includes(i.quote.text));
  console.log("ok");
}
main();
