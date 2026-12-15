import { DocumentLink } from "@/components/layout/DocumentLink";
import Link from "next/link";
import { SiteIcon } from "@/components/layout/SiteIcon";
import { categories } from "@/content/categories";
import { collections } from "@/content/collections";
import { guides } from "@/content/guides";
import { generatorDirectoryPath, specialtyProfile, specialtyRoutes } from "@/content/specialty";
import { topics } from "@/content/topics";
import { SeoSectionAd, type AdTemplate } from "@/components/layout/AdSlot";
import { DiscoveryCardContent } from "@/components/page/DiscoveryCards";
import { PuzzleSearch } from "@/components/search/PuzzleSearch";
import { generalPuzzleFaq } from "@/content/routes";

export function QuickLinks() {
  const links = [
    ["/free-printable-word-searches", "Free printable"],
    ["/online-word-search", "Online play"],
    ["/large-print-word-searches", "Large print"],
    ["/word-searches-for-kids", "Kids"],
    ["/word-searches-for-adults", "Adults"],
    ["/word-searches-for-teachers", "Teachers"],
    ["/word-search-generator", "Generator"]
  ];
  return (
    <nav className="quick-links" aria-label="Puzzle formats and audiences">
      {links.map(([href, label]) => <Link key={href} href={href}><SiteIcon href={href} />{label}</Link>)}
    </nav>
  );
}

export function CategoryGrid() {
  return (
    <section id="puzzle-categories" className="content-section site-shell">
      <div className="section-heading">
        <h2>Browse by Category</h2>
        <p>Start with a broad subject, then choose an existing puzzle topic that fits.</p>
      </div>
      <div className="link-grid">
        {categories.filter((category) => category.publicationStatus === "published").map((category) => (
          <Link className="catalog-card" key={category.slug} href={`/categories/${category.slug}`}>
            <DiscoveryCardContent href={`/categories/${category.slug}`} title={category.title} description={category.description} />
          </Link>
        ))}
      </div>
    </section>
  );
}

export function TopicStrip({ categorySegment }: { categorySegment?: string }) {
  const published = topics.filter((topic) => topic.publicationStatus === "published");
  const source = categorySegment ? published.filter((topic) => topic.categorySegment === categorySegment) : published.slice(0, 18);
  return (
    <section className="content-section site-shell">
      <div className="section-heading">
        <h2>Featured Topics</h2>
        <p>Open a curated topic with printable, PDF, answer-key, large-print, and online options.</p>
      </div>
      <div className="topic-list">
        {source.slice(0, 24).map((topic) => (
          <Link key={topic.slug} href={`/word-searches/${topic.slug}`}><SiteIcon href={`/word-searches/${topic.slug}`} />{topic.title}</Link>
        ))}
      </div>
    </section>
  );
}

export function CollectionGrid() {
  return (
    <section className="content-section site-shell">
      <div className="section-heading">
        <h2>Curated Collections</h2>
        <p>Browse focused groups for classrooms, holidays, travel, parties, and quiet puzzle time.</p>
      </div>
      <div className="link-grid compact">
        {collections.filter((collection) => collection.publicationStatus === "published").map((collection) => (
          <Link className="catalog-card" key={collection.slug} href={`/collections/${collection.slug}`}>
            <DiscoveryCardContent href={`/collections/${collection.slug}`} title={collection.title} description={collection.description} meta={`${collection.relatedTopics.length} puzzles`} />
          </Link>
        ))}
      </div>
    </section>
  );
}

export function SpecialtyGrid() {
  const available = specialtyRoutes.filter((route) => {
    const { readiness } = specialtyProfile(route);
    return readiness === "available" || readiness === "limited";
  });
  return (
    <section className="content-section site-shell">
      <div className="section-heading">
        <h2>Specialty generators</h2>
      </div>
      <div className="link-grid compact">
        {available.map((route) => (
          <DocumentLink className="catalog-card" key={route.slug} href={`/specialty/${route.slug}`} data-specialty-readiness={route.implementation}>
            <DiscoveryCardContent href={`/specialty/${route.slug}`} title={specialtyProfile(route).title} description={specialtyProfile(route).input} />
          </DocumentLink>
        ))}
      </div>
      <p><DocumentLink className="icon-text-link" href={generatorDirectoryPath}><SiteIcon href={generatorDirectoryPath} />Browse all generator formats</DocumentLink></p>
    </section>
  );
}

