"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { DocumentLink } from "@/components/layout/DocumentLink";
import { BrandIdentity } from "@/components/layout/BrandIdentity";
import { SiteIcon } from "@/components/layout/SiteIcon";
import { PuzzleSearch } from "@/components/search/PuzzleSearch";
import { helpNavigation, primaryNavigation, secondaryNavigation } from "@/content/navigation";
import { generatorDirectoryPath } from "@/content/specialty";
import styles from "./SiteHeader.module.css";
import { ThemeToggle } from "./ThemeToggle";
import { useNavigationPlacement } from "./useNavigationPlacement";

function isCurrent(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({ href, label, pathname, documentNavigation = false }: { href: string; label: string; pathname: string; documentNavigation?: boolean }) {
  const inGeneratorSection = href === generatorDirectoryPath && (pathname === "/word-search-generator" || pathname.startsWith("/specialty/"));
  const current = isCurrent(pathname, href) ? "page" : inGeneratorSection ? "location" : undefined;
  // Trust and search destinations must not inherit provider-owned Auto Ads.
  const Nav = documentNavigation || href === generatorDirectoryPath ? DocumentLink : Link;
  return (
    <Nav href={href} aria-current={current} className={current ? "active" : undefined}>
      <SiteIcon href={href} />{label}
    </Nav>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [managed, setManaged] = useState(false);
  const menu = useRef<HTMLDetailsElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const scrimCutout = useRef<SVGPathElement>(null);
  const maskId = useId();

  useNavigationPlacement(open, header, content, panel, scrimCutout);

  useEffect(() => setManaged(true), []);
  useEffect(() => {
    menu.current?.removeAttribute("open");
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    // Wait for the native disclosure to render before moving focus.
    function focusSearch() {
      if (!menu.current?.open || (document.activeElement !== trigger.current && document.activeElement !== document.body)) return;
      const box = panel.current;
      const input = box?.querySelector<HTMLInputElement>('input[role="combobox"]');
      if (!box || !input) return;
      input.focus({ preventScroll: true });
      const clipped = input.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom;
      if (clipped > 0) box.scrollTop += clipped + 2;
    }
    const focusFrame = requestAnimationFrame(focusSearch);
    function keepFocusOnPointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) event.preventDefault();
    }
    function dismissFromClick(event: MouseEvent) {
      if (!(event.target instanceof Node) || menu.current?.contains(event.target)) return;
      const clickedBackground = !header.current?.contains(event.target);
      if (clickedBackground) {
        event.preventDefault();
        event.stopPropagation();
      }
      closeMenu(clickedBackground);
    }
    document.addEventListener("pointerdown", keepFocusOnPointerDown, true);
    document.addEventListener("click", dismissFromClick, true);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.removeEventListener("pointerdown", keepFocusOnPointerDown, true);
      document.removeEventListener("click", dismissFromClick, true);
    };
  }, [open]);

  function closeMenu(restore = false) {
    if (!menu.current?.open) return;
    menu.current.open = false;
    setOpen(false);
    if (restore) trigger.current?.focus({ preventScroll: true });
  }

  return (
    <header className={`site-header ${styles.header}`} ref={header}
      onKeyDown={(event) => {
        if (event.key === "Escape" && menu.current?.open) {
          event.preventDefault();
          closeMenu(true);
        }
      }}
      onBlur={(event) => {
        if (event.relatedTarget instanceof Node && !header.current?.contains(event.relatedTarget)) closeMenu();
      }}>
      <div className={`site-shell ${styles.content}`} ref={content}>
        <div className={`header-inner ${styles.row}`}>
          <Link className="brand" href="/" aria-label="I Love Word Search home" onClick={() => closeMenu()}>
            <BrandIdentity />
          </Link>
          <nav className={`desktop-nav ${styles.primary}`} aria-label="Primary navigation">
            {primaryNavigation.slice(0, 5).map((item) => <NavLink key={item.href} {...item} pathname={pathname} />)}
          </nav>
          <div className={styles.actions}>
            <ThemeToggle />
            <details className={styles.menu} ref={menu} data-managed={managed || undefined} onToggle={(event) => setOpen(event.currentTarget.open)}>
              <summary className={styles.trigger} data-site-menu-trigger aria-controls="site-menu-panel" aria-label="Search word searches" ref={trigger}>
                <Search size={18} aria-hidden="true" />
                <span className={styles.searchLabel}>Search</span>
              </summary>
              <svg className={styles.scrim} data-site-menu-scrim aria-hidden="true" focusable="false">
                <defs>
                  <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
                    <rect width="100%" height="100%" fill="white" />
                    <path ref={scrimCutout} fill="black" />
                  </mask>
                </defs>
                <rect width="100%" height="100%" fill="currentColor" mask={`url(#${maskId})`} />
              </svg>
              <div id="site-menu-panel" className={styles.panel} ref={panel}
                onSubmitCapture={(event) => {
                  if ((event.target as HTMLFormElement).querySelector<HTMLInputElement>('input[type="search"]')?.value.trim()) closeMenu(true);
                }}
                onClick={(event) => {
                  if ((event.target as Element).closest("a")) closeMenu(true);
                }}>
                <PuzzleSearch compact label="Find a word search" placeholder="Try animals or space" onSelect={() => closeMenu(true)} />
                <nav className={styles.groups} aria-label="All site navigation">
                  <div><strong>Find a puzzle</strong>{primaryNavigation.map((item) => <NavLink key={item.href} {...item} pathname={pathname} />)}</div>
                  <div><strong>Formats and audiences</strong>{secondaryNavigation.map((item) => <NavLink key={item.href} {...item} pathname={pathname} />)}<NavLink href="/topics" label="All topics" pathname={pathname} /></div>
                  <div><strong>About and help</strong>{helpNavigation.map((item) => <NavLink key={item.href} {...item} pathname={pathname} documentNavigation />)}</div>
                </nav>
              </div>
            </details>
          </div>
        </div>
      </div>
    </header>
  );
}
