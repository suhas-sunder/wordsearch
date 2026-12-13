"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { DocumentLink } from "@/components/layout/DocumentLink";
import { BrandIdentity } from "@/components/layout/BrandIdentity";
import { SiteIcon } from "@/components/layout/SiteIcon";
import { PuzzleSearch } from "@/components/search/PuzzleSearch";
import { helpNavigation, primaryNavigation, secondaryNavigation } from "@/content/navigation";
import styles from "./SiteHeader.module.css";
import { ThemeToggle } from "./ThemeToggle";
import { useNavigationPlacement } from "./useNavigationPlacement";

function isCurrent(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({ href, label, pathname, documentNavigation = false }: { href: string; label: string; pathname: string; documentNavigation?: boolean }) {
  const current = isCurrent(pathname, href);
  // Trust and search destinations must not inherit provider-owned Auto Ads.
  const Nav = documentNavigation ? DocumentLink : Link;
  return (
    <Nav href={href} aria-current={current ? "page" : undefined} className={current ? "active" : undefined}>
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

  useNavigationPlacement(open, header, panel);

  useEffect(() => setManaged(true), []);
  useEffect(() => {
    menu.current?.removeAttribute("open");
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLInputElement>('input[role="combobox"]')?.focus({ preventScroll: true });
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !menu.current?.contains(event.target)) closeMenu(panel.current?.contains(document.activeElement));
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  function closeMenu(restore = false) {
    if (!menu.current?.open) return;
    menu.current.open = false;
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
              <summary className={styles.trigger} data-site-menu-trigger aria-controls="site-menu-panel" aria-label="Search word searches" ref={trigger}>
                <Search size={18} aria-hidden="true" />
                <span className={styles.searchLabel}>Search</span>
              </summary>
              <div id="site-menu-panel" className={styles.panel} ref={panel}
                onSubmitCapture={(event) => {
                  if ((event.target as HTMLFormElement).querySelector<HTMLInputElement>('input[type="search"]')?.value.trim()) closeMenu(true);
                }}
                onClick={(event) => {
                  if ((event.target as Element).closest("a")) closeMenu(true);
                }}>
                <PuzzleSearch compact label="Find a word search" onSelect={() => closeMenu(true)} />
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
