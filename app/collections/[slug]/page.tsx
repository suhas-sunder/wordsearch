import { SearchTools } from "@/components/page/PageSections";
import { notFound } from "next/navigation";
import Link from "next/link";
import { BelowHeaderAd, MonetizedPageShell, SeoSectionAd } from "@/components/layout/AdSlot";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { categories } from "@/content/categories";
import { collections, getCollection } from "@/content/collections";
import type { PuzzleContentRecord } from "@/content/model";
import { getRouteRecord, routeInventory } from "@/content/registry";
import { editorialAdTemplate } from "@/lib/monetization/editorial-template";
import { pageMetadata } from "@/lib/seo/metadata";
import { breadcrumbJsonLd, itemListJsonLd } from "@/lib/seo/structured-data";
import { RelatedActivityTools } from "@/components/page/RelatedActivityTools";
import { PrintableDownloads } from "@/components/page/PrintableDownloads";
import { curatedPrintablesFor, isPrintableCollection } from "@/lib/printables/curated-printables";
import { CollectionFinder } from "@/components/page/CollectionFinder";
import { collectionFinderSlugs } from "@/lib/content/collection-finder";
import finderStyles from "@/components/page/CollectionFinder.module.css";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return collections.map((collection) => ({ slug: collection.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const collection = getCollection(slug);
  if (!collection) return {};
  const record = getRouteRecord(`/collections/${collection.slug}`);
  return pageMetadata(
    record?.metadata.title ?? collection.title,
    record?.metadata.description ?? collection.description,
    `/collections/${collection.slug}`,
    { indexable: record?.indexable ?? false }
  );
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const collection = getCollection(slug);
  if (!collection) notFound();
  const path = `/collections/${collection.slug}`;
  const record = getRouteRecord(path);
  const adTemplate = editorialAdTemplate(record, "collection");
  const puzzles = (record?.contentType === "collection" ? record.childContentIds ?? [] : [])
    .map((id) => routeInventory.find((item) => item.id === id))
    .filter((item): item is PuzzleContentRecord => item?.contentType === "puzzle" && item.indexable);
  const relatedCollections = (collection.relatedCollections ?? [])
    .map((relatedSlug) => collections.find((item) => item.slug === relatedSlug))
    .filter((item) => item?.publicationStatus === "published");
  const relatedCategories = (collection.categorySlugs ?? [])
    .map((categorySlug) => categories.find((item) => item.slug === categorySlug))
    .filter((item) => item?.publicationStatus === "published");
  const breadcrumbs = [{ label: "Categories", href: "/categories" }, { label: collection.title }];
  const findingEnabled = collectionFinderSlugs.some((candidate) => candidate === slug);
  const printables = new Map(
    (isPrintableCollection(slug) ? curatedPrintablesFor(puzzles.map((puzzle) => puzzle.id)) : []).map((printable) => [printable.id, printable])
  );
  const cardsId = `collection-${slug}-cards`;
  const headingId = `collection-${slug}-puzzles`;

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(breadcrumbs, path)} />
      <JsonLd data={itemListJsonLd(collection.title, path, puzzles.map((puzzle) => ({ name: puzzle.title, path: puzzle.canonicalPath })))} />
      <MonetizedPageShell template={adTemplate}>
        <main>
          <Breadcrumbs items={breadcrumbs} />
        <section className="hub-hero site-shell">
          <div>
            <span className="eyebrow">Reviewed collection · {puzzles.length} puzzles</span>
            <h1>{collection.title}</h1>
            <p className="value-prop">{collection.angle}</p>
            <p>{collection.description}</p>
          </div>
          <aside className="intent-panel">
            <strong>Choose and use</strong>
            <p>{slug === "hard-printable-word-searches"
              ? "Choose a topic below, then select Print this puzzle or Download PDF on its puzzle page. Select Answer key page to include the matching solution."
              : "Open one puzzle page to play online, print, download a PDF, reveal answers, share, or make a QR link."}</p>
            {findingEnabled ? <div className="control-row">
              <a className="primary-button" href={`#${headingId}`}>Browse {puzzles.length} puzzles</a>
              <Link className="secondary-button" href="/word-search-generator">Create a custom puzzle</Link>
            </div> : <Link className="primary-button" href="/word-search-generator">Create a custom puzzle</Link>}
          </aside>
        </section>

        <BelowHeaderAd template={adTemplate} />

        <section className="content-section site-shell">
          <div className="section-heading">
            <h2 id={findingEnabled ? headingId : undefined} tabIndex={findingEnabled ? -1 : undefined} className={findingEnabled ? finderStyles.jumpTarget : undefined}>Included word searches</h2>
            {puzzles.length > 0 && <p>Check the difficulty on each card to find a puzzle that suits you.</p>}
          </div>
          {findingEnabled && <CollectionFinder cardsId={cardsId} items={puzzles.map((puzzle) => ({ id: puzzle.id, title: puzzle.title, subject: categories.find(({ slug }) => slug === puzzle.taxonomy.primaryCategory)?.title ?? puzzle.taxonomy.primaryCategory, difficulty: puzzle.puzzle.difficulty }))} />}
          <div id={findingEnabled ? cardsId : undefined} className={`link-grid${findingEnabled ? ` ${finderStyles.cards}` : ""}`}>
            {puzzles.map((puzzle) => {
              const printable = printables.get(puzzle.id);
              const card = (
                <Link href={puzzle.canonicalPath}>
                  <strong>{puzzle.title}</strong>
                  <span>{puzzle.description}</span>
                  <small>{puzzle.puzzle.difficulty} · Online · Print · PDF · Answers</small>
                </Link>
              );
              // Cards in a printable collection wrap, because a download anchor cannot sit
              // inside the card anchor. The wrapper carries data-collection-id so the
              // finder keeps working on exactly one element per puzzle.
              return printable ? (
                <div key={puzzle.id} className="card-with-download" data-collection-id={findingEnabled ? puzzle.id : undefined}>
                  {card}
                  <PrintableDownloads title={puzzle.title} files={printable.files} />
                </div>
              ) : (
                <Link key={puzzle.id} href={puzzle.canonicalPath} data-collection-id={findingEnabled ? puzzle.id : undefined}>
                  <strong>{puzzle.title}</strong>
                  <span>{puzzle.description}</span>
                  <small>{puzzle.puzzle.difficulty} · Online · Print · PDF · Answers</small>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="content-section site-shell two-col">
          <div>
            <h2>How to choose</h2>
            <p>{collection.selectionGuidance}</p>
          </div>
          <SeoSectionAd template={adTemplate} />
        </section>

        <section className="content-section site-shell">
          <div className="section-heading"><h2>Related collections and categories</h2></div>
          <div className="topic-list">
            {relatedCollections.map((item) => <Link key={item!.slug} href={`/collections/${item!.slug}`}>{item!.title}</Link>)}
            {relatedCategories.map((item) => <Link key={item!.slug} href={`/categories/${item!.slug}`}>{item!.title}</Link>)}
            <Link href="/word-search-generator">Word Search Generator</Link>
          </div>
        </section>

        <SearchTools />
        <RelatedActivityTools path={path} />
        </main>
      </MonetizedPageShell>
    </>
  );
}
