# longev8y.com

The LONGEV8Y website: 33 pages in English, Hindi and Gujarati, built with [Astro](https://astro.build) as plain files.

Every page is one Markdown file per language in `src/content/`. From that file the build makes the page, its search and social tags, its structured data, its share image, its Markdown copy for AI tools, and its lines in the sitemap and `llms.txt`. Change the file and all of them change.

## Run it

You need Node 24 (`nvm use` picks it up from `.nvmrc`).

```sh
npm install
npm run dev        # work on it, at http://localhost:4321
npm run build      # check types, build into dist/, index the search
npm run preview    # look at the built site, at http://localhost:4321
```

Site search works only in the built site, not in `npm run dev`.

| Command | What it does |
| --- | --- |
| `npm test` | Checks the content rules (lengths, banned words, missing translations) and the code. Takes a second. |
| `npm run check` | Checks the built site: dead links, tags, languages, sitemap, unfinished pages. Run `npm run build` first. |
| `npm run build:variants` | Builds three test copies of the site: every service set up, some set up, and one with a case study. |
| `npm run test:e2e` | Opens every page in every browser. Needs `npm run build` and `npm run build:variants`, and once `npx playwright install`. For one browser: `npx playwright test --project=chromium`. |
| `npm run lighthouse` | Measures speed, accessibility and SEO on the running preview. |
| `npm run unreviewed` | Lists the translations nobody has checked yet. |
| `npm run inventory` | Writes `docs/page-inventory.md`: every page with its title, description, headline and question. |

## Settings

Copy `.env.example` to `.env` and fill in what you have. Nothing is required: each blank setting has a fallback, and `npm run build` ends with a list of what is still blank.

| Setting | What to put in | While it is blank |
| --- | --- | --- |
| `PUBLIC_GTM_ID` | Google Tag Manager container, `GTM-…` | No analytics load, and no cookie banner is shown |
| `PUBLIC_GA4_ID` | For your own records only. GA4 is a tag inside Tag Manager | Nothing changes |
| `PUBLIC_CALENDLY_URL` | Address of your Calendly event | "Book a call" goes to the contact page |
| `PUBLIC_FORMSPREE_ID` | The last part of your form's address, `formspree.io/f/…` | The contact form is an email button |
| `PUBLIC_BEEHIIV_EMBED` | The whole code from beehiiv's "Get embed code", between single quotes | A subscribe button is shown |
| `PUBLIC_BEEHIIV_SUBSCRIBE_URL` | Address of your beehiiv subscribe page | The subscribe button opens an email |
| `PUBLIC_BEEHIIV_LANG_FIELD` | Name of a beehiiv custom field that should receive `en`, `hi` or `gu` | The language is not passed on |
| `PUBLIC_WHATSAPP_NUMBER` | Number with country code | The WhatsApp button is left out of the links page |

The street address and the company registration number go in `src/config/site.ts`. Until then the contact page shows a TODO in their place.

### Google Tag Manager and GA4

1. Create a container and put its ID in `PUBLIC_GTM_ID`.
2. In Tag Manager, add a **Google tag** with your GA4 measurement ID, on all pages. Do not add GA4 to the code as well, or every visit counts twice.
3. The site sends these events, each with a `label`: `cta_click`, `form_submit`, `booking_scheduled`, `language_switch`, `link_in_bio_click`, `newsletter_signup_click`. For each one, add a **Custom Event** trigger with that name and a GA4 event tag.
4. In GA4, mark `booking_scheduled` and `form_submit` as key events.

Consent Mode is already set up: in the EU, the EEA and the UK everything is denied until the visitor accepts. The banner goes by the browser's time zone, because the site has no server to tell where someone is.

**Seeing visits from AI assistants.** In GA4, open **Admin**, then **Channel groups** under *Data display*, and choose **Create new channel group**. Add a channel called "AI assistants" with the condition *Source*, *matches regex*:

```
^(.*\.)?(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com)$
```

Move it above *Referral*, because a visit goes to the first channel it matches. Google explains the steps [here](https://support.google.com/analytics/answer/13051316).

### beehiiv

1. In **Subscribers**, open **Subscribe forms** and create a form.
2. On the **Style** tab use the site's colours: background `#430C14`, text `#FFFFFF`, button `#FFFFFF` with `#BA2835` text.
3. On the **Settings** tab turn on **Require double opt-in**, so nobody can sign up someone else.
4. Choose **Save & get embed code** and put all of it in `PUBLIC_BEEHIIV_EMBED`, between single quotes.

Set `PUBLIC_BEEHIIV_SUBSCRIBE_URL` too. Some ad blockers stop beehiiv's form from loading, and the link under it still works for those visitors. That link also tells beehiiv which kind of page the subscriber came from, and their language if `PUBLIC_BEEHIIV_LANG_FIELD` is set. The form itself cannot.

### Formspree

The form is sent in the background, and then the visitor sees our own thank-you page in their language. This works on every Formspree plan. If you turn on Formspree's check for robots, visitors see it on Formspree's own page first.

### Calendly

"Book a call" opens Calendly over the page, and only when somebody presses it. If the window is blocked, the link opens Calendly itself.

## Editing

### Rules that `npm test` enforces

- English titles have 50 to 60 characters and descriptions 140 to 160. Hindi and Gujarati have the same maximums and no minimum.
- Service pages have at least 1,000 English words, guides 1,200, How we work 900, About 600 and glossary terms 250.
- Every answer has at least two sentences.
- These words are not allowed: seamless, robust, cutting-edge, leverage, unlock, empower, transform, solution, journey, production-ready.
- Every page exists in all three languages. A missing one stops the build.

Change `updated` whenever you change a page. The sitemap and the page itself show that date.

### Add or change something

| To | Do this |
| --- | --- |
| Change words on a page | Edit `src/content/<collection>/<en, hi or gu>/<page>.md`, in all three languages |
| Change words on buttons and menus | Edit `src/i18n/en.json`, `hi.json` and `gu.json` |
| Add a guide | Copy a file in `src/content/articles/en`, `hi` and `gu`, with the same name in each. It appears in the guides, its topic, its author's page and the links page by itself |
| Add a glossary term | The same in `src/content/glossary/` |
| Add another page | The same in `src/content/pages/`. Link to it from somewhere: `npm run check` wants every page within three clicks of the home page |
| Add a question to a page | Add it to `faqs` at the top of the file. The structured data follows |
| Add a portrait | Put the photo in `src/assets/people/`, import it in `src/config/people.ts` and set `photo` |
| Add a bio | Set `bio` in `src/config/people.ts`, two or three sentences per language |
| Publish a case study | Add `src/content/caseStudies/en/<client>.md`, `hi` and `gu`. The menu link, the list and the large panel on the home page appear by themselves. For the first one, delete the question "Why are there no case studies here?" from the three About files. `tests/fixtures/case-study.ts` shows every field |
| Mark a translation as checked | Set `reviewed: true` in the file. `npm run unreviewed` lists the rest |
| Move a page | Rename the files, then add the old address to `redirects` in `astro.config.ts`: `redirects: { '/old/': '/new/' }`, once per language |

Sections of a page are the `blocks` list in its file. `src/lib/blocks.ts` names every kind and its fields.

### Turn a newsletter issue into a guide

1. Wait a week or so after sending it.
2. Copy an existing guide in all three languages, and give it a question as its headline.
3. Rewrite the opening as a direct answer of two or three sentences, and write 3 to 5 points for `tldr`.
4. Turn the headings into questions, link each fact to its source, and leave out anything that only made sense in that week's email.
5. Set `published` to today, and link back to the guide from the next issue.

### Editing in the browser

`.pages.yml` sets up [Pages CMS](https://pagescms.org), an editor for content in a GitHub repository. Sign in with GitHub, choose this repository, and every field has a form. Its changes are commits, so they can be undone.

## Before launch

- Portraits and bios of both founders, the street address and the registration number. Each shows as a TODO on the page until it is there.
- A legal review of the Privacy and Terms pages. Afterwards remove the note in `src/views/BlocksView.astro`.
- A fluent reader for Hindi and Gujarati: `npm run unreviewed`.
- The settings above, at least Calendly and Formspree.

## Going live

Nothing is deployed yet, and there is no build pipeline. GitHub Pages can serve this site as it is. When you want that:

1. Add a workflow that runs `npm ci`, `npm test`, `npm run build` and `npm run check`, then publishes `dist/` with GitHub's `upload-pages-artifact` and `deploy-pages` actions. Astro keeps an [up-to-date example](https://docs.astro.build/en/guides/deploy/github/).
2. In the repository's settings, set the Pages source to **GitHub Actions**, and add the settings above as repository variables for the workflow to pass to the build.
3. `public/CNAME` already holds `longev8y.com`.
4. In [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters), add the site and submit `https://longev8y.com/sitemap-index.xml`.
5. Run [PageSpeed Insights](https://pagespeed.web.dev) and Google's [Rich Results Test](https://search.google.com/test/rich-results) on the live site. Neither can see a site that is not public.

## Where things are

```
src/content/      every page, one file per language
src/i18n/         words shared by all pages
src/config/       contact details, founders, service settings
src/lib/          what is made from the content: tags, structured data, Markdown copies, sitemap, llms.txt
src/components/   the parts of a page; blocks/ has one file per kind of section
src/views/        whole pages, one per kind
src/scripts/      the little JavaScript there is: consent, events, search, forms
scripts/          the commands in the table above
tests/            unit/ for rules and code, e2e/ for the site in a browser
```

Colours, type sizes and breakpoints are at the top of `src/styles/global.css`.
