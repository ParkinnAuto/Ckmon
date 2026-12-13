"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import styles from "../page.module.css";

type PokemonSearchBoxProps = {
  initialQuery: string;
  activeType: string;
};

export default function PokemonSearchBox({ initialQuery, activeType }: PokemonSearchBoxProps) {
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  useEffect(() => {
    const term = query.trim();
    if (!open || !term) return;

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      const params = new URLSearchParams({ q: term });
      if (activeType) params.set("type", activeType);

      try {
        const response = await fetch(`/api/pokemon/suggestions?${params}`, {
          signal: controller.signal,
        });
        const names: string[] = response.ok ? await response.json() : [];
        if (!controller.signal.aborted) setSuggestions(names);
      } catch {
        if (!controller.signal.aborted) setSuggestions([]);
      }
    }, 200);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [activeType, open, query]);

  return (
    <div
      className={styles.searchBox}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <form action="/" method="get" className={styles.search}>
        {activeType && <input type="hidden" name="type" value={activeType} />}
        <span className={styles.searchIcon} aria-hidden="true" />
        <input
          type="search"
          name="q"
          autoComplete="off"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setSuggestions([]);
            setQuery(event.target.value);
            setOpen(true);
          }}
          aria-label="Search Pokémon"
          placeholder="search pokemon"
        />
      </form>

      {open && suggestions.length > 0 && (
        <ul aria-label="Pokémon suggestions" className={styles.suggestions}>
          {suggestions.map((name) => (
            <li key={name}>
              <Link href={`/pokemon/${encodeURIComponent(name)}`} prefetch={false}>
                {name.replaceAll("-", " ")}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
