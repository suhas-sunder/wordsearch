import type { AlphabetPackId, Difficulty } from "@/lib/puzzle/types";

export interface SitePage {
  slug: string;
  title: string;
  h1: string;
  description: string;
  intro: string;
  presetWords: string[];
  difficulty: Difficulty;
  alphabetPack?: AlphabetPackId;
  modules: string[];
  faq?: Array<{ question: string; answer: string }>;
}

export const corePages: SitePage[] = [
  {
    slug: "word-search-generator",
    title: "Free Word Search Generator | Make and Print Puzzles",
    h1: "Word Search Generator",
    description: "Make a custom word search with print, PDF, answer key, share, and online play controls.",
    intro: "Start with your own word list, choose the difficulty, and keep the exact seed so every output matches.",
    presetWords: ["classroom", "teacher", "vocabulary", "printable", "answer", "students", "worksheet", "custom", "share", "puzzle"],
    difficulty: "medium",
    modules: ["settings", "exports", "specialty", "faq"],
    faq: [
      { question: "Can I use phrases?", answer: "Yes. Phrases stay readable in the word bank while the puzzle places the tokens without spaces." },
      { question: "Why did a word not fit?", answer: "The builder lists excluded words and suggests increasing the grid, allowing overlap, or reducing the list." }
    ]
  },
  {
    slug: "free-printable-word-searches",
    title: "Free Printable Word Searches | PDFs and Answer Keys",
    h1: "Free Printable Word Searches",
    description: "Browse free printable word searches with clean worksheets, matching answer keys, and real curated topics.",
    intro: "This print-first collection helps visitors choose an existing puzzle before using the custom generator.",
    presetWords: ["print", "paper", "worksheet", "answer", "letter", "a4", "teacher", "classroom", "word bank", "student"],
    difficulty: "easy",
    modules: ["printTips", "categories", "largePrint", "faq"],
    faq: [
      { question: "How do I print the puzzle without the surrounding website?", answer: "Open a puzzle and choose Print this puzzle. Its print view excludes navigation, editing controls and advertisements. Check the preview before printing student copies." },
      { question: "How do I keep the answer key off a student copy?", answer: "In the print or PDF dialog, clear Answer key page for a puzzle-only copy. Keep a separate download with that option selected for checking answers." },
      { question: "Which paper setting should I choose?", answer: "Match US Letter or A4 and the orientation to the paper in your printer. Check the printer preview at actual size; browser or printer scaling can otherwise change the size of the grid and word bank." }
    ]
  },
  {
    slug: "online-word-search",
    title: "Play Word Search Online Free | I Love Word Search",
    h1: "Online Word Search",
    description: "Choose a curated word search to play in the browser, then share or print the same seeded puzzle when needed.",
    intro: "This play-first collection leads to existing topics and a featured online puzzle without duplicating the builder.",
    presetWords: ["online", "timer", "solve", "touch", "mobile", "reveal", "share", "daily", "random", "play"],
    difficulty: "medium",
    modules: ["play", "mobile", "daily", "faq"],
    faq: [
      { question: "How can I select words with a keyboard?", answer: "Start a puzzle and focus a grid cell. Arrow keys move between cells. Enter or Space sets the start and submits the end of a straight path; Escape cancels an unfinished selection." },
      { question: "Can I tap the first and last letter instead of dragging?", answer: "Open Accessibility and controls and choose Tap endpoints. Tap the first cell, then the last cell of a straight word. The word bank marks words that have been found." },
      { question: "Can I print the same puzzle after playing online?", answer: "Yes. Use that puzzle’s print or PDF controls. Its existing seed and configuration determine the grid and answers; switching between play and output does not require generating a different puzzle." }
    ]
  },
  {
    slug: "word-search-pdf",
    title: "Word Search PDFs | Printable Puzzles and Answer Keys",
    h1: "Word Search PDF Maker",
    description: "Prepare PDF-ready word searches with clean puzzle pages, matching solutions, QR links, and printing guidance.",
    intro: "The PDF hub explains the export workflow and routes visitors to existing puzzles or the custom generator.",
    presetWords: ["pdf", "download", "letter", "a4", "portrait", "landscape", "margins", "solution", "ink", "print"],
    difficulty: "medium",
    modules: ["pdf", "answerKey", "margins", "faq"],
    faq: [
      { question: "Where is my puzzle PDF created?", answer: "The browser creates the download from the current puzzle definition. A PDF download does not submit your word list to a PDF-generation server." },
      { question: "Can I download a puzzle and its answers together?", answer: "Select Answer key page in the Download PDF dialog to include the matching solution. Clear it for a puzzle-only file. Preview the selected paper size and orientation before downloading." },
      { question: "Why might a share link not fit in a QR code?", answer: "A custom share link contains the word list and settings. A long list can exceed QR capacity. Use the full copyable share link when the interface reports that a QR code cannot be created; a missing QR is not a different puzzle." }
    ]
  },
  {
    slug: "word-search-worksheets",
    title: "Word Search Worksheets | Classroom and Homeschool Printables",
    h1: "Word Search Worksheets",
    description: "Browse worksheet-ready word searches with subject collections, name and date lines, word banks, and answer keys.",
    intro: "This collection is organized for teachers, homeschoolers, tutors, and substitute plans.",
    presetWords: ["spelling", "vocabulary", "warm up", "homework", "lesson", "review", "name", "date", "teacher", "student"],
    difficulty: "easy",
    modules: ["teacherUses", "gradeBands", "subjects", "faq"]
  },
  {
    slug: "word-search-with-answer-key",
    title: "Word Search with Answer Key | Printable Solution Pages",
    h1: "Word Search with Answer Key",
    description: "Generate a student word search and a matching answer key from the same seed.",
    intro: "Answer keys are generated from the same placements as the puzzle so preview, print, and solution pages agree.",
    presetWords: ["answer", "solution", "key", "teacher", "check", "highlight", "grade", "student", "copy", "print"],
    difficulty: "medium",
    modules: ["answerKey", "printTips", "faq"]
  },
  {
    slug: "easy-word-searches",
    title: "Easy Word Searches | Simple Printable and Online Puzzles",
    h1: "Easy Word Searches",
    description: "Build easy word searches with fewer directions, readable grids, and shorter word lists.",
    intro: "Easy mode uses forward and downward words by default for younger learners and quick warm-ups.",
    presetWords: ["cat", "dog", "sun", "book", "tree", "fish", "home", "smile", "game", "read"],
    difficulty: "easy",
    modules: ["kids", "printTips", "related"]
  },
  {
    slug: "hard-word-searches",
    title: "Hard Word Searches | Challenging Printable Puzzles",
    h1: "Hard Word Searches",
    description: "Create hard word searches with backward, upward, and diagonal directions for experienced solvers.",
    intro: "Hard mode increases direction variety and works best with larger grids and richer vocabulary.",
    presetWords: ["labyrinth", "strategy", "diagonal", "backward", "cryptic", "challenge", "pattern", "analysis", "precision", "focus"],
    difficulty: "hard",
    modules: ["difficulty", "adults", "faq"]
  },
  {
    slug: "large-print-word-searches",
    title: "Free Large Print Word Searches | Printable PDFs",
    h1: "Large Print Word Searches",
    description: "Browse large-print word searches with readable themes, bigger cells, high contrast, and clean print surfaces.",
    intro: "This collection pairs real adult-friendly topics with guidance for readable print settings.",
    presetWords: ["garden", "travel", "music", "cooking", "birds", "holiday", "family", "memory", "reading", "nature"],
    difficulty: "easy",
    modules: ["largePrint", "seniors", "printTips"],
    faq: [
      { question: "Why can a large grid still have small letters on paper?", answer: "A sheet has a fixed printable width. More columns leave less room for each cell, even when a larger display option is selected. Check the downloaded file at actual size and consider a smaller grid with fewer, shorter words." },
      { question: "Does choosing larger print move the words?", answer: "Output sizing alone keeps the current puzzle’s placements. Editing the word list, grid dimensions, seed or directions can create a different puzzle, so keep those settings when you need a matching reprint." },
      { question: "What should I check before making several copies?", answer: "Check both the grid letters and word-bank text, the page margins and the answer page. Make one test copy using the intended paper and printer settings. A large-print label does not guarantee a particular physical text size on every printer." }
    ]
  },
  {
    slug: "word-searches-for-kids",
    title: "Free Word Searches for Kids | Play Online or Print",
    h1: "Word Searches for Kids",
    description: "Kid-friendly word searches with simple themes, easy directions, and printable answer keys.",
    intro: "Choose age-appropriate word lists and keep the grid readable without turning the page into classroom clutter.",
    presetWords: ["animal", "color", "school", "friend", "apple", "story", "music", "flower", "planet", "happy"],
    difficulty: "easy",
    modules: ["ageBands", "topics", "faq"]
  },
  {
    slug: "word-searches-for-adults",
    title: "Word Searches for Adults | Printable and Online Puzzles",
    h1: "Word Searches for Adults",
    description: "Adult-friendly word searches with richer vocabulary, clean design, large-print options, and printable PDFs.",
    intro: "No childish styling, no clutter: just a focused puzzle workflow and calm topic browsing.",
    presetWords: ["gardening", "literature", "architecture", "cuisine", "passport", "symphony", "gallery", "history", "landmark", "photography"],
    difficulty: "hard",
    modules: ["adults", "hobbies", "largePrint"]
  },
  {
    slug: "word-searches-for-seniors",
    title: "Word Searches for Seniors | Calm Large-Print Puzzles",
    h1: "Word Searches for Seniors",
    description: "Calm, adult word searches with large-print presets and print-first layouts.",
    intro: "Choose a familiar topic, follow the printed instructions, and use the large-print option if you prefer a more readable grid.",
    presetWords: ["garden", "birds", "cooking", "travel", "family", "flowers", "history", "music", "holiday", "books"],
    difficulty: "easy",
    modules: ["seniors", "largePrint", "topics"]
  },
  {
    slug: "word-searches-for-teachers",
    title: "Word Searches for Teachers | Printable Classroom Puzzles",
    h1: "Word Searches for Teachers",
    description: "Find teacher-ready word searches, subject collections, classroom worksheets, answer keys, and custom vocabulary tools.",
    intro: "Choose an existing resource for quick use or send a lesson-specific list to the generator.",
    presetWords: ["vocabulary", "spelling", "lesson", "subject", "review", "clue", "answer", "grade", "classroom", "worksheet"],
    difficulty: "medium",
    modules: ["teacherUses", "subjects", "answerKey", "faq"],
    faq: [
      { question: "Can I make a worksheet from my own lesson vocabulary?", answer: "Use the generator and enter the words you have chosen for the lesson. Check any excluded words before printing, and keep the word list and difficulty appropriate for your group." },
      { question: "How do I add student name and date lines?", answer: "Select Name/date in the puzzle’s output controls, then check the printable preview. Keep Answer key page selected for your checking copy and clear it for a student-only download." },
      { question: "What should I keep for an exact classroom reprint?", answer: "Keep the downloaded PDF or the full puzzle definition, including the seed, word list, grid dimensions and directions. A share link also encodes the word list, so do not include private student information in a link you distribute." }
    ]
  },
  {
    slug: "homeschool-word-searches",
    title: "Homeschool Word Searches | Flexible Printable Activities",
    h1: "Homeschool Word Searches",
    description: "Homeschool word searches for subject bundles, seasonal work, road trips, and flexible review.",
    intro: "Build a worksheet around the exact words you are studying, then print the student copy and answer key.",
    presetWords: ["homeschool", "lesson", "science", "history", "reading", "travel", "season", "review", "family", "activity"],
    difficulty: "medium",
    modules: ["homeschool", "subjects", "collections"]
  },
  {
    slug: "esl-word-searches",
    title: "ESL Word Searches | Vocabulary Practice Worksheets",
    h1: "ESL Word Searches",
    description: "Vocabulary-focused word searches for ESL topics like food, weather, travel, family, and school.",
    intro: "Keep direction settings simple while learners focus on recognizing and spelling new words.",
    presetWords: ["family", "weather", "school", "travel", "market", "breakfast", "friend", "city", "question", "answer"],
    difficulty: "easy",
    modules: ["esl", "topics", "printTips"]
  },
  {
    slug: "daily-word-search",
    title: "Daily Word Search | New Seeded Puzzle Every Day",
    h1: "Daily Word Search",
    description: "Play or print a daily seeded word search puzzle with reproducible difficulty options.",
    intro: "The daily page uses a stable date-based seed so the same day produces the same puzzle.",
    presetWords: ["daily", "morning", "focus", "solve", "print", "share", "today", "challenge", "puzzle", "routine"],
    difficulty: "medium",
    modules: ["daily", "play", "share"]
  },
  {
    slug: "categories",
    title: "Word Search Categories | Browse Printable Puzzle Hubs",
    h1: "Word Search Categories",
    description: "Browse canonical word search category hubs for animals, holidays, science, math, geography, and more.",
    intro: "Categories organize broad search intent without creating thin pages for every modifier combination.",
    presetWords: ["animals", "holidays", "science", "math", "reading", "geography", "history", "sports", "travel", "music"],
    difficulty: "medium",
    modules: ["categories", "related"]
  },
  {
    slug: "topics",
    title: "Word Search Topics | Curated Printable Puzzle Pages",
    h1: "Word Search Topics",
    description: "Browse curated word search topic pages with real word lists, print controls, and related links.",
    intro: "Each topic page is canonical and exposes difficulty, printable, PDF, large-print, and answer-key modes in one place.",
    presetWords: ["halloween", "planets", "dogs", "fractions", "countries", "weather", "soccer", "cooking", "gardening", "books"],
    difficulty: "medium",
    modules: ["topics", "categories"]
  },
  {
    slug: "specialty-word-search-generators",
    title: "Specialty Word Search Generators | Morse, Braille, Binary and More",
    h1: "Specialty Word Search Generators",
    description: "Explore experimental symbol mappings and draft specialty formats, with current input, PDF, and language limitations explained before use.",
    intro: "These formats include experimental mappings and unfinished scaffolds. Review each format's current limitations before preparing a worksheet; native language and assistive-technology support is not implied.",
    presetWords: ["signal", "code", "symbol", "braille", "morse", "binary", "hex", "greek", "kana", "message"],
    difficulty: "medium",
    modules: ["specialty", "alphabetPacks", "faq"]
  },
  {
    slug: "guides",
    title: "Word Search Guides | Printing, Difficulty, Lists, and Classroom Ideas",
    h1: "Word Search Guides",
    description: "Practical word search guides for creating, printing, teaching, solving, and building better word lists.",
    intro: "Guides support the generator workflow without bloating core puzzle pages.",
    presetWords: ["guide", "print", "difficulty", "classroom", "homeschool", "tips", "word list", "large print", "hidden", "activity"],
    difficulty: "medium",
    modules: ["guides", "related"]
  }
];

