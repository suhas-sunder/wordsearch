# Portfolio discovery review

Reviewed December 14, 2026. The WordSearch placements are included in this review branch. The other placements below are proposals for the respective repositories.

## Eligibility for future links

Check ownership against a first-party repository or creator attribution, then open the destination and verify the feature a visitor would use. Include a site only when that task is available immediately and serves the source page’s audience. Parked domains, preliminary landing pages, unfinished tools and planned sites are ineligible even if they already receive traffic or appear in search results. Recheck behavior and the canonical host when an approved path changes.

Make each recommendation on its own merits. Use task-specific anchors, reserve the shared footer for creator profiles, and keep links outside the primary workflow. Use local logos and ordinary links without embeds, tracking parameters or third-party libraries. Google’s guidance specifically calls out excessive link exchanges and widely distributed template links. [Google Search spam policies](https://developers.google.com/search/docs/essentials/spam-policies#link-spam)

## Approved WordSearch destinations

| Site | Destination and visitor purpose | Current WordSearch placements |
| --- | --- | --- |
| I Love Coloring Page | [Printable coloring library](https://www.ilovecoloringpage.com/coloring-pages) for a second paper activity | Homepage, classroom and homeschool hubs and guides, teacher and worksheet pages, pack builder, printable and kids hubs, About |
| iLoveTimers | [Classroom countdown](https://www.ilovetimers.com/classroom-timer/) for puzzle stations and transitions | Homepage, classroom and homeschool hubs and guides, teacher and worksheet pages, pack builder, printable and kids hubs, About |
| MorseWords | [Custom printable worksheets](https://www.morsewords.com/morse-code-printable-worksheets) and the [A–Z Morse chart](https://www.morsewords.com/morse-code-alphabet) | Homepage, classroom and homeschool contexts, pack builder, Morse generator, About |
| Free Typing Camp | [Focused typing practice](https://freetypingcamp.com/typing-practice) for a follow-up word and accuracy activity | Homepage, vocabulary and ESL guides, About |
| AllTextConverters | [Remove duplicate lines](https://www.alltextconverters.com/remove-duplicate-lines/) to clean a word list | Standard maker after the puzzle, custom word-list guide, About |
| iLoveSVG | [SVG to PNG](https://www.ilovesvg.com/svg-to-png-converter) to size an exported puzzle image | Standard maker after the puzzle, About |

Coloring pages, timer, Morse worksheets, typing, list cleanup and SVG conversion were checked on the live sites. The timer and text cleaner currently redirect their slashless canonical forms to the working trailing-slash route. Free Typing Camp uses the apex host and its current FTC mark. The review uses local assets from the creator’s sites and repositories.

## Proposed links back to WordSearch and between portfolio tools

Only apply a proposal when the receiving editor confirms there is a suitable location on that exact page. For pairs outside this table, retain the existing navigation unless a concrete visitor task justifies an addition.

| Source and proposed placement | Destination | Visitor purpose |
| --- | --- | --- |
| I Love Coloring Page, below the grid on the [Animals collection](https://www.ilovecoloringpage.com/coloring-pages/animals) | [WordSearch animal category](https://www.ilovewordsearch.com/categories/animals-word-searches) | Find a paper puzzle for the same topic as the selected coloring activity |
| iLoveTimers, after the timer on [Classroom Timer](https://www.ilovetimers.com/classroom-timer/) | [WordSearch teacher hub](https://www.ilovewordsearch.com/word-searches-for-teachers) | Find activities to run during a timed station |
| MorseWords, after the [worksheet builder](https://www.morsewords.com/morse-code-printable-worksheets) | [WordSearch Morse generator](https://www.ilovewordsearch.com/specialty/morse-code-word-search-generator) | Turn a word list from code practice into a matching puzzle |
| Free Typing Camp, after the practice choices on [Focused Typing Practice](https://freetypingcamp.com/typing-practice) | [WordSearch vocabulary guide](https://www.ilovewordsearch.com/guides/vocabulary-practice-with-word-searches) | Alternate typing and word-recognition practice |
| AllTextConverters, after the example on [Remove Duplicate Lines](https://www.alltextconverters.com/remove-duplicate-lines/) | [WordSearch standard maker](https://www.ilovewordsearch.com/word-search-generator) | Paste a cleaned vocabulary list into a puzzle generator |
| iLoveSVG, in the document sharing examples on [SVG to PNG](https://www.ilovesvg.com/svg-to-png-converter) | [WordSearch standard maker](https://www.ilovewordsearch.com/word-search-generator) | Make an SVG-grid example to convert, following its puzzle and export guidance |
| MorseWords [worksheet builder](https://www.morsewords.com/morse-code-printable-worksheets), after the download guidance | [iLoveTimers classroom countdown](https://www.ilovetimers.com/classroom-timer/) | Give learners a timed decode round |
| iLoveTimers [Classroom Timer](https://www.ilovetimers.com/classroom-timer/), in the printable activity suggestions | [MorseWords worksheets](https://www.morsewords.com/morse-code-printable-worksheets) | Prepare a handout for a timed activity |
| MorseWords [typing practice](https://www.morsewords.com/typing), after the drills | [Free Typing Camp practice](https://freetypingcamp.com/typing-practice) | Practise ordinary keyboard accuracy and punctuation |
| Free Typing Camp [Focused Typing Practice](https://freetypingcamp.com/typing-practice), after the drills | [MorseWords typing practice](https://www.morsewords.com/typing) | Add a focused dot-and-dash typing drill |

## Profiles and exclusions

- Creator identity uses the [portfolio](https://www.suhassunder.com/), [LinkedIn](https://www.linkedin.com/in/s-sunder/), [GitHub developer profile](https://github.com/suhas-sunder) and [DEV Community](https://dev.to/suhassunder). The portfolio and GitHub explicitly link to the same LinkedIn URL. LinkedIn limits anonymous verification. DEV identifies Suhas by name and links to his GitHub. The repository-level EmojiKitchenGame URL found in the reference footers is unrelated to creator identity.
- The [MorseWords Pinterest boards](https://ca.pinterest.com/Morsewords/) and [MorseWords YouTube channel](https://www.youtube.com/@morsecodewords) are listed on the project itself and resolve to its name. They appear under the project name on About. Person structured data contains only the creator profiles.
- iLoveWorksheets and WordMythology are preliminary landing pages and are excluded from all placements and proposals.
- X returned HTTP 403 for the personal URL listed by MorseWords, and DEV links to a different handle. The personal Instagram resolves but the visible material did not establish a relevant publishing focus. Existing WordSkull, ProductivityGarden and DoodleGarden accounts belong to other brands. Facebook, Reddit, TikTok, Instructables and Spotify were omitted because the evidence did not establish a direct use for WordSearch visitors.

## Local acceptance

The compact cards and a divider-list alternative were rendered on the homepage
and teacher hub. The cards keep the logo, task and description together and give
each destination a clear tap area. The final review captured 60 full-page renders
across 390, 768 and 1440 px in both themes, including About, teacher and worksheet
hubs, standard and specialty generators, an individual puzzle, and the footer.

Rendered title, canonical, robots, ad placement and sampled puzzle-cell values
matched the production baseline. The largest observed navigation layout-shift
score was 0.0015 or less. Local logo and social assets total 11.9 KB and load
below the fold. Observed initial script transfer differed by up to 4.8 KB
across the sampled routes. The new components render links and images on the
server. The 218-route static audit, 64 curated PDFs, eleven-generator output
suite and standard SVG, PNG, text and worksheet exports passed. Browser checks
intercepted advertising traffic.
