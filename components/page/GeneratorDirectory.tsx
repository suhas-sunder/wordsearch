import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { DocumentLink } from "@/components/layout/DocumentLink";
import { MonetizedPageShell } from "@/components/layout/AdSlot";
import { SiteIcon } from "@/components/layout/SiteIcon";
import { JsonLd } from "@/components/seo/JsonLd";
import { generatorDirectoryPath, specialtyProfile, specialtyRoutes } from "@/content/specialty";
import { breadcrumbJsonLd } from "@/lib/seo/structured-data";

const breadcrumbs = [{ label: "Word search generators" }];
const groups = [
  { title: "Specialty generators", readiness: ["available", "limited"] },
  { title: "Experimental formats", readiness: ["experimental"] }
];

export function GeneratorDirectory() {
  return <>
    <JsonLd data={breadcrumbJsonLd(breadcrumbs, generatorDirectoryPath)} />
    <MonetizedPageShell template="draft">
      <main>
        <Breadcrumbs items={breadcrumbs} />
        <section className="hero site-shell">
          <div className="hero-copy">
            <h1>Word search generators</h1>
            <p className="value-prop">Create a traditional letter puzzle or choose a specialty format.</p>
          </div>
        </section>
        <section className="content-section site-shell generator-promo">
          <div>
            <h2>Standard A–Z word search</h2>
            <p>Enter your own words to make a letter grid you can play, print or download.</p>
          </div>
          <Link className="primary-button" href="/word-search-generator"><SiteIcon href="/word-search-generator" />Open the standard generator</Link>
        </section>
        {groups.map((group) => (
          <section className="content-section site-shell" key={group.title}>
            <div className="section-heading">
              <h2>{group.title}</h2>
              {group.readiness.includes("experimental") && <p>These formats have input or output limits. Check the format notes before use.</p>}
            </div>
            <div className="link-grid compact">
              {specialtyRoutes.filter((route) => group.readiness.includes(specialtyProfile(route).readiness)).map((route) => {
                const profile = specialtyProfile(route);
                const href = `/specialty/${route.slug}`;
                return <DocumentLink className="catalog-card" key={href} href={href}>
                  <SiteIcon href={href} />
                  <span className="catalog-card-copy"><strong>{profile.title}</strong><span>{profile.input}</span>
                    {profile.example && <small><code>{profile.example}</code></small>}
                  </span>
                </DocumentLink>;
              })}
            </div>
          </section>
        ))}
        <section className="content-section site-shell soft-section">
          <div className="section-heading"><h2>Formats unavailable for new puzzles</h2></div>
          <div className="topic-list">
            {specialtyRoutes.filter((route) => specialtyProfile(route).readiness === "unavailable").map((route) => {
              const href = `/specialty/${route.slug}`;
              return <DocumentLink href={href} key={href}><SiteIcon href={href} />{specialtyProfile(route).title}</DocumentLink>;
            })}
          </div>
        </section>
      </main>
    </MonetizedPageShell>
  </>;
}
