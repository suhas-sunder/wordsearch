import {
  Accessibility, Apple, Baby, Binary, Bird, BookOpen, BookText,
  Calculator, CalendarDays, Car, Cat, Church, CircleHelp, ClipboardList, CloudSun, CodeXml, Compass,
  Dog, FileDown, FileText, Fish, FlaskConical, Flower2, Gamepad2, Globe, GraduationCap,
  Grid3X3, Grip, Hand, HeartPulse, House, Info, KeyRound, Landmark, Languages, Layers,
  LayoutGrid, LibraryBig, Luggage, Mail, MapPin, Microscope, Music, Orbit, Palette,
  PawPrint, PencilLine, Pizza, Printer, Radio, School, Search, Shield, Shapes, Snowflake, SlidersHorizontal,
  Sun, TrainFront, Trophy, UserRound, UsersRound, Utensils, Waves, ZoomIn,
  type LucideIcon
} from "lucide-react";

const iconByCategorySlug: Record<string, LucideIcon> = {
  "animals-word-searches": PawPrint,
  "holiday-word-searches": CalendarDays,
  "science-word-searches": FlaskConical,
  "math-word-searches": Calculator,
  "language-arts-word-searches": BookText,
  "geography-word-searches": Globe,
  "history-word-searches": Landmark,
  "food-and-drink-word-searches": Utensils,
  "sports-word-searches": Trophy,
  "travel-word-searches": Luggage,
  "health-and-wellness-word-searches": HeartPulse,
  "music-word-searches": Music,
  "books-and-reading-word-searches": BookOpen,
  "art-word-searches": Palette,
  "nature-and-weather-word-searches": Flower2,
  "faith-word-searches": Church,
  "classroom-and-values-word-searches": School
};

const categorySlugByLabel: Record<string, string> = {
  animals: "animals-word-searches",
  holiday: "holiday-word-searches",
  holidays: "holiday-word-searches",
  science: "science-word-searches",
  math: "math-word-searches",
  "language arts": "language-arts-word-searches",
  geography: "geography-word-searches",
  history: "history-word-searches",
  "food and drink": "food-and-drink-word-searches",
  sports: "sports-word-searches",
  travel: "travel-word-searches",
  "health and wellness": "health-and-wellness-word-searches",
  wellness: "health-and-wellness-word-searches",
  music: "music-word-searches",
  "books and reading": "books-and-reading-word-searches",
  art: "art-word-searches",
  "nature and weather": "nature-and-weather-word-searches",
  faith: "faith-word-searches",
  "classroom and values": "classroom-and-values-word-searches"
};

function categorySlugFor(slug?: string, label?: string) {
  const normalizedSlug = slug?.trim().toLowerCase();
  if (normalizedSlug && Object.hasOwn(iconByCategorySlug, normalizedSlug)) return normalizedSlug;
  const normalizedLabel = label?.trim().toLowerCase();
  if (!normalizedLabel || !Object.hasOwn(categorySlugByLabel, normalizedLabel)) return undefined;
  const categorySlug = categorySlugByLabel[normalizedLabel];
  return Object.hasOwn(iconByCategorySlug, categorySlug) ? categorySlug : undefined;
}

