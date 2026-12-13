import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import PokemonCard from "./components/PokemonCard";
import styles from "./page.module.css";

const backendUrl = process.env.BACKEND_URL ?? "http://127.0.0.1:5001";

const pageSize = 20;
const pageButton =
  "rounded border-2 border-[#344a29] bg-[#f4f5ce] px-4 py-2 font-bold text-[#202e19] disabled:opacity-60";

type SearchProps = Pick<PageProps<"/">, "searchParams">;

const pokemonTypes = [
  "Normal", "Fire", "Water", "Electric", "Grass", "Ice", "Fighting", "Poison",
  "Ground", "Flying", "Psychic", "Bug", "Rock", "Ghost", "Dragon", "Dark", "Steel", "Fairy",
];

function searchQuery(value: string | string[] | undefined) {
  return typeof value === "string" ? value.trim() : "";
}

function selectedType(value: string | string[] | undefined) {
  const type = searchQuery(value).toLowerCase();
  return type === "all" ? "" : type;
}

function catalogHref(query: string, type: string, page = 1) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (type) params.set("type", type);
  if (page > 1) params.set("page", String(page));
  return params.size ? `/?${params}` : "/";
}

async function PokemonSearch({ searchParams }: SearchProps) {
  const { q, type } = await searchParams;
  const query = searchQuery(q);
  const activeType = selectedType(type);

  return (
    <form action="/" method="get" className={styles.search}>
      {activeType && <input type="hidden" name="type" value={activeType} />}
      <span className={styles.searchIcon} aria-hidden="true" />
      <input
        key={query}
        type="search"
        name="q"
        autoComplete="off"
        defaultValue={query}
        aria-label="Search Pokémon"
        placeholder="search pokemon"
      />
    </form>
  );
}

async function PokemonFilters({ searchParams }: SearchProps) {
  const { q, type } = await searchParams;
  const query = searchQuery(q);
  const activeType = selectedType(type);

  return (
    <nav className={styles.filters} aria-label="Filter by type">
      {["All Pokémon", ...pokemonTypes].map((label, index) => {
        const value = index === 0 ? "" : label.toLowerCase();
        return (
          <Link
            key={label}
            href={catalogHref(query, value)}
            prefetch={false}
            aria-current={value === activeType ? "true" : undefined}
            className={styles.typeOption}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

async function loadPokemonImage(name: string) {
  try {
    const response = await fetch(
      `${backendUrl}/pokemon/${encodeURIComponent(name)}`,
      { signal: AbortSignal.timeout(5000) },
    );
    if (!response.ok) return null;

    const detail: { imageUrl?: string | null } = await response.json();
    return detail.imageUrl ?? null;
  } catch {
    return null;
  }
}

async function PokemonCards({
  searchParams,
}: SearchProps) {
  const { page: requestedPage, q, type } = await searchParams;
  const query = searchQuery(q);
  const activeType = selectedType(type);
  const parsedPage =
    typeof requestedPage === "string" ? Number(requestedPage) : 1;
  const page =
    Number.isSafeInteger(parsedPage) &&
    parsedPage > 0 &&
    Number.isSafeInteger((parsedPage - 1) * pageSize)
      ? parsedPage
      : 1;
  const offset = (page - 1) * pageSize;
  const params = new URLSearchParams({
    limit: String(pageSize),
    offset: String(offset),
  });
  if (query) params.set("q", query);
  if (activeType) params.set("type", activeType);
  const response = await fetch(`${backendUrl}/pokemon?${params}`);

  if (!response.ok) {
    return <p>Fail loading the data</p>;
  }

  const data: {
    results: { name: string; url: string }[];
    next?: string | null;
  } = await response.json();

  const cards = await Promise.all(
    data.results.slice(0, pageSize).map(async ({ name, url }) => {
      const id = Number(url.split("/").filter(Boolean).at(-1));
      const imageUrl = await loadPokemonImage(name);
      return <PokemonCard key={name} id={id} name={name} imageUrl={imageUrl} />;
    }),
  );

  return (
    <>
      {cards.length > 0 ? (
        <div className={styles.cards}>{cards}</div>
      ) : (
        <p>No Pokémon found.</p>
      )}
      <nav
        aria-label="Pokémon pages"
        className="mt-8 flex flex-wrap items-center justify-center gap-3"
      >
        {page > 1 && (
          <Link
            className={`${pageButton} cursor-pointer`}
            href={catalogHref(query, activeType, page - 1)}
            prefetch={false}
          >
            Back
          </Link>
        )}
        <span aria-current="page" className="rounded border-2 border-[#344a29] bg-[#344a29] px-4 py-2 font-mono font-bold text-[#f4f5ce]">
          Page {page}
        </span>
        {data.next ? (
          <Link
            className={`${pageButton} cursor-pointer`}
            href={catalogHref(query, activeType, page + 1)}
            prefetch={false}
          >
            Next
          </Link>
        ) : (
          <button className={pageButton} disabled>
            Next
          </button>
        )}
      </nav>
    </>
  );
}

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.sky} aria-hidden="true">
          <span className={styles.sun} />
          <span className={styles.cloud} />
          <span className={styles.birds} />
        </div>
        <div className={styles.heroContent}>
          <div className={styles.brand}>
            <Image
              src="/icon.png"
              alt=""
              width={112}
              height={112}
              className={styles.brandLogo}
              unoptimized
            />
            <h1>CKmon</h1>
          </div>
          <Suspense fallback={<div className={styles.search} aria-hidden="true" />}>
            <PokemonSearch searchParams={searchParams} />
          </Suspense>
        </div>
      </header>

      <div className={styles.content}>
        <Suspense fallback={null}>
          <PokemonFilters searchParams={searchParams} />
        </Suspense>

        <section aria-label="Pokémon cards">
          <Suspense fallback={<p>Loading Pokemon...</p>}>
            <PokemonCards searchParams={searchParams} />
          </Suspense>
        </section>
      </div>
      <div className={styles.valley} aria-hidden="true">
        <span className={styles.ridge} />
        <span className={styles.woodland} />
        <span className={styles.stream} />
        <span className={styles.deer} />
        <span className={styles.birds} />
      </div>
    </main>
  );
}
