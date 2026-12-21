<h1 align="center">ClearClause</h1>

<p align="center"><strong>You clicked “I agree”, here’s what you agreed to.</strong></p>

<p align="center">Privacy policies explained in plain words, with a score from 0 to 100 and the original clause next to each point.</p>

<p align="center">
  <a href="https://clearclause-app.vercel.app/"><strong>Try it</strong></a> ·
  <a href="https://clearclause-app.vercel.app/browse">81 policies already read</a> ·
  <a href="https://clearclause-app.vercel.app/extension">Chrome extension</a>
</p>

<p align="center"><a href="https://clearclause-app.vercel.app/"><img src="https://clearclause-app.vercel.app/opengraph-image" alt="ClearClause: you clicked I agree, here’s what you agreed to" width="900"></a></p>

## See it in 30 seconds

<p align="center"><a href="public/demo.mp4"><img src="docs/demo.jpg" alt="Demo video: searching for Spotify, opening its report with a score of 58 out of 100 and reading the clauses behind a category. Click to play." width="900"></a></p>

Search a site, open its report and read the clauses behind each score. Click the picture to play the video.

## A score you can check

<p align="center"><a href="https://clearclause-app.vercel.app/analysis/yahoo"><img src="docs/report.png" alt="Yahoo's privacy policy scored 38 out of 100, with a bar for each of the seven categories" width="900"></a></p>

Every practice adds or takes away a fixed number of points, shown next to each explanation, and every explanation links to the sentence it comes from.

| Question | For example |
|---|---|
| **What does it collect?** | contact details, location, device data, what you do |
| **Why does it use it?** | running the service, ads, personalization |
| **Who gets it?** | advertisers, analytics services, authorities |
| **How long does it keep it?** | and whether it gives a deadline at all |
| **How does it protect it?** | encryption, access limits |
| **What can you ask for?** | a copy, a correction, deletion |
| **Does it profile you?** | targeted ads, tracking on other sites |

## Three ways to use it

| **Paste a link** | **Paste the text** | **Use the extension** |
|---|---|---|
| Any privacy policy in English, on the [home page](https://clearclause-app.vercel.app/). | For sites that block automatic reading, such as Facebook, Amazon and TikTok. | One click on the policy open in the current tab, in [Chrome](https://clearclause-app.vercel.app/extension). |

## Good to know

- **Nothing about you is saved.** No accounts, no cookies, no analytics, the texts you paste are not stored, and the report of a link stays in the server's cache for a day at most. See the [privacy page](https://clearclause-app.vercel.app/privacy).
- **It reads, it doesn't judge.** It reports what a policy says, not what the company actually does or whether it follows the law, and it is not legal advice.
- **It can miss things**, so open the original clause when it matters to you. For now it only reads English.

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