export function GuideGrid() {
  return (
    <section className="content-section site-shell">
      <div className="section-heading">
        <h2>Practical Guides</h2>
        <p>Get help with printing, answer keys and puzzle settings.</p>
      </div>
      <div className="link-grid compact">
        {guides.filter((guide) => guide.publicationStatus === "published").map((guide) => (
          <Link className="catalog-card" key={guide.slug} href={`/guides/${guide.slug}`}>
            <DiscoveryCardContent href={`/guides/${guide.slug}`} title={guide.title} description={guide.description} />
          </Link>
        ))}
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section className="content-section site-shell two-col">
      <div>
        <h2>Make, Check, Print</h2>
        <p>Paste words, choose difficulty, and regenerate from a saved seed. The same placements drive the preview, printable student page, answer key, and share link.</p>
      </div>
      <ol className="steps">
        <li><strong>Enter words.</strong><span>Paste lines, comma-separated lists, or clue-mode answers.</span></li>
        <li><strong>Generate.</strong><span>Validate fit, adjust grid size, and keep the seed.</span></li>
        <li><strong>Use it.</strong><span>Print, open the PDF-ready view, share, or play online.</span></li>
      </ol>
    </section>
  );
}

export function FaqBlock({ items }: { items?: Array<{ question: string; answer: string }> }) {
  if (!items?.length) return null;
  return (
    <section className="content-section site-shell">
      <div className="section-heading">
        <h2>FAQ</h2>
      </div>
      <div className="faq-list">
        {items.map((item) => (
          <details key={item.question}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

const searchTools = [
  { href: "/categories#puzzle-categories", title: "Browse all categories", description: "Find puzzles by subject, from animals and science to history and holidays." },
  { href: "/free-printable-word-searches", title: "Print a ready-made puzzle", description: "Choose a reviewed puzzle with a word bank and a matching answer key." },
  { href: "/online-word-search", title: "Play a puzzle online", description: "Find words in your browser with a mouse, touch, or keyboard." },
  { href: "/word-search-generator", title: "Make your own word search", description: "Paste your own words and choose a grid size and difficulty." },
  { href: "/word-search-pdf", title: "Save a puzzle as a PDF", description: "Create a PDF for US Letter or A4 paper, with an optional answer page." },
  { href: "/large-print-word-searches", title: "Find large-print puzzles", description: "Browse printable puzzles with larger letters and roomier grids." },
  { href: "/word-search-worksheets", title: "Find classroom worksheets", description: "Browse subject-based puzzles for vocabulary practice and classroom activities." },
  { href: "/pack-builder", title: "Build a worksheet pack", description: "Collect several puzzles into one printable packet for a class or group." }
];

export function SearchTools() {
  return <section className="content-section site-shell tools-section">
    <PuzzleSearch label="Search the puzzle catalog" />
    <div className="section-heading"><h2>Find, play or make a word search</h2></div>
    <div className="tool-grid">
      {searchTools.map((tool) => {
        const Destination = tool.href === "/pack-builder" ? DocumentLink : Link;
        return <Destination className="catalog-card" key={tool.href} href={tool.href}>
          <DiscoveryCardContent {...tool} />
        </Destination>;
      })}
    </div>
  </section>;
}

export function EditorialModules({ modules, faq, adTemplate }: { modules: string[]; faq?: Array<{ question: string; answer: string }>; adTemplate: AdTemplate }) {
  return (
    <>
      {modules.includes("categories") && <CategoryGrid />}
      {modules.includes("topics") && <TopicStrip />}
      {modules.includes("collections") && <CollectionGrid />}
      {modules.includes("specialty") && <SpecialtyGrid />}
      {modules.includes("guides") && <GuideGrid />}
      <HowItWorks />
      <SeoSectionAd template={adTemplate} />
      {(!!faq?.length || modules.includes("faq")) && <FaqBlock items={faq?.length ? faq : generalPuzzleFaq} />}
    </>
  );
}
