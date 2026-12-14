import { DocumentLink } from "@/components/layout/DocumentLink";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { BelowHeaderAd, MonetizedPageShell, type AdTemplate } from "@/components/layout/AdSlot";
import { JsonLd } from "@/components/seo/JsonLd";
import { DeferredWordSearchBuilder } from "@/components/builder/DeferredWordSearchBuilder";
import { EditorialModules, QuickLinks, SearchTools } from "@/components/page/PageSections";
import type { PuzzleRequest } from "@/lib/puzzle/types";
import { defaultPuzzleRequest } from "@/lib/puzzle/generate";
import { breadcrumbJsonLd } from "@/lib/seo/structured-data";
import { RelatedActivityTools } from "@/components/page/RelatedActivityTools";
import styles from "./IndexablePage.module.css";

interface IndexablePageProps {
  title: string;
  h1: string;
  description: string;
  intro: string;
  path: string;
  words: string[];
  difficulty?: PuzzleRequest["difficulty"];
  alphabetPack?: PuzzleRequest["alphabetPack"];
  modules?: string[];
  faq?: Array<{ question: string; answer: string }>;
  breadcrumbs?: Array<{ label: string; href?: string }>;
  children?: React.ReactNode;
  hiddenMessage?: string;
  requestOverride?: Partial<PuzzleRequest> | null;
  persistBuilderState?: boolean;
  hideBuilder?: boolean;
  lockPuzzleFormat?: boolean;
  adTemplate?: AdTemplate;
  toolStatus?: { label: string; description: string; example?: string };
}

export function IndexablePage({
  h1,
  description,
  intro,
  path,
  words,
  difficulty = "medium",
  alphabetPack = "latin",
  modules = [],
  faq,
  breadcrumbs = [],
  children,
  hiddenMessage,
  requestOverride,
  persistBuilderState = false,
  hideBuilder = false,
  lockPuzzleFormat = false,
  toolStatus,
  adTemplate = "major-hub"
}: IndexablePageProps) {
  const request: Partial<PuzzleRequest> = {
    title: h1.replace(/\s+\|.*$/, ""),
    wordsText: words.join("\n"),
    difficulty,
    alphabetPack,
    seed: `ilws-${path.replace(/[^a-z0-9]+/gi, "-")}`,
    autoSize: true,
    allowOverlap: true,
    hiddenMessage,
    nameDateLine: true,
    wordBankOrder: "alphabetical",
    // The legacy default is the sentinel printableInstructions() compares against to decide
    // whether to derive accurate direction text. Reference it rather than restating it: a
    // one-character drift would silently turn derivation off on every indexable puzzle page.
    instructions: defaultPuzzleRequest.instructions,
    ...requestOverride
  };

  const breadcrumbItems = breadcrumbs.length ? breadcrumbs : [{ label: h1 }];

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(breadcrumbItems, path)} />
      <MonetizedPageShell template={adTemplate}>
        <main>
          <Breadcrumbs items={breadcrumbItems} />
          <section className="hero site-shell">
            <div className="hero-copy">
              <h1>{h1}</h1>
              <p className="value-prop">{description}</p>
              {toolStatus && (
                <div className={styles.toolStatus} role="note" aria-label="Format readiness">
                  <strong>{toolStatus.label}</strong>
                  {toolStatus.description && <p>{toolStatus.description}</p>}
                  {toolStatus.example && <p>Example <code>{toolStatus.example}</code></p>}
                </div>
              )}
            </div>
          </section>
          {!hideBuilder && <section className="site-shell above-fold-builder">
            <DeferredWordSearchBuilder initialRequest={request} persistState={persistBuilderState} lockPuzzleFormat={lockPuzzleFormat} prioritizePreview={adTemplate === "curated-puzzle"} />
          </section>}
          <BelowHeaderAd template={adTemplate} />
          {!hideBuilder && <section className="content-section site-shell intro-section">
            {intro && <p>{intro}</p>}
            <QuickLinks />
          </section>}
          {children}
          <EditorialModules modules={modules} faq={faq} adTemplate={adTemplate} />
          <RelatedActivityTools path={path} />
          <section className="content-section site-shell standards-link">
            <p>Learn about <DocumentLink href="/how-word-searches-are-made">how our puzzles are made</DocumentLink> and the site&apos;s <DocumentLink href="/editorial-policy">editorial and puzzle standards</DocumentLink>.</p>
          </section>
          <SearchTools />
        </main>
      </MonetizedPageShell>
    </>
  );
}
