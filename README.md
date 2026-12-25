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

| **Paste a link** | **Paste the text or choose a file** | **Use the extension** |
|---|---|---|
| Any privacy policy in English or Italian, on the [home page](https://clearclause-app.vercel.app/). | For sites that block automatic reading, such as Facebook, Amazon and TikTok. Files can be PDFs, saved web pages or plain text. | One click on the policy open in the current tab, in [Chrome](https://clearclause-app.vercel.app/extension). |

## Good to know

- **Nothing about you is saved.** No accounts, no cookies, no analytics, the texts and files you give it are not stored, and the report of a link stays in the server's cache for a day at most. See the [privacy page](https://clearclause-app.vercel.app/privacy).
- **It reads, it doesn't judge.** It reports what a policy says, not what the company actually does or whether it follows the law, and it is not legal advice.
- **It can miss things**, so open the original clause when it matters to you. For now it only reads English and Italian, and always explains in English.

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

1. `lib/fetchPolicy.ts` downloads the page and turns it into headings, paragraphs and list items. Private addresses are blocked. Sites that reserve text and data mining (robots.txt, `tdm-reservation`) are not read: paste the text instead. `lib/fileText.ts` reads PDFs in the browser and puts their lines back into paragraphs.
2. `lib/analyze.ts` groups them into clauses and `lib/model.ts` runs the BiLSTM on each one (TensorFlow.js, WASM).
3. `lib/topics.ts` holds the templates, with the words to look for in English, and `lib/italian.ts` those in Italian: in the clauses of each category it looks for set topics and gives each its prewritten explanation. Denials ("we do not sell") get their own. The quote is the sentence the network finds clearest. For retention, security and rights the report also lists the topics worth points that it did not find.
4. `lib/score.ts` holds the points. Change them there.

```sh
curl -X POST localhost:3000/api/analyze -H 'content-type: application/json' -d '{"url":"https://telegram.org/privacy"}'   # or {"text":"..."}, {"html":"..."}
```

## Dataset

The network is trained only on sentences written for this project, with the help of an AI assistant. No outside dataset is used.

| File | What it holds | Used for |
| --- | --- | --- |
| `ml/en/train.csv` | 784 made-up sentences in the style of a privacy policy, each with its labels | Training |
| `ml/en/test.csv` | 329 clauses of four real policies (GitHub, 37signals, Automattic, Wikimedia), labelled for this project | Choosing the epoch and the thresholds (GitHub), test (the other three) |
| `ml/it/train.csv` | 614 made-up sentences in Italian | Training |
| `ml/it/test.csv` | 260 clauses of two real policies in Italian (Mozilla, Wikimedia), labelled for this project | Choosing the epoch and the thresholds (Mozilla), test (Wikimedia) |

To add your own, write a row in the `train.csv` of its language: the labels separated by spaces, or none, then the sentence. The labels are `collection`, `usage`, `sharing`, `retention`, `security`, `rights` and `profiling`. A word in braces, such as `{time}`, stands for one of the phrases in `SLOTS` in `ml/train.py`, which also puts the sentences together into paragraphs.

The clauses in the two `test.csv` keep the licences of their policies (see LICENSE) and are never trained on.

## Model

One network for each language, in `models/en` and `models/it`: frozen word embeddings (100, GloVe for English and NLPL for Italian), BiLSTM (96 units per direction), max pooling, Dense 64, seven sigmoids.

English, test on 248 clauses, macro F1 0.65, micro F1 0.67:

| Label | Precision | Recall | F1 | Clauses |
| --- | --- | --- | --- | --- |
| collection | 0.65 | 0.78 | 0.71 | 60 |
| usage | 0.55 | 0.62 | 0.58 | 50 |
| sharing | 0.58 | 0.79 | 0.67 | 66 |
| retention | 0.61 | 0.89 | 0.73 | 18 |
| security | 0.38 | 1.00 | 0.55 | 6 |
| rights | 0.70 | 0.89 | 0.79 | 37 |
| profiling | 0.39 | 0.77 | 0.52 | 17 |

Italian, test on 145 clauses, macro F1 0.61, micro F1 0.62:

| Label | Precision | Recall | F1 | Clauses |
| --- | --- | --- | --- | --- |
| collection | 0.43 | 0.90 | 0.58 | 29 |
| usage | 0.80 | 0.69 | 0.74 | 35 |
| sharing | 0.54 | 0.56 | 0.55 | 36 |
| retention | 0.30 | 1.00 | 0.46 | 3 |
| security | 0.50 | 0.75 | 0.60 | 4 |
| rights | 0.67 | 0.86 | 0.75 | 14 |
| profiling | 0.75 | 0.50 | 0.60 | 6 |

- The Italian test is one policy, and part of the training sentences were written after reading it: expect a little less on others. `retention`, `security` and `profiling` have too few clauses to trust their figures.
- The English test is small, comes from three policies and has labels given by one annotator: `security` and `profiling` have too few clauses to trust their figures.
- A fixed rule in `lib/analyze.ts` adds the retention clauses the network misses.

Retrain (Python 3.9 to 3.11, about a minute on a laptop, plus the downloads):

```sh
cd ml
python3 -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt
./download.sh && python train.py && ./convert.sh
python train.py --lang it && ./convert.sh it
```

## Stack

Next.js, [Astryx](https://astryx.atmeta.com/), [lucide-react](https://lucide.dev/), [loading-dev](https://loading.dev/), [torph](https://torph.lochie.me/), TensorFlow and TensorFlow.js.
