interface PortfolioDestination {
  path: `/${string}`;
  task: string;
  description: string;
}

interface PortfolioSite {
  name: string;
  canonicalUrl: `https://${string}/`;
  logo: `/discovery/${string}`;
  description: string;
  destinations: Record<string, PortfolioDestination>;
}

// Include only owner-approved, operational sites and verified task destinations.
export const portfolioSites = {
  coloring: {
    name: "I Love Coloring Page",
    canonicalUrl: "https://www.ilovecoloringpage.com/",
    logo: "/discovery/coloring.svg",
    description: "Printable coloring pages grouped by theme, season and age.",
    destinations: {
      library: { path: "/coloring-pages", task: "Pick a coloring page", description: "Find a printable coloring activity for the same theme as your puzzle." }
    }
  },
  timer: {
    name: "iLoveTimers",
    canonicalUrl: "https://www.ilovetimers.com/",
    logo: "/discovery/timer.webp",
    description: "Browser timers for classroom activities, study sessions and breaks.",
    destinations: {
      classroom: { path: "/classroom-timer/", task: "Set a classroom timer", description: "Run a fullscreen countdown for puzzle stations, timed rounds or transitions." }
    }
  },
  morse: {
    name: "MorseWords",
    canonicalUrl: "https://www.morsewords.com/",
    logo: "/discovery/morse.webp",
    description: "Morse code translation, practice, reference charts and printable worksheets.",
    destinations: {
      worksheet: { path: "/morse-code-printable-worksheets", task: "Make a Morse code worksheet", description: "Turn your own words into a separate practice sheet with optional answers." },
      alphabet: { path: "/morse-code-alphabet", task: "Look up Morse letters", description: "Check the dot-and-dash patterns for A–Z while solving a Morse puzzle." }
    }
  },
  typing: {
    name: "Free Typing Camp",
    canonicalUrl: "https://freetypingcamp.com/",
    logo: "/discovery/typing.webp",
    description: "Guided typing lessons, focused drills and timed tests.",
    destinations: {
      practice: { path: "/typing-practice", task: "Practise typing", description: "Follow a vocabulary activity with focused word and accuracy drills." }
    }
  },
  text: {
    name: "AllTextConverters",
    canonicalUrl: "https://www.alltextconverters.com/",
    logo: "/discovery/text.webp",
    description: "Browser tools to clean, format and reorganize text.",
    destinations: {
      duplicates: { path: "/remove-duplicate-lines/", task: "Remove repeated words", description: "Deduplicate a list with one word per line before pasting it into the maker." }
    }
  },
  svg: {
    name: "iLoveSVG",
    canonicalUrl: "https://www.ilovesvg.com/",
    logo: "/discovery/svg.webp",
    description: "SVG tools for editing artwork and converting it to other formats.",
    destinations: {
      png: { path: "/svg-to-png-converter", task: "Resize an SVG as PNG", description: "Convert an exported SVG grid to a PNG at the pixel size you need." }
    }
  }
} as const satisfies Record<string, PortfolioSite>;

export interface ActivityToolLink {
  href: string;
  name: string;
  logo: string;
  task: string;
  description: string;
}

function activity<Site extends keyof typeof portfolioSites>(siteId: Site, target: keyof (typeof portfolioSites)[Site]["destinations"]): ActivityToolLink {
  const site: PortfolioSite = portfolioSites[siteId];
  const destination = site.destinations[String(target)];
  return {
    href: new URL(destination.path, site.canonicalUrl).href,
    name: site.name,
    logo: site.logo,
    task: destination.task,
    description: destination.description
  };
}

const classroom = activity("timer", "classroom");
const coloring = activity("coloring", "library");
const morseWorksheet = activity("morse", "worksheet");
const typing = activity("typing", "practice");
const wordList = activity("text", "duplicates");
const svgExport = activity("svg", "png");

const classroomPaths = new Set([
  "/word-searches-for-teachers", "/word-search-worksheets", "/homeschool-word-searches",
  "/collections/classroom-word-search-worksheets", "/pack-builder",
  "/guides/classroom-word-search-ideas", "/guides/homeschool-word-search-ideas"
]);

const contexts = {
  home: { heading: "More activities to try", links: [coloring, classroom, morseWorksheet, typing] },
  classroom: { heading: "Plan the next classroom activity", links: [classroom, coloring, morseWorksheet] },
  paper: { heading: "Pair your puzzle with another activity", links: [coloring, classroom] },
  vocabulary: { heading: "Follow up with typing practice", links: [typing] },
  maker: { heading: "Prepare a word list or reuse a grid", links: [wordList, svgExport] },
  wordList: { heading: "Clean up a word list", links: [wordList] },
  morse: { heading: "Morse code practice and reference", links: [activity("morse", "alphabet"), morseWorksheet] }
};

const portfolioOverview = Object.values(portfolioSites).map((site) => ({
  href: site.canonicalUrl,
  name: site.name,
  logo: site.logo,
  task: site.name,
  description: site.description
}));

export function activityToolContext(path: string): { heading: string; links: ActivityToolLink[] } | null {
  if (classroomPaths.has(path)) return contexts.classroom;

  switch (path) {
    case "/": return contexts.home;
    case "/about": return { heading: "Other sites by Suhas Sunder", links: portfolioOverview };
    case "/free-printable-word-searches":
    case "/word-searches-for-kids": return contexts.paper;
    case "/guides/esl-word-search-activities":
    case "/guides/vocabulary-practice-with-word-searches": return contexts.vocabulary;
    case "/word-search-generator": return contexts.maker;
    case "/guides/custom-word-lists-for-word-searches": return contexts.wordList;
    case "/specialty/morse-code-word-search-generator": return contexts.morse;
    default: return null;
  }
}
