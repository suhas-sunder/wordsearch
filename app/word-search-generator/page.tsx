import { IndexablePage } from "@/components/page/IndexablePage";
import { getSitePage } from "@/content/routes";
import { pageMetadata } from "@/lib/seo/metadata";

const generatorPage = getSitePage("word-search-generator")!;

export const metadata = pageMetadata(
  "Free Word Search Generator | Make and Print Puzzles",
  "Create a custom word search with deterministic preview, print, PDF, answer key, online play, sharing, and QR output.",
  "/word-search-generator"
);

export default function WordSearchGeneratorPage() {
  return (
    <IndexablePage
      title={generatorPage.title}
      h1={generatorPage.h1}
      description="Enter words to make a traditional A–Z letter grid. Play online, print the puzzle or download a PDF with an optional answer key."
      intro="Choose word directions and preview the grid before playing, printing or downloading."
      path="/word-search-generator"
      words={generatorPage.presetWords}
      difficulty={generatorPage.difficulty}
      alphabetPack={generatorPage.alphabetPack}
      modules={["specialty", "faq"]}
      faq={generatorPage.faq}
      adTemplate="generator"
      persistBuilderState
      breadcrumbs={[{ label: "Word Search Generator" }]}
    />
  );
}
