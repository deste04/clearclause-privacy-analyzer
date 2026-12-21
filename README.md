# ClearClause

**You clicked “I agree”, here’s what you agreed to.**

ClearClause reads a privacy policy for you and explains in plain words what the site does with your data, with a score from 0 to 100 and the original clause next to each point, so you can always check it yourself.

**[Try it at clearclause-app.vercel.app](https://clearclause-app.vercel.app/)** or open one of the [81 policies already read](https://clearclause-app.vercel.app/browse).

## What you find out

For each policy ClearClause answers seven questions:

- **What it collects**, such as contact details, location, device data or what you do on the service
- **Why it uses it**, from running the service to personalization
- **Who gets it**, such as advertisers, analytics services, group companies or authorities
- **How long it keeps it**, and whether the policy gives a deadline at all
- **How it protects it**
- **What you can ask for**, such as a copy, a correction or deletion
- **Whether it profiles you**, with targeted ads or tracking on other sites

Every practice adds or takes away a fixed number of points, shown next to each explanation, and what the policy doesn't mention is marked as not found.

## How to use it

- **Paste a link** to any privacy policy in English on the [home page](https://clearclause-app.vercel.app/).
- **Paste the text** when a site doesn't allow automatic reading, as Facebook, Amazon and TikTok do.
- **Use the [Chrome extension](https://clearclause-app.vercel.app/extension)** to analyze the policy open in the current tab with one click.

## Your privacy

There are no accounts, no cookies and no analytics. The texts you paste are not stored, and the report of a link stays in the server's cache for a day at most, without anything about you. Details are on the [privacy page](https://clearclause-app.vercel.app/privacy).

## Limits

ClearClause reports what a policy says, not what the company actually does, and it doesn't judge whether the policy follows the law. It is an automated reading that can miss things or be wrong, so open the original clause when it matters to you, and it is not legal advice. For now it only reads policies in English.

---

The rest of this page is for developers.

## Run it

```sh
npm install
npm run dev                        # http://localhost:3000
npx tsx lib/analyze.check.ts       # self-check, includes Python and TensorFlow.js giving the same scores
```

Each analysis has its own address: `/analysis/netflix` for the sites on `/browse` (`lib/sites.json`, the first 12 are also on the home page), `/analysis/example.com/privacy` for any other.

## Chrome extension

`extension/` analyzes the policy open in the current tab: one click reads the page and shows its report in Chrome's side panel, also where downloads are blocked. Load it from `chrome://extensions` (Developer mode, Load unpacked). To use another server, change the address in `panel.js` and `manifest.json`.

The page `/extension` offers it as a zip: after committing a change to the extension, run `npm run extension` to update it.

## How it works

1. `lib/fetchPolicy.ts` downloads the page and turns it into headings, paragraphs and list items. Private addresses are blocked. Sites that reserve text and data mining (robots.txt, `tdm-reservation`) are not read: paste the text instead.
2. `lib/analyze.ts` groups them into clauses and `lib/model.ts` runs the BiLSTM on each one (TensorFlow.js, WASM).
3. `lib/topics.ts` holds the templates: in the clauses of each category it looks for set topics and gives each its prewritten explanation. Denials ("we do not sell") get their own. The quote is the sentence the network finds clearest. For retention, security and rights the report also lists the topics worth points that it did not find.
4. `lib/score.ts` holds the points. Change them there.

```sh
curl -X POST localhost:3000/api/analyze -H 'content-type: application/json' -d '{"url":"https://telegram.org/privacy"}'   # or {"text":"..."}, {"html":"..."}
```

## Datasets

| Dataset | Format | Annotations | Used for |
| --- | --- | --- | --- |
| [OPP-115](https://usableprivacy.org/data) | 115 website policies, one CSV each | 10 categories with attributes and highlighted spans, three annotators | Training, thresholds and test |
| [APP-350](https://usableprivacy.org/data) | 350 app policies, YAML | 58 practices, first or third party | Extra training for collection and sharing, recall on apps |
| [PrivacyQA](https://github.com/AbhilashaRavichander/PrivacyQA_EMNLP) | 1,750 questions, TSV | Relevant sentences, OPP-115 category of each question | Recall test only |

Papers: Wilson et al., OPP-115, ACL 2016. Zimmeck et al., APP-350, PETS 2019. Ravichander et al., PrivacyQA, EMNLP 2019.

OPP-115 and APP-350 are for research, teaching and scholarship, non commercial. The PrivacyQA repository carries an MIT licence file. The weights in `public/model/` follow the stricter terms (see LICENSE).

The seven labels come from OPP-115: First Party Collection/Use is split into `collection` and `usage` by its attributes, `rights` joins User Access and User Choice, `profiling` gathers advertising, marketing and personalization purposes, tracking and Do Not Track. A label holds when two annotators out of three agree.

## Model

Frozen GloVe embeddings (100), BiLSTM (96 units per direction), max pooling, Dense 64, seven sigmoids. Whole policies are held out: 80 train, 10 validation, 25 test. Three setups were compared and this one had the best validation score.

Test on 842 paragraphs, macro F1 0.72, micro F1 0.75:

| Label | Precision | Recall | F1 | Paragraphs |
| --- | --- | --- | --- | --- |
| collection | 0.62 | 0.88 | 0.73 | 202 |
| usage | 0.85 | 0.65 | 0.74 | 225 |
| sharing | 0.68 | 0.86 | 0.76 | 206 |
| retention | 0.50 | 0.40 | 0.44 | 15 |
| security | 0.95 | 0.77 | 0.85 | 48 |
| rights | 0.70 | 0.73 | 0.72 | 107 |
| profiling | 0.79 | 0.83 | 0.81 | 198 |

- On single sentences macro F1 drops to 0.57: the site classifies whole clauses and uses sentences only to pick the quote.
- `retention` has 15 test paragraphs, too few to trust the figure. A fixed rule in `lib/analyze.ts` adds the clauses the network misses.
- APP-350 test recall: collection 0.83, sharing 0.80.
- PrivacyQA recall on single sentences is low (dataretention 0.22, first 0.47, third 0.43, user_access 0.31, datasecurity 0.52, user_choice 0.16): its sentences answer a question and often don't state the practice themselves.

Retrain (Python 3.9 to 3.11, about four minutes on a laptop):

```sh
cd ml
python3 -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt
./download.sh && python train.py && ./convert.sh
```

## Stack

Next.js, [Astryx](https://astryx.atmeta.com/), [lucide-react](https://lucide.dev/), [loading-dev](https://loading.dev/), [torph](https://torph.lochie.me/), TensorFlow and TensorFlow.js.
