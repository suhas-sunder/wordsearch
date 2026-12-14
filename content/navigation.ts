import { generatorDirectoryPath } from "./specialty";

export const primaryNavigation = [
  { href: "/", label: "Home" },
  { href: "/free-printable-word-searches", label: "Printable" },
  { href: "/online-word-search", label: "Play Online" },
  { href: generatorDirectoryPath, label: "Generators" },
  { href: "/categories", label: "Categories" },
  { href: "/large-print-word-searches", label: "Large Print" },
  { href: "/word-searches-for-teachers", label: "Teachers" },
  { href: "/guides", label: "Guides" }
] as const;

export const secondaryNavigation = [
  { href: "/word-searches-for-kids", label: "Kids" },
  { href: "/word-searches-for-adults", label: "Adults" },
  { href: "/word-search-worksheets", label: "Worksheets" },
  { href: "/word-search-pdf", label: "PDF puzzles" }
] as const;

export const helpNavigation = [
  { href: "/about", label: "About" },
  { href: "/how-word-searches-are-made", label: "How puzzles are made" },
  { href: "/contact", label: "Contact" },
  { href: "/editorial-policy", label: "Editorial policy" },
  { href: "/accessibility", label: "Accessibility" },
  { href: "/search", label: "Open the full search page" }
] as const;
