import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import styles from "./detail.module.css";

const backendUrl = process.env.BACKEND_URL ?? "http://127.0.0.1:5001";

type PokemonDetail = {
  id: number;
  name: string;
  imageUrl: string | null;
  height: number;
  weight: number;
  types: string[];
  stats: { name: string; value: number }[];
};

type DetailPageProps = {
  params: Promise<{ name: string }>;
};

const statLabels: Record<string, string> = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Sp. Attack",
  "special-defense": "Sp. Defense",
  speed: "Speed",
};

const maxBaseStat = 255;

async function PokemonDetails({ params }: DetailPageProps) {
  const { name } = await params;
  const response = await fetch(
    `${backendUrl}/pokemon/${encodeURIComponent(name)}`,
  );

  if (!response.ok) {
    return <p className={styles.status}>Failed to load pokemon details...</p>;
  }

  const pokemon: PokemonDetail = await response.json();

  return (
    <article className={styles.console}>
      <header className={styles.consoleHeader}>
        <h1>{pokemon.name}</h1>
        <span className={styles.number}>
          #{String(pokemon.id).padStart(3, "0")}
        </span>
      </header>
      <div className={styles.consoleBody}>
        <div className={styles.profile}>
          <div className={styles.screen}>
            {pokemon.imageUrl ? (
              <Image
                src={pokemon.imageUrl}
                alt={pokemon.name}
                width={192}
                height={192}
                className={styles.sprite}
                unoptimized
              />
            ) : (
              <p className={styles.noImage}>No Pokémon picture</p>
            )}
          </div>

          <div className={styles.types} aria-label="Pokémon types">
            {pokemon.types.map((type) => (
              <span key={type} data-type={type} className={styles.typeBadge}>
                {type}
              </span>
            ))}
          </div>

          <dl className={styles.measurements}>
            <div>
              <dt>Height</dt>
              <dd>{pokemon.height / 10} <small>m</small></dd>
            </div>
            <div>
              <dt>Weight</dt>
              <dd>{pokemon.weight / 10} <small>kg</small></dd>
            </div>
          </dl>
        </div>

        <section className={styles.statPanel} aria-labelledby="base-stats">
          <h2 id="base-stats">Base stats</h2>
          <dl className={styles.stats}>
            {pokemon.stats.map(({ name, value }) => (
              <div key={name} className={styles.statRow}>
                <dt>{statLabels[name] ?? name}</dt>
                <dd>
                  <span>{value}</span>
                  <meter
                    aria-hidden="true"
                    min={0}
                    max={maxBaseStat}
                    value={value}
                    className={styles.statMeter}
                  />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </article>
  );
}

export default function PokemonDetailPage({ params }: DetailPageProps) {
  return (
    <main className={styles.page}>
      <div className={styles.frame}>
        <Link href="/" className={styles.back}>
          <span aria-hidden="true">←</span> Go back
        </Link>

        <Suspense
          fallback={<p className={styles.status}>Loading details...</p>}
        >
          <PokemonDetails params={params} />
        </Suspense>
      </div>
    </main>
  );
}
