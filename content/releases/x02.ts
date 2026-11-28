import type { Topic } from "@/content/topics";

/** X02 only. The frozen source remains in content/staged/christmas.ts for offline QA.
 * Do not import the staged catalog into the runtime. X03 is a separate future format.
 */
export const easyChristmasReleaseTopic: Topic = {
  slug: "holidays/easy-christmas-word-search",
  topicSlug: "easy-christmas-word-search",
  categorySegment: "holidays",
  categorySlug: "holiday-word-searches",
  title: "Easy Christmas Word Search",
  description: "Find twelve short Christmas and winter words in a compact grid with horizontal and vertical paths.",
  words: ["STAR", "GIFT", "TREE", "SNOW", "BELL", "TOY", "JOY", "CARD", "RED", "BOW", "PIE", "SLED"],
  bestFor: "a short holiday activity or a first word search",
  notes: [
    "Look for decorations, gifts, winter weather, and a seasonal treat.",
    "Words run from left to right or top to bottom, never backward or diagonally.",
    "Print the puzzle and keep its matching answer key for checking."
  ],
  publicationStatus: "published",
  difficulty: "easy",
  audience: ["A short holiday activity", "Practice finding words in rows and columns"],
  seed: "staged-x02-christmas-easy-v1",
  introduction: "Find twelve familiar words such as STAR, TREE, GIFT and SLED. Choose this Christmas puzzle when you want a smaller grid with no diagonal or backward answers, or try the regular Christmas word search for more variety.",
  context: "The word bank mixes decorations, gifts, snowy weather, and a holiday treat. Every answer contains three or four letters. Scan a row from left to right or a column from top to bottom, starting with the first letter of each word.",
  difficultyNote: "This 12 × 12 grid has twelve short words and only left-to-right and top-to-bottom placements.",
  printNote: "Print on Letter or A4 paper, or download the puzzle and its matching answer key. Keep the same word list and seed for matching copies.",
  metaTitle: "Easy Christmas Word Search | Free Printable with Answers",
  metaDescription: "Find 12 short Christmas words in a 12 × 12 grid with no backward or diagonal answers. Play online or print a free puzzle and matching answer key.",
  reviewedOn: "2026-11-28",
  rows: 12,
  columns: 12,
  directions: ["E", "S"],
  largePrintSuitable: false,
  relatedSlugs: ["holidays/christmas-word-search", "holidays/winter-word-search", "holidays/new-year-word-search", "holidays/halloween-word-search"]
};
