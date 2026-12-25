import { NUMBERS_IT, PLACES_IT, SOMEWHERE_IT, UNITS_IT } from "./italian";

// The templates: what each category looks for in a clause the network assigned to it, and how it is explained.

/** The languages a policy can be in: each has a network in models, and the words of the Italian one are in lib/italian.ts. */
export type Lang = "en" | "it";

export const CATEGORIES = ["collection", "usage", "sharing", "retention", "security", "rights", "profiling"] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_TEXT: Record<Category, { title: string; question: string; example: { topic: string; text: string }; missing: string }> = {
  collection: { title: "Data collected", question: "What does it know about you?", example: { topic: "addressbook", text: "We collect the contacts in your address book." }, missing: "We found nothing on what data it collects" },
  usage: { title: "Purposes", question: "What is your data for?", example: { topic: "ai", text: "We use what you post to train our artificial intelligence models." }, missing: "We found nothing on what the data is for" },
  sharing: { title: "Third parties", question: "Who else gets it?", example: { topic: "advertisers", text: "We share your personal information with advertisers." }, missing: "We found nothing on sharing with others" },
  retention: { title: "Retention", question: "How long is it kept?", example: { topic: "period", text: "We keep your personal information for 90 days after you close your account." }, missing: "We found nothing on how long data is kept" },
  security: { title: "Security", question: "How is it protected?", example: { topic: "encryption", text: "We encrypt your personal information in transit and at rest." }, missing: "We found nothing on security measures" },
  rights: { title: "Your rights", question: "What can you ask for?", example: { topic: "delete", text: "You have the right to ask us to delete your personal information." }, missing: "We found nothing on how to use your rights" },
  profiling: { title: "Profiling and ads", question: "Does it profile you?", example: { topic: "tracking", text: "We track your activity across other websites and apps." }, missing: "We found nothing on profiling or targeted ads" },
};

/**
 * `short` completes the summary line, `text` is the full explanation ({match} is the stated time).
 * When the words before the match deny it ("we do not sell"), `no` is used instead; without `no` the topic is skipped.
 */
export type Topic = { id: string; category: Category; title: string; short: string; text: string; re: RegExp; no?: { title: string; text: string } };

const t = (category: Category, id: string, title: string, short: string, text: string, re: RegExp, no?: Topic["no"]): Topic => ({ category, id, title, short, text, re, no });

export const DURATION = /\b(\d+|one|two|three|four|five|six|seven|ten|twelve|thirteen|fourteen|eighteen|twenty-four|thirty|sixty|ninety)(?:\s*\(\d+\))?[\s-]+(?:calendar |business |consecutive )?(hour|day|week|month|year)s?\b/i;
const NUMBERS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, ten: 10, twelve: 12, thirteen: 13, fourteen: 14, eighteen: 18, "twenty-four": 24, thirty: 30, sixty: 60, ninety: 90 };
/** "thirty (30) days" → "30 days", "trenta giorni" → "30 days" */
export function duration(match: RegExpMatchArray) {
  const word = match[1].toLowerCase(), unit = match[2].toLowerCase();
  const n = NUMBERS[word] ?? NUMBERS_IT[word] ?? Number(word);
  return `${n} ${UNITS_IT[unit.slice(0, -1)] ?? unit}${n === 1 ? "" : "s"}`;
}

