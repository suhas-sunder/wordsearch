import { DocumentLink } from "@/components/layout/DocumentLink";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { SiteIcon } from "@/components/layout/SiteIcon";
import { categories } from "@/content/categories";
import { authors } from "@/content/model";
import { BrandIdentity } from "@/components/layout/BrandIdentity";
import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  const maintainer = authors.find((author) => author.id === "suhas-sunder");
  return (
    <footer className="site-footer">
      <div className="site-shell footer-grid">
        <div>
          <p className="footer-brand brand"><BrandIdentity /><span className="sr-only">I Love Word Search</span></p>
          <p>Find, print, play, and create clean word search puzzles for home, classrooms, and casual solving.</p>
          {maintainer && <p className={styles.maintainer}>Built and maintained by <DocumentLink href={maintainer.profilePath}>{maintainer.name}</DocumentLink>, a software engineer.</p>}
        </div>
        <div>
          <h2>Find puzzles</h2>
          <Link className="footer-nav-link" href="/free-printable-word-searches"><SiteIcon href="/free-printable-word-searches" size={16} />Printable puzzles</Link>
          <Link className="footer-nav-link" href="/online-word-search"><SiteIcon href="/online-word-search" size={16} />Play online</Link>
          <Link className="footer-nav-link" href="/word-searches-for-kids"><SiteIcon href="/word-searches-for-kids" size={16} />Kids</Link>
          <Link className="footer-nav-link" href="/word-searches-for-adults"><SiteIcon href="/word-searches-for-adults" size={16} />Adults</Link>
          <Link className="footer-nav-link" href="/word-searches-for-teachers"><SiteIcon href="/word-searches-for-teachers" size={16} />Teachers</Link>
        </div>
        <div>
          <h2>Tools</h2>
          <Link className="footer-nav-link footer-tool-link" href="/word-search-generator"><SiteIcon href="/word-search-generator" size={16} />Generator</Link>
          <Link className="footer-nav-link footer-tool-link" href="/word-search-pdf"><SiteIcon href="/word-search-pdf" size={16} />PDF puzzles</Link>
          <Link className="footer-nav-link footer-tool-link" href="/large-print-word-searches"><SiteIcon href="/large-print-word-searches" size={16} />Large print</Link>
          <Link className="footer-nav-link footer-tool-link" href="/word-search-worksheets"><SiteIcon href="/word-search-worksheets" size={16} />Worksheets</Link>
          <Link className="footer-nav-link footer-tool-link" href="/guides"><SiteIcon href="/guides" size={16} />Guides</Link>
        </div>
        <div>
          <h2>Browse</h2>
          <Link className="footer-nav-link" href="/topics"><SiteIcon href="/topics" size={16} />All topics</Link>
          <Link className="footer-nav-link" href="/categories"><SiteIcon href="/categories" size={16} />All categories</Link>
          {categories.slice(0, 4).map((category) => (
            <Link className="footer-nav-link" key={category.slug} href={`/categories/${category.slug}`}><SiteIcon href={`/categories/${category.slug}`} size={16} />{category.title.replace(" Word Searches", "")}</Link>
          ))}
        </div>
        <div>
          <h2>Site</h2>
          <DocumentLink className="footer-nav-link" href="/about"><SiteIcon href="/about" size={16} />About</DocumentLink>
          <DocumentLink className="footer-nav-link" href="/how-word-searches-are-made"><SiteIcon href="/how-word-searches-are-made" size={16} />How puzzles are made</DocumentLink>
          <DocumentLink className="footer-nav-link" href="/editorial-policy"><SiteIcon href="/editorial-policy" size={16} />Editorial policy</DocumentLink>
          <DocumentLink className="footer-nav-link" href="/contact"><SiteIcon href="/contact" size={16} />Contact</DocumentLink>
          <DocumentLink className="footer-nav-link" href="/faq"><SiteIcon href="/faq" size={16} />FAQ</DocumentLink>
          <DocumentLink className="footer-nav-link" href="/accessibility"><SiteIcon href="/accessibility" size={16} />Accessibility</DocumentLink>
        </div>
      </div>
      {maintainer && <nav className={`site-shell ${styles.profiles}`} aria-label="Creator profiles">
        <span><strong>Connect with the creator</strong><span>{maintainer.name}&apos;s portfolio and professional profile</span></span>
        <div>
          {maintainer.sameAs.includes("https://www.suhassunder.com/") && <a href="https://www.suhassunder.com/" rel="external noreferrer">Portfolio<ExternalLink size={15} aria-hidden="true" /></a>}
          {maintainer.sameAs.includes("https://www.linkedin.com/in/s-sunder/") && <a href="https://www.linkedin.com/in/s-sunder/" rel="external noreferrer">LinkedIn<ExternalLink size={15} aria-hidden="true" /></a>}
        </div>
      </nav>}
      <nav className="site-shell footer-legal" aria-label="Legal information">
        <span className={styles.copyright}>© {new Date().getUTCFullYear()} I Love Word Search</span>
        <DocumentLink className="footer-nav-link" href="/privacy"><SiteIcon href="/privacy" size={16} />Privacy</DocumentLink>
        <DocumentLink className="footer-nav-link" href="/terms"><SiteIcon href="/terms" size={16} />Terms</DocumentLink>
        <DocumentLink className="footer-nav-link" href="/copyright"><SiteIcon href="/copyright" size={16} />Copyright</DocumentLink>
      </nav>
    </footer>
  );
}
