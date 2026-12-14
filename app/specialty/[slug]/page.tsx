import { notFound } from "next/navigation";
import { IndexablePage } from "@/components/page/IndexablePage";
import { DocumentLink } from "@/components/layout/DocumentLink";
import { SiteIcon } from "@/components/layout/SiteIcon";
import { generatorDirectoryPath, getSpecialty, specialtyProfile, specialtyReadinessLabel, specialtyRoutes } from "@/content/specialty";
import { pageMetadata } from "@/lib/seo/metadata";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return specialtyRoutes.map((route) => ({ slug: route.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const route = getSpecialty(slug);
  if (!route) return {};
  return pageMetadata(route.title, route.description, `/specialty/${route.slug}`, { indexable: false });
}

export default async function SpecialtyPage({ params }: Props) {
  const { slug } = await params;
  const route = getSpecialty(slug);
  if (!route) notFound();
  const profile = specialtyProfile(route);
  const unavailable = profile.readiness === "unavailable";
  return (
    <IndexablePage
      title={route.title}
      h1={profile.title}
      description={profile.input}
      intro={profile.example ? `Example: ${profile.example}` : ""}
      toolStatus={{ label: specialtyReadinessLabel(route), description: unavailable ? "" : route.status }}
      path={`/specialty/${route.slug}`}
      words={route.words}
      alphabetPack={route.alphabetPack}
      difficulty="medium"
      requestOverride={{ title: route.title }}
      hiddenMessage={route.slug.includes("hidden-message") ? "GREAT JOB" : undefined}
      adTemplate="draft"
      hideBuilder={unavailable}
      lockPuzzleFormat
      breadcrumbs={[{ label: "Generators", href: generatorDirectoryPath }, { label: profile.title }]}
    >
      <section className="content-section site-shell">
        <DocumentLink className="secondary-button" href={generatorDirectoryPath}><SiteIcon href={generatorDirectoryPath} />Browse word search generators</DocumentLink>
      </section>
    </IndexablePage>
  );
}
