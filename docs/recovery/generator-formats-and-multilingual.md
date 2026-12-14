# Generator formats and native-script roadmap

The Generators link opens the existing directory at `/specialty-word-search-generators`. The standard maker stays at `/word-search-generator`. The directory and specialty routes retain their existing canonical URLs, metadata and indexing settings. Unavailable formats keep their explanatory pages and existing encoded links can still replay. New visitors reach an A–Z puzzle by default. Alternative formats live under Advanced settings or on their dedicated pages.

## Format inventory

| Format | Readiness | What the current implementation does |
| --- | --- | --- |
| Standard A–Z | Functional | Places Latin letters and digits from user-supplied words. Accented letters may fold to their A–Z forms. |
| Hidden message | Functional | Places the message in unused cells from left to right and top to bottom. An overlong message is shortened with a visible warning. |
| Morse | Functional with limitations | Encodes Latin letters and digits as dot-and-dash cells. Accepts raw groups without validating them against the Morse alphabet. Long groups may exceed output limits and no conversion legend is supplied. |
| Hexadecimal | Functional with limitations | Represents each uppercase Latin letter or digit as a two-digit hexadecimal code. Uses character codes rather than treating each input word as a number. |
| Visual Braille | Experimental | Displays Unicode letter patterns. Digits stay ordinary digits. Full transcription, tactile output and standard PDF glyphs are unavailable. |
| Binary | Experimental | Displays one eight-bit character code per cell. The former rendering crossed cell boundaries even with the sample puzzle. Preview and play now fit those tokens inside their own cells. Printable type can still get small, and the downloadable PDF can reject wide cells. Grid text preserves every token and its cell boundary. |
| Greek-style symbols | Experimental | Substitutes Greek symbols for individual Latin letters. C and G both map to Γ, and B and V both map to Β. Native Greek input and downloadable PDF glyphs are unavailable. |
| Kana-style symbols | Experimental | Substitutes symbols for Latin letters. C, Q and X all map to ク. Native kana input, validated romanization and downloadable PDF glyphs are unavailable. |
| Spanish words in an A–Z grid | Experimental | Folds accents and ñ to A–Z, so `año` and `ano` share the same grid tokens. The word bank retains the source spelling. |
| French words in an A–Z grid | Experimental | Folds accents and omits unsupported ligatures. `cœur` becomes `CUR` unless the author supplies `coeur`. The word bank retains the source spelling. |
| Geometric symbols | Experimental | Substitutes geometric symbols and uses shared mappings such as C and R → △. Direct emoji input and downloadable PDF glyphs are unavailable. |
| ASL fingerspelling | Unavailable | The existing legacy definition can replay text labels such as ASL-A. There are no handshapes or movement. |
| Semaphore | Unavailable | The old preview used geometric symbols. No flag positions were implemented. |
| Roman numerals | Unavailable | The old preview used ordinary Latin words. It did not convert numbers to Roman numerals. |

## Native-script implementation for a separate release

1. Add an opt-in, versioned puzzle definition for each reviewed language or script. Keep existing alphabet-pack IDs and seeded replay intact. Start with one script and publish its exact casing, normalization, punctuation and accepted-letter rules. Use canonical normalization where it is appropriate, preserve meaningful accents and letters, and surface lossy input or duplicates before puzzle generation. [Unicode normalization](https://www.unicode.org/reports/tr15/)
2. Use user-perceived characters as cells where the script permits that model. Test grapheme boundaries, combining marks, language-specific casing and mixed-script rejection against real examples. Document scripts that need contextual shaping, right-to-left presentation or a different cell model before enabling them. [Unicode text segmentation](https://www.unicode.org/reports/tr29/) · [HarfBuzz shaping overview](https://harfbuzz.github.io/what-is-harfbuzz.html)
3. Use an editorially reviewed, versioned filler set for each format. Preserve deterministic placements by pinning the tokenization and filler versions in the definition. Keep visible words, chosen grid tokens and screen-reader descriptions consistent.
4. Bundle appropriately licensed fonts by script. Prove coverage and shaping in browser preview, print, standalone SVG, PNG and offline HTML. Select a PDF pipeline that embeds or subsets the right fonts, preserves text extraction and handles any required shaping and direction before claiming PDF support. Measure glyph bounds in small and large grids. [pdf-lib custom font embedding](https://github.com/Hopding/pdf-lib#embed-font-and-measure-text) · [HarfBuzz font and shaping documentation](https://harfbuzz.github.io/)
5. Gate exposure on preview, solver, print, answer key, PDF, SVG, PNG, tabular text, offline HTML, saved definitions and shared-link parity. Use native-speaker review and reproducible fixtures with accented, decomposed, and deliberately unsupported input. Preserve old URLs and do not publish new language landing pages until the generator itself is ready.