// Preserve the existing general answers only where a page explicitly requests them.
export const generalPuzzleFaq: NonNullable<SitePage["faq"]> = [
  { question: "Are the puzzles free to print?", answer: "Yes. The core builder is designed for no-signup personal, classroom, homeschool, and casual puzzle use." },
  { question: "Can I get an answer key?", answer: "Yes. The answer key uses the exact same seed and placements as the puzzle preview." },
  { question: "Can the same puzzle be shared?", answer: "Yes. Share links encode the settings, words, seed, and alphabet pack needed to reproduce the puzzle." }
];

export const supportPages: SitePage[] = [
  { slug: "about", title: "About I Love Word Search", h1: "About I Love Word Search", description: "Learn about the I Love Word Search platform.", intro: "We build calm, useful word search tools for printing, play, teaching, and repeat use.", presetWords: ["about", "puzzle", "print", "share", "teacher"], difficulty: "easy", modules: ["support"] },
  { slug: "faq", title: "Word Search FAQ", h1: "Word Search FAQ", description: "Answers to common word search generator, print, PDF, answer key, and sharing questions.", intro: "Common questions about making, printing, sharing, and solving word searches.", presetWords: ["question", "answer", "print", "share", "grid"], difficulty: "easy", modules: ["faq"], faq: generalPuzzleFaq },
  { slug: "contact", title: "Contact I Love Word Search", h1: "Contact", description: "Contact and support information for I Love Word Search.", intro: "For now, use this page as the support and feedback landing page for the project.", presetWords: ["contact", "support", "feedback", "help", "message"], difficulty: "easy", modules: ["support"] },
  { slug: "accessibility", title: "Accessibility", h1: "Accessibility", description: "Accessibility approach for I Love Word Search.", intro: "The generator prioritizes readable controls, keyboard operation, high contrast, and large-print output.", presetWords: ["access", "focus", "keyboard", "contrast", "print"], difficulty: "easy", modules: ["accessibility"] },
  { slug: "privacy", title: "Privacy Policy", h1: "Privacy Policy", description: "Privacy policy and local puzzle-state notes for I Love Word Search.", intro: "Generated puzzle state is encoded in links and recent puzzle state is stored locally in the browser.", presetWords: ["privacy", "local", "state", "browser", "share"], difficulty: "easy", modules: ["legal"] },
  { slug: "terms", title: "Terms of Use", h1: "Terms of Use", description: "Terms of use for generated and printable I Love Word Search puzzles.", intro: "These surfaces are for personal, classroom, homeschool, and reasonable educational use.", presetWords: ["terms", "print", "classroom", "share", "use"], difficulty: "easy", modules: ["legal"] },
  { slug: "copyright", title: "Copyright", h1: "Copyright", description: "Copyright information for I Love Word Search.", intro: "Respect third-party word lists, copyrighted material, and classroom resource ownership.", presetWords: ["copyright", "words", "source", "credit", "license"], difficulty: "easy", modules: ["legal"] },
  { slug: "search", title: "Search Word Searches", h1: "Search Word Searches", description: "Search topics, categories, collections, guides, and generator pages.", intro: "Search is a utility surface for finding canonical pages and should not create indexable clutter.", presetWords: ["search", "topic", "category", "guide", "collection"], difficulty: "easy", modules: ["search"] }
];

export function getSitePage(slug: string) {
  return [...corePages, ...supportPages].find((page) => page.slug === slug);
}
