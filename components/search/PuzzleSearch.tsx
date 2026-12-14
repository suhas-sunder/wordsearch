"use client";

import { FormEvent, KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { SiteIcon } from "@/components/layout/SiteIcon";
import { searchStaticCatalog } from "@/lib/search/browser-catalog";
import type { SearchCatalogItem } from "@/lib/search/search";
import { boundSearchQuery, searchQueryMaxLength } from "@/lib/search/query";

interface PuzzleSearchProps {
  initialQuery?: string;
  label?: string;
  placeholder?: string;
  compact?: boolean;
  onSelect?: () => void;
}

type SuggestionResponse =
  | { query: string; status: "ready"; items: SearchCatalogItem[] }
  | { query: string; status: "error" };

function resultMeta(item: SearchCatalogItem) {
  return [item.type, item.category, item.difficulty, item.audience].filter(Boolean).slice(0, 3).join(" · ");
}

export function PuzzleSearch({ initialQuery = "", label = "Search puzzles and categories", placeholder = "Try animals, planets, summer, or spelling", compact = false, onSelect }: PuzzleSearchProps) {
  const router = useRouter();
  const listboxId = useId();
  const wrapper = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState(() => boundSearchQuery(initialQuery));
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [response, setResponse] = useState<SuggestionResponse | null>(null);
  const value = query.trim();
  const currentResponse = response?.query === value ? response : null;
  const suggestions = currentResponse?.status === "ready" ? currentResponse.items : [];
  const showPanel = open && value.length > 0;
  const showOptions = showPanel && suggestions.length > 0;

  useEffect(() => {
    if (!value) return;
    let active = true;
    const timer = window.setTimeout(() => {
      searchStaticCatalog(value, compact ? 6 : 8)
        .then((items) => {
          if (active) setResponse({ query: value, status: "ready", items });
        })
        .catch(() => {
          if (active) setResponse({ query: value, status: "error" });
        });
    }, 120);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [compact, value]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!value) return;
    setOpen(false);
    // Search is ad-free: discard any provider-owned Auto Ads from this document.
    window.location.assign(`/search?q=${encodeURIComponent(value)}`);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (!suggestions.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((current) => (current + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((current) => current > 0 ? current - 1 : suggestions.length - 1);
    } else if (event.key === "Enter" && showOptions && suggestions[activeIndex]) {
      event.preventDefault();
      const selected = suggestions[activeIndex];
      if (selected) {
        setOpen(false);
        onSelect?.();
        router.push(selected.href);
      }
    }
  }

  return (
    <div
      className={`puzzle-search ${compact ? "compact" : ""}`}
      ref={wrapper}
      onBlur={(event) => {
        if (!wrapper.current?.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
          setActiveIndex(-1);
        }
      }}
    >
      <form role="search" action="/search" method="get" onSubmit={submit}>
        <label htmlFor={`${listboxId}-input`}>{label}</label>
        <div className="search-control">
          <Search size={20} aria-hidden="true" />
          <input
            id={`${listboxId}-input`}
            type="search"
            name="q"
            maxLength={searchQueryMaxLength}
            value={query}
            placeholder={placeholder}
            autoComplete="off"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showOptions}
            aria-controls={showOptions ? listboxId : undefined}
            aria-activedescendant={showOptions && suggestions[activeIndex] ? `${listboxId}-${activeIndex}` : undefined}
            onFocus={() => setOpen(true)}
            onChange={(event) => {
              const next = boundSearchQuery(event.target.value);
              if (next.trim() !== value) {
                setResponse(null);
                setActiveIndex(-1);
              }
              setQuery(next);
              setOpen(true);
            }}
            onKeyDown={handleKeyDown}
          />
          <button type="submit" className="primary-button">Search</button>
        </div>
      </form>
      {showPanel && (
        <div className="search-suggestions" id={showOptions ? listboxId : undefined}
          role={showOptions ? "listbox" : undefined} aria-label={showOptions ? "Puzzle search suggestions" : undefined}>
          {!currentResponse ? (
            <div className="search-empty" role="status">Searching reviewed puzzles…</div>
          ) : currentResponse.status === "error" ? (
            <div className="search-empty" role="status">
              <strong>Suggestions are temporarily unavailable.</strong>
              <span>Press Search to open the full results page.</span>
            </div>
          ) : suggestions.length > 0 ? (
            suggestions.map((item, index) => (
              <Link
                id={`${listboxId}-${index}`}
                key={item.id}
                href={item.href}
                role="option"
                aria-selected={index === activeIndex}
                className={index === activeIndex ? "active" : undefined}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => setOpen(false)}
              >
                <span className="search-suggestion-content">
                  <SiteIcon href={item.href} categoryLabel={item.category} />
                  <span className="search-suggestion-copy"><strong>{item.title}</strong><small>{resultMeta(item)}</small></span>
                </span>
                <span aria-hidden="true">→</span>
              </Link>
            ))
          ) : (
            <div className="search-empty">
              <strong role="status">No matching puzzle or category found.</strong>
              <span>Try a broader topic, or <Link href="/word-search-generator">make a custom word search</Link>.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