const destinations: Record<string, LucideIcon> = {
  "/": House,
  "/free-printable-word-searches": Printer,
  "/online-word-search": Gamepad2,
  "/word-search-generator": Grid3X3,
  "/categories": LayoutGrid,
  "/topics": LibraryBig,
  "/large-print-word-searches": ZoomIn,
  "/word-searches-for-kids": Baby,
  "/word-searches-for-adults": UserRound,
  "/word-searches-for-seniors": UsersRound,
  "/word-searches-for-teachers": GraduationCap,
  "/homeschool-word-searches": School,
  "/esl-word-searches": Languages,
  "/word-search-worksheets": ClipboardList,
  "/word-search-pdf": FileDown,
  "/word-search-with-answer-key": KeyRound,
  "/daily-word-search": CalendarDays,
  "/specialty-word-search-generators": Shapes,
  "/easy-word-searches": Grid3X3,
  "/hard-word-searches": Grid3X3,
  "/pack-builder": Layers,
  "/guides": BookOpen,
  "/about": Info,
  "/how-word-searches-are-made": PencilLine,
  "/editorial-policy": ClipboardList,
  "/accessibility": Accessibility,
  "/contact": Mail,
  "/faq": CircleHelp,
  "/search": Search,
  "/privacy": Shield,
  "/terms": FileText,
  "/copyright": FileText,
  "/suhas-sunder": UserRound,
  "/collections/easy-printable-word-searches": Printer,
  "/collections/hard-printable-word-searches": Printer,
  "/collections/word-searches-with-answer-keys": KeyRound,
  "/collections/classroom-word-search-worksheets": ClipboardList,
  "/collections/animal-word-search-printables": PawPrint,
  "/collections/science-word-search-worksheets": FlaskConical,
  "/collections/seasonal-word-searches": CalendarDays,
  "/collections/geography-word-search-worksheets": Globe,
  "/collections/language-arts-word-search-worksheets": BookText,
  "/collections/math-word-search-worksheets": Calculator,
  "/collections/history-word-search-worksheets": Landmark,
  "/collections/travel-word-search-printables": Luggage,
  "/guides/how-to-print-a-word-search": Printer,
  "/guides/how-to-make-a-word-search-with-answer-key": KeyRound,
  "/guides/large-print-word-searches": ZoomIn,
  "/guides/how-to-make-a-word-search": Grid3X3,
  "/guides/word-search-difficulty-guide": SlidersHorizontal,
  "/guides/word-search-rules": ClipboardList,
  "/guides/word-search-solving-tips": Compass,
  "/guides/classroom-word-search-ideas": GraduationCap,
  "/guides/homeschool-word-search-ideas": School,
  "/guides/esl-word-search-activities": Languages,
  "/guides/custom-word-lists-for-word-searches": PencilLine,
  "/guides/vocabulary-practice-with-word-searches": BookText,
  "/specialty/morse-code-word-search-generator": Radio,
  "/specialty/binary-word-search-generator": Binary,
  "/specialty/hexadecimal-word-search-generator": CodeXml,
  "/specialty/braille-word-search-generator": Grip,
  "/specialty/hidden-message-word-search-generator": KeyRound,
  "/specialty/greek-alphabet-word-search-generator": Languages,
  "/specialty/japanese-kana-word-search-generator": Languages,
  "/specialty/spanish-word-search-generator": BookText,
  "/specialty/french-word-search-generator": BookOpen,
  "/specialty/semaphore-word-search-generator": Compass,
  "/specialty/roman-numeral-word-search-generator": Landmark,
  "/specialty/asl-fingerspelling-word-search-generator": Hand,
  "/specialty/emoji-word-search-generator": Shapes
};

const categorySlugBySegment: Record<string, string> = {
  holidays: "holiday-word-searches",
  wellness: "health-and-wellness-word-searches",
  "classroom-values": "classroom-and-values-word-searches"
};

const topicIcons: Record<string, LucideIcon> = {
  "dog-word-search": Dog,
  "cat-word-search": Cat,
  "wild-cats-word-search": Cat,
  "birds-word-search": Bird,
  "ocean-animals-word-search": Fish,
  "biology-word-search": Microscope,
  "world-capitals-word-search": Globe,
  "map-vocabulary-word-search": MapPin,
  "ancient-egypt-word-search": Landmark,
  "road-trip-word-search": Car,
  "train-travel-word-search": TrainFront,
  "musical-instruments-word-search": Music,
  "reading-word-search": BookOpen,
  "book-parts-word-search": BookText,
  "library-word-search": LibraryBig,
  "painting-word-search": Palette,
  "colors-word-search": Palette,
  "fractions-word-search": Calculator,
  "shapes-word-search": Shapes,
  "swimming-word-search": Waves,
  "solar-system-word-search": Orbit,
  "school-supplies-word-search": PencilLine,
  "fruits-word-search": Apple,
  "pizza-word-search": Pizza,
  "flowers-word-search": Flower2,
  "weather-word-search": CloudSun,
  "summer-word-search": Sun,
  "winter-word-search": Snowflake
};

