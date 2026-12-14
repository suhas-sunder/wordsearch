"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { DocumentLink } from "@/components/layout/DocumentLink";
import { BrandIdentity } from "@/components/layout/BrandIdentity";
import { SiteIcon } from "@/components/layout/SiteIcon";
import { PuzzleSearch } from "@/components/search/PuzzleSearch";
import { helpNavigation, primaryNavigation, secondaryNavigation } from "@/content/navigation";
import { generatorDirectoryPath } from "@/content/specialty";
import { boundSearchQuery } from "@/lib/search/query";
import styles from "./SiteHeader.module.css";
import { ThemeToggle } from "./ThemeToggle";
import { canOpenSearchOverlay, useNavigationPlacement } from "./useNavigationPlacement";

function openSearchPage(query = "") {
  const value = boundSearchQuery(query).trim();
  // A full document navigation discards any provider-owned ads from this page.
  window.location.assign(value ? `/search?q=${encodeURIComponent(value)}` : "/search");
}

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
  const trigger = useRef<HTMLElement>(null);
  const scrim = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback((restore = false) => {
    if (!menu.current?.open) return;
    menu.current.open = false;
    setOpen(false);
    if (restore) trigger.current?.focus({ preventScroll: true });
  }, []);

  const fallBackToSearch = useCallback(() => {
    const query = panel.current?.querySelector<HTMLInputElement>('input[type="search"]')?.value;
    closeMenu();
    openSearchPage(query);
  }, [closeMenu]);

  useNavigationPlacement(open, header, menu, fallBackToSearch);

  useEffect(() => setManaged(true), []);
  useEffect(() => {
    menu.current?.removeAttribute("open");
  }, [pathname]);

  useLayoutEffect(() => {
    if (!open || !menu.current?.hasAttribute("data-overlay-ready")) return;
    const box = panel.current;
    const input = box?.querySelector<HTMLInputElement>('input[role="combobox"]');
    let focusFrame = 0;
    let remainingFrames = 12;
    function focusSearch() {
      if (!box || !input || !menu.current?.open
        || (document.activeElement !== trigger.current && document.activeElement !== document.body)) return;
      // A native disclosure may remain hidden to focus during its first render.
      if (getComputedStyle(input).visibility !== "visible") {
        if (--remainingFrames > 0) focusFrame = requestAnimationFrame(focusSearch);
        return;
      }
      input.focus({ preventScroll: true });
      const clipped = input.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom;
      if (clipped > 0) box.scrollTop += clipped + 2;
    }
    focusFrame = requestAnimationFrame(focusSearch);
    const backdrop = scrim.current;
    const keepPageStill = (event: WheelEvent) => event.preventDefault();
    backdrop?.addEventListener("wheel", keepPageStill, { passive: false });
    return () => {
      cancelAnimationFrame(focusFrame);
      backdrop?.removeEventListener("wheel", keepPageStill);
    };
  }, [open]);

  return (
    <header className={`site-header ${styles.header}`} ref={header}
      onClick={(event) => {
        if (event.target instanceof Node && !menu.current?.contains(event.target)) closeMenu();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && menu.current?.open) {
          event.preventDefault();
          closeMenu(true);
        }
      }}
      onBlur={(event) => {
        if (event.relatedTarget instanceof Node && !header.current?.contains(event.relatedTarget)) closeMenu();
      }}>
      <div className={`site-shell ${styles.content}`}>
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
              <summary className={styles.trigger} data-site-menu-trigger aria-controls="site-menu-panel" aria-label="Search word searches" ref={trigger}
                onClick={(event) => {
                  if (!menu.current?.open && header.current && !canOpenSearchOverlay(header.current)) {
                    event.preventDefault();
                    openSearchPage();
                  }
                }}>
                <Search size={18} aria-hidden="true" />
                <span className={styles.searchLabel}>Search</span>
              </summary>
              <div className={styles.scrim} data-site-menu-scrim aria-hidden="true" ref={scrim}
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => closeMenu(true)} />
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