export const TOPICS: Topic[] = [
  t("collection", "contact", "Contact details", "your name and contact details", "It collects details that identify you and let it reach you, such as name, email, phone or address.", /\be-?mail address|\bphone number|\btelephone number|\b(postal|mailing|home|street|shipping) address|\b(your|first|last|full) name\b|\bname, |\bcontact (information|details|data)\b/i),
  t("collection", "account", "Account", "account details", "It collects your account data, such as username, password and profile.", /\busernames?\b|\bpasswords?\b|\b(account|profile|registration) (information|data|details)\b|\blog-?in (information|credentials|details)\b/i),
  t("collection", "payment", "Payments", "payment details", "It collects payment data, such as card, bank account or billing details.", /\b(credit|debit|payment) cards?\b|\bpayment (information|methods?|details|data)\b|\bbilling\b|\bbank account|\bfinancial (information|data|account)/i),
  t("collection", "location", "Location", "your location", "It can tell where you are, through GPS or roughly from your IP address.", /\bgps\b|\bgeo-?location|\b(your|precise|approximate|general|device|current|physical|geographic(al)?) location|\blocation (data|information|services)\b/i),
  t("collection", "device", "Device", "device data", "It collects technical data on your device and connection, such as IP address, browser and identifiers.", /\bip[ -]address|\binternet protocol\b|\bdevice (id|ids|identifiers?|information|types?|data|settings|attributes)\b|\boperating system|\bbrowser (type|version)|\bunique (device )?identifiers?|\badvertising id/i),
  t("collection", "activity", "Activity", "what you do on the service", "It records what you do on the service, such as pages viewed, searches and clicks.", /\bpages? (that )?(you )?(have )?(visit|view)|\bbrowsing\b|\bsearch (quer|histor|terms)|\busage (data|information|activity)|\blog (data|files?|information)\b|\bhow you (use|interact)|\b(viewing|watch|listening|streaming|purchase|order|transaction) (history|data|information)|\byour (activity|interactions)\b/i),
  t("collection", "cookies", "Cookies and trackers", "cookies and trackers", "It uses cookies, pixels or similar tools to recognize your browser.", /\bcookies?\b|\bweb beacons?|\btracking pixels?|\bpixel tags?|\blocal storage\b/i),
  t("collection", "content", "Content", "content you post", "It collects what you create or upload, such as messages, photos and comments.", /\bphotos?\b|\b(content|files|information) (that )?you (create|post|upload|submit|share|send)|\b(your|send|receive) (private )?messages\b|\buser content\b|\bcomments you/i),
  t("collection", "addressbook", "Address book", "your address book", "It can access the contacts in your address book.", /\baddress book|\bcontacts? lists?\b|\b(your|phone|device) contacts\b/i),
  t("collection", "demographic", "Age and gender", "your age or gender", "It collects demographic data, such as age, date of birth or gender.", /\bdate of birth\b|\bbirth ?(date|day)\b|\bgender\b|\bdemographic|\byour age\b/i),
  t("collection", "health", "Health", "health data", "It may handle health data, which the law treats as sensitive.", /\bhealth (data|information|conditions?)|\bmedical\b|\bhealth[- ]related/i),
  t("collection", "biometric", "Biometrics", "biometric data", "It may handle biometric data, such as your face or voice.", /\bbiometric|\bface ?prints?\b|\bvoice ?prints?\b|\bfacial (recognition|geometry)/i),
  t("collection", "identity", "ID documents", "ID documents", "It may ask for an ID document or an official number.", /\bgovernment[- ](issued )?(id|identif)|\bpassport|\bsocial security number|\bdriver.?s.? licen[cs]e|\btax (id|identification)/i),
  t("collection", "others", "Data from other sources", "data received from others", "It also receives information about you from other companies or outside sources.", /\b(receive|obtain|collect|get|acquire)\b[^.;]{0,80}\bfrom\b[^.;]{0,30}\b(third[- ]part|other (sources|companies|users|services)|partners|public(ly)? |data (brokers|providers)|affiliates)/i),

  t("usage", "service", "Running the service", "run the service", "It uses your data to provide the service you asked for and manage your account.", /\b(provide|operate|maintain|deliver|run|administer|offer)(ing)?\b[^.;]{0,60}\b(services?|products?|sites?|websites?|apps?|platform|features|accounts?|support)\b/i),
  t("usage", "improve", "Improving and analyzing", "improve its products", "It studies how the service is used, to improve it and build new ones.", /\bimprov(e|ing)\b|\bdevelop(ing)? (new|our|and)\b|\banalytics\b|\banaly[sz](e|ing)\b|\bresearch\b/i),
  t("usage", "communicate", "Contacting you", "contact you", "It uses your contact details to reply to you or send you notices.", /\b(contact|notify|inform)(ing)? you\b|\bcommunicat(e|ing) with you\b|\bsend(ing)? you\b|\brespond(ing)? to (your|you)\b/i),
  t("usage", "orders", "Orders and payments", "handle orders and payments", "It uses your data to handle purchases, payments and deliveries.", /\b(process|fulfil+|complet)(e|ing)?\b[^.;]{0,30}\b(payments?|transactions?|orders?|purchases?|bookings?|reservations?)\b/i),
  t("usage", "safety", "Security and fraud", "prevent fraud and abuse", "It checks data to spot fraud, abuse and security problems.", /\bfraud|\b(safety|security)\b|\babuse\b|\bmalicious\b|\bunauthori[sz]ed\b/i),
  t("usage", "legal", "Legal duties", "comply with the law", "It handles some data because a law requires it or to defend itself in court.", /\blegal (obligation|requirement|claims)|\bcomply(ing)? with\b|\brequired by law\b/i),
  t("usage", "personalize", "Personalization", "personalize what you see", "It adapts content and suggestions to what it knows about you.", /\bpersonali[sz]|\bcustomi[sz]|\btailor|\brecommend/i),
  t("usage", "ai", "Artificial intelligence", "train or run AI", "It may use data to train or run artificial intelligence systems.", /\btrain(ing)?\b[^.;]{0,50}\b(models?|ai|algorithms?)\b|\bmachine[- ]learning\b|\bartificial intelligence\b/i, { title: "No AI training", text: "In this clause it says it does not use the data mentioned to train artificial intelligence." }),

  // A list of rights, a condition or a pointer to another section names a sale without declaring one.
  t("sharing", "sale", "Selling data", "buyers of data", "It says some data may be sold or traded for something of value.", /(?<!\b(right to|entitles?|requests?|purposes? (for|of)|third parties to whom|whether|(tell|ask) us (not )?to|notify|information about|businesses that|once you|if we|stop)\b[^.;]{0,300})\b(sell|sells|selling|sold)\b(?![^.;]{0,20}\b(products|goods|tickets)\b|[^.;]{0,30}\b(business|company|assets)\b)[^.;]{0,60}\b(data|information|it|them)\b/i, { title: "No sale of data", text: "In this clause it says it does not sell the data mentioned." }),
  t("sharing", "providers", "Service providers", "service providers", "It passes data to companies that work for it, such as hosting, payments or support.", /\bservice providers?\b|\bvendors?\b|\b(data |sub-?|payment )processors?\b|\bcontractors?\b|\bon our behalf\b|\bsuppliers?\b/i),
  t("sharing", "affiliates", "Group companies", "companies in the same group", "It shares data with other companies in the same group.", /\baffiliate[sd]?\b|\bsubsidiar|\bfamily of companies|\bcorporate (family|group)|\bparent company|\bgroup compan/i),
  t("sharing", "advertisers", "Advertisers", "advertisers", "It shares data with advertisers or ad networks.", /\b(shar|disclos|provid|transfer|sell|sold|pass|giv|send|sent)\w*\b[^.;]{0,140}\b(advertisers?\b|(ad|ads|advertising) (network|partner|compan|platform)|marketing partners?\b)/i, { title: "Limits on advertisers", text: "In this clause it rules out sharing the data mentioned with advertisers." }),
  t("sharing", "analytics", "Analytics services", "analytics services", "It uses outside analytics services, which receive data about your activity.", /\bgoogle analytics\b|\banalytics (provider|partner|service|compan)/i),
  t("sharing", "authorities", "Authorities", "authorities", "It can hand data to authorities or courts when the law requires it.", /\blaw enforcement\b|\bsubpoena|\bcourt order|\blegal process\b|\b(government|public|regulatory) (authorit|agenc|bod|request|entit)|\brequired by law\b/i),
  t("sharing", "merger", "Sale of the company", "whoever buys the company", "If the company is sold or merges, your data can pass to the new owner.", /\bmergers?\b|\bacquisition\b|\bbankruptcy\b|\breorgani[sz]ation\b|\bsale of (all|some|our|the|assets|company)/i),
  t("sharing", "public", "Other users and the public", "other users", "Some information is visible to other users or to anyone.", /\bother users\b|\bpublicly (visible|accessible)|\bshar\w+\b[^.;]{0,40}\bpublicly\b|\b(visible|available) to (the public|anyone|everyone|others)|\bpublic (profile|posts?|content)\b/i),
  t("sharing", "abroad", "Transfers abroad", "companies in other countries", "Data can be moved to other countries, where different rules apply.", /\btransfer[^.;]{0,90}\b(countr(y|ies)|united states|international)|\bstandard contractual clauses\b|\bdata privacy framework\b|\boutside (of )?(the (eea|eu|uk|european)|your (country|state))/i),

  t("retention", "period", "Stated time", "{match}", "It gives a specific period: {match}.", DURATION),
  t("retention", "needed", "As long as needed", "as long as needed", "It keeps data for as long as it considers necessary, with no exact deadline here.", /\b(as|so) long as\b|\bno longer (needed|necessary|required|need)\b|\b(period|time|duration)\b[^.;]{0,40}\bnecessary\b|\bnecessary (to|for)\b/i),
  t("retention", "legal", "Legal duties", "as long as the law requires", "It may keep some data longer for legal, tax or dispute reasons.", /\blegal (obligation|requirement|reason|claim|purpose)|\b(required|permitted) by (applicable )?law\b|\bcomply with\b|\b(tax|accounting)\b/i),
  t("retention", "delete", "Deletion", "", "It explains when data is deleted or made anonymous.", /\bdelet(e|ed|ion|ing)\b|\banonymi[sz]|\bde-identif|\berase/i),
  t("retention", "forever", "No end date", "with no end date", "It may keep some data with no end date.", /\bindefinite(ly)?\b|\bforever\b|\bpermanently (store|retain|keep)/i),

  t("security", "encryption", "Encryption", "encryption", "It protects data with encryption, for example while it travels online.", /\bencrypt|\bssl\b|\btls\b|\bsecure socket/i),
  t("security", "access", "Limited access", "limited staff access", "Only authorised people can see the data.", /\b(restrict|limit|control)(s|ed|ing)?\b[^.;]{0,40}\baccess\b|\baccess (controls?|is (restricted|limited))|\bneed[- ]to[- ]know\b|\bauthori[sz]ed (personnel|employees|persons|staff)/i),
  t("security", "measures", "General measures", "general safeguards", "It says it has security measures, described in general terms.", /\bsafeguards?\b|\b(security|technical|organi[sz]ational|administrative|physical|reasonable|appropriate)\b[^.;]{0,30}\b(measures|steps|procedures|precautions|controls|practices)\b/i),
  t("security", "login", "Account protection", "account protection", "It protects access to your account, with some help from you.", /\b(two|multi)[- ](factor|step)\b|\byour password\b|\bstrong password/i),
  t("security", "guarantee", "No full guarantee", "no full guarantee", "It warns that no system is completely secure.", /\b(no|not|cannot|can't|never)\b[^.;]{0,80}\b(guarantee|100%|completely secure|perfectly? secure|entirely secure|fully secure|impenetrable|absolute)/i),

  t("rights", "access", "Access", "see your data", "You can ask what data it holds about you and get a copy.", /\b(right to|request|can|may) (know|access)\b|\baccess(ing)?\b[^.;]{0,40}\b(data|information)\b|\bcopy of\b/i),
  t("rights", "correct", "Correction", "correct it", "You can fix or update data that is wrong.", /\bcorrect(ion|ing)?\b|\brectif|\b(update|updating|edit|editing|amend)\b/i),
  t("rights", "delete", "Deletion", "delete it", "You can ask it to delete your data or your account.", /\bdelet(e|ion|ing)\b|\beras(e|ure|ing)\b|\b(close|deactivate) your account\b/i),
  t("rights", "portability", "Portability", "take it elsewhere", "You can download your data or move it to another service.", /\bportab|\bexport(ing)?\b|\bdownload (a copy|your)|\bmachine[- ]readable/i),
  t("rights", "object", "Objection and restriction", "object to its use", "You can object to some uses of your data or ask to limit them.", /\bobject(ion)? to\b|\bright to (object|restrict)|\brestrict(ion)?\b[^.;]{0,20}\bprocessing\b/i),
  t("rights", "optout", "Opting out", "opt out", "You can say no to some uses, such as promotional emails or ads.", /\bopt(ing|ed)?[- ]?out\b|\bunsubscrib/i),
  t("rights", "consent", "Withdrawing consent", "withdraw consent", "You can take back consent you have given.", /\b(withdraw|revok)(e|ing)?\b[^.;]{0,40}\bconsent\b/i),
  t("rights", "cookies", "Managing cookies", "block cookies", "You can block or delete cookies in your browser or settings.", /\b(disable|block|refuse|reject|delete|manage|control|remov)(e|ing)?\b[^.;]{0,40}\bcookies?\b|\bbrowser('s)? settings?\b/i),
  t("rights", "settings", "Settings", "change your settings", "You can adjust some choices in your settings.", /\b(privacy|account|device|your|app) (settings|preferences|controls)\b/i),
  t("rights", "complaint", "Complaints", "complain to the authority", "You can complain to the data protection authority.", /\b(supervisory|data protection) authorit|\b(lodge|file|make|submit) a complaint\b/i),

  t("profiling", "ads", "Targeted ads", "targeted ads", "It uses data to show you ads chosen for you.", /\b(personali[sz]ed|targeted|interest[- ]based|behaviou?ral|relevant|tailored|customi[sz]ed|target)\b[^.;]{0,40}\b(ads?|adverti\w+)\b|\b(ads?|adverti\w+)\b[^.;]{0,50}\b(interests|personali[sz]ed|relevant|tailored|based on)\b/i, { title: "Limits on targeted ads", text: "In this clause it rules out using the data mentioned for targeted ads." }),
  t("profiling", "marketing", "Marketing", "marketing", "It uses data to promote products and send you offers.", /\bmarketing\b|\bpromotion(al|s)\b|\bnewsletters?\b|\bspecial offers\b/i),
  t("profiling", "tracking", "Tracking on other sites", "tracking on other sites", "It can follow your activity on other sites, apps or devices too.", /\b(across|on|from)\b[^.;]{0,25}\b(other|different|third[- ]party|multiple)\b[^.;]{0,20}\b(sites|websites|apps|applications|devices)\b/i),
  t("profiling", "inference", "Profile about you", "profiles built from your data", "It works out your interests and traits from what you do.", /\binfer(s|red|ences?)?\b|(?<!\bincluding )\bprofiling\b|\b(build|create|develop)[^.;]{0,20}\bprofiles?\b|\byour interests\b(?!(,| and| or) (your )?(fundamental )?(rights|freedoms))/i),
  t("profiling", "content", "Tailored content", "tailored content", "It picks content and suggestions for you.", /\b(personali[sz]|customi[sz]|tailor)(e|ed|ing|ation)?\b[^.;]{0,50}\b(content|experience|services?|recommendations|features)\b|\brecommend(ations|ed)?\b/i),
  t("profiling", "dnt", "Do Not Track signal", "respect for the Do Not Track signal", "It says how it responds to your browser's Do Not Track signal.", /\b(respond|honou?r|recogni[sz]e|support|comply)\b[^.;]{0,60}\b(do[- ]not[- ]track|dnt|global privacy control|gpc)\b/i, { title: "Ignores Do Not Track", text: "It says it does not act on your browser's Do Not Track signal." }),
  t("profiling", "automated", "Automated decisions", "automated decisions", "It mentions decisions made by an automated system.", /\bautomated (decision|individual|processing)/i, { title: "No automated decisions", text: "It says it does not make important decisions by automated means alone." }),
];

// "opt out of", "turn off", "stop receiving"... and, a few words later in the same sentence, what is refused.
const refuse = (what: string, also = "") =>
  new RegExp(String.raw`(?:\bopt(?:ing|ed)?[- ]?out(?: of| from)?|\b(?:right to|can|may) (?:object to|refuse|decline)|\b(?:turn|switch)(?:ing)? off|\b(?:disabl|declin|refus)(?:e|ing)|\b(?:reject|block)(?:ing)?|\bstop receiving|\bchoose not to (?:receive|have|allow|see))\b[^.,;:?]{0,60}?(?:${what})${also && `|${also}`}`, "i");

/** What the reader can say no to, the most important first. */
export const REFUSALS: { id: string; label: string; re: RegExp }[] = [
  { id: "sale", label: "The sale of your data", re: refuse(String.raw`\b(?:sale|sell|selling)\b`, String.raw`\bdo not sell(?: or share)? my\b`) },
  { id: "ai", label: "AI training on your data", re: refuse(String.raw`\btrain(?:ing)?\b[^.;]{0,40}\b(?:models?|ai)\b`) },
  { id: "ads", label: "Personalized ads", re: refuse(String.raw`\b(?:personali[sz]ed|targeted|interest[- ]based|behaviou?ral|tailored)\b[^.;]{0,15}\b(?:ads?|adverti\w+)\b`) },
  { id: "marketing", label: "Promotional emails and messages", re: refuse(String.raw`\b(?:marketing|promotional|newsletters?)\b(?! pages?)`, String.raw`\bunsubscrib\w+\b[^.;]{0,80}\b(?:e-?mails?|marketing|promotional|newsletters?|communications|messages)\b|\b(?:e-?mails?|marketing|promotional|newsletters?)\b[^.;]{0,80}\bunsubscrib`) },
  { id: "cookies", label: "Cookies", re: refuse(String.raw`\bcookies\b`) },
  { id: "location", label: "Access to your location", re: refuse(String.raw`\blocation\b`) },
  { id: "profiling", label: "Profiling and automated decisions", re: refuse(String.raw`\bprofiling\b|\bautomated decision`) },
];

// A framework for transfers, such as the EU-U.S. one, says nothing on who has a right. The code is the flag's.
const PLACES: [label: string, flag: string, re: RegExp][] = [
  ["Europe", "EU", /\bEEA\b|\bEuropean (?:Union|Economic Area)\b|\bE\.?U\.?(?![\w-])|\bGDPR\b|\bSwitzerland\b|\bEurope\b(?! (?:Limited|Ltd))/i],
  ["United Kingdom", "GB", /\bU\.?K\.?(?![\w-])|\bUnited Kingdom\b/i],
  ["California", "US", /\bCalifornian?s?\b|\bCCPA\b|\bCPRA\b/i],
  ["Some US states", "US", /\b(?:Colorado|Connecticut|Virginia|Utah|Texas|Oregon|Montana|Nevada|Delaware|Maryland|Minnesota|New Jersey)\b|\b(?:certain|some|other|specific|applicable) (?:U\.?S\.? )?(?:states\b|state (?:privacy )?laws?\b)|\bU\.?S\.? state\b/i],
  ["Brazil", "BR", /\bBrazil(?:ian)?\b|\bLGPD\b/i],
  ["Canada", "CA", /\bCanad(?:a|ian)\b|\bQuebec\b/i],
  ["Australia", "AU", /\bAustralian?\b/i],
  ["Japan", "JP", /\bJapan(?:ese)?\b/i],
  ["South Korea", "KR", /\bKorean?\b/i],
  ["India", "IN", /\bIndian?\b(?!,? (?:Private|Pvt))/i],
];
const SOMEWHERE = /\b(?:depending|based) (?:up)?on (?:where you (?:live|are|reside)|your (?:location|country|region|state|jurisdiction|place of residence))|\b(?:certain|some) (?:countries|jurisdictions|regions|locations|places)\b/i;
const EVERYWHERE = /\b(?:regardless of|no matter) (?:where|your (?:location|country))|\bwherever you\b|\b(?:all|every) (?:of our )?(?:users?|customers?|members?)\b|\bworldwide\b/i;

/** Where the policy offers something, when these words limit it to some places. Undefined is not "everywhere": it may be said elsewhere. */
export function placeOf(text: string, lang: Lang): string | undefined {
  if (lang === "en" && EVERYWHERE.test(text)) return;
  if (lang === "en") text = text.replace(/\bnon-[\w/]+|\boutside(?: of)?(?: the)? [\w/]+/gi, ""); // "non-EU users" are not in Europe
  let places = (lang === "it" ? PLACES_IT : PLACES.map(([label, , re]) => [label, re] as const)).filter(([, re]) => re.test(text)).map(([label]) => label);
  // The widest name says both.
  if (places.includes("Europe")) places = places.filter((p) => p !== "United Kingdom");
  if (places.includes("Some US states")) places = places.filter((p) => p !== "California");
  if (places.length > 2) return "Some countries";
  return places.join(", ") || ((lang === "it" ? SOMEWHERE_IT : SOMEWHERE).test(text) ? "Some countries" : undefined);
}

/** The flags of what placeOf() returns, none for "Some countries". */
export const flagsOf = (place: string) => PLACES.filter(([label]) => place.split(", ").includes(label)).map(([, flag]) => flag);

/** The rights as things to do, the most useful first. */
export const ACTIONS: [topic: string, label: string][] = [
  ["delete", "Ask to delete your data or account"],
  ["optout", "Say no to promotional emails or ads"],
  ["access", "Ask for a copy of your data"],
  ["portability", "Download your data or move it elsewhere"],
  ["object", "Object to some uses of your data"],
  ["consent", "Take back consent you have given"],
  ["settings", "Change your privacy settings"],
  ["cookies", "Block or delete cookies"],
  ["correct", "Fix data that is wrong"],
  ["complaint", "Complain to the data protection authority"],
];

/** The topics worth points in the categories where silence leaves the reader without an answer (the self-check keeps them in step with lib/score.ts). */
const EXPECTED: Partial<Record<Category, Record<string, string>>> = {
  retention: { period: "an exact time", delete: "when data is deleted" },
  security: { encryption: "encryption", access: "limited staff access", login: "account protection", measures: "general security measures" },
  rights: { access: "seeing your data", correct: "correcting it", delete: "deleting it", portability: "taking it elsewhere", object: "objecting to its use", optout: "opting out", consent: "withdrawing consent", complaint: "complaining to the authority", cookies: "blocking cookies", settings: "changing your settings" },
};

/** The expected topics that weren't found. Empty when the category was recognized but can't be summed up: they may well be in there. */
export function notFound(category: Category, found: string[]) {
  if (found[0] === "other") return [];
  return Object.entries(EXPECTED[category] ?? {}).flatMap(([id, name]) => (found.includes(id) ? [] : [{ id, name, title: TOPICS.find((t) => t.category === category && t.id === id)!.title }]));
}