function siteIconFor(href: string, label?: string): { icon: LucideIcon; category?: string } {
  const path = href.split(/[?#]/, 1)[0];
  if (Object.hasOwn(destinations, path)) return { icon: destinations[path] };

  const [, section, slug, topic] = path.split("/");
  if (section === "word-searches" && topic && Object.hasOwn(topicIcons, topic)) return { icon: topicIcons[topic] };
  const slugCandidate = section === "categories" ? slug : section === "word-searches"
    ? categorySlugBySegment[slug] ?? `${slug}-word-searches` : undefined;
  const category = categorySlugFor(slugCandidate, label);
  if (category) return { icon: iconByCategorySlug[category], category };

  const fallback: Record<string, LucideIcon> = { guides: BookOpen, collections: Layers, specialty: Grid3X3, play: Gamepad2, print: Printer, pdf: FileDown, "answer-key": KeyRound };
  return { icon: Object.hasOwn(fallback, section) ? fallback[section] : Grid3X3 };
}

const accentDestinations = {
  printable: new Set([
    "free-printable-word-searches", "word-search-pdf", "large-print-word-searches", "word-search-with-answer-key",
    "easy-printable-word-searches", "hard-printable-word-searches", "word-searches-with-answer-keys",
    "how-to-print-a-word-search", "how-to-make-a-word-search-with-answer-key", "print", "pdf", "answer-key"
  ]),
  play: new Set(["online-word-search", "play", "daily-word-search", "word-search-solving-tips"]),
  education: new Set([
    "word-searches-for-teachers", "homeschool-word-searches", "esl-word-searches", "word-search-worksheets",
    "pack-builder", "classroom-values", "classroom-and-values-word-searches", "language-arts", "language-arts-word-searches",
    "books-and-reading", "books-and-reading-word-searches", "math", "math-word-searches",
    "classroom-word-search-worksheets", "language-arts-word-search-worksheets", "math-word-search-worksheets",
    "classroom-word-search-ideas", "homeschool-word-search-ideas", "esl-word-search-activities", "vocabulary-practice-with-word-searches"
  ]),
  seasonal: new Set(["holidays", "holiday-word-searches", "seasonal-word-searches"]),
  science: new Set(["science", "science-word-searches", "science-word-search-worksheets", "geography", "geography-word-searches", "geography-word-search-worksheets"])
};

function siteAccent(href: string) {
  const [, section, slug] = href.split(/[?#]/, 1)[0].split("/");
  return Object.entries(accentDestinations).find(([, paths]) => paths.has(section) || paths.has(slug))?.[0] ?? "brand";
}

export function SectionLabel({ href, children }: { href: string; children: React.ReactNode }) {
  return <span className="eyebrow section-label" data-accent={siteAccent(href)}><SiteIcon href={href} size={16} />{children}</span>;
}

export function SiteIcon({ href, categoryLabel, size = 18 }: { href: string; categoryLabel?: string; size?: number }) {
  const { icon: Icon, category } = siteIconFor(href, categoryLabel);
  return <Icon className="site-icon" size={size} strokeWidth={1.8} aria-hidden="true" focusable="false" data-site-icon="" data-accent={siteAccent(href)} data-category-icon={category} />;
}

export function CategoryIcon({ slug, label, className = "" }: { slug?: string; label?: string; className?: string }) {
  const category = categorySlugFor(slug, label);
  if (!category) return null;
  const Icon = iconByCategorySlug[category];
  return <Icon className={`site-icon category-icon ${className}`.trim()} size={18} strokeWidth={1.8} aria-hidden="true" focusable="false" data-accent={siteAccent(`/categories/${category}`)} data-category-icon={category} />;
}
