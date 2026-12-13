import Image from "next/image";
import Link from "next/link";

type PokemonCardProps = {
  id: number;
  name: string;
  imageUrl: string | null;
};

export default function PokemonCard({ id, name, imageUrl }: PokemonCardProps) {
  return (
    <Link
      href={`/pokemon/${encodeURIComponent(name)}`}
      className="block cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#344a29]"
      prefetch={false}
    >
      <article className="h-full overflow-hidden rounded-2xl border-2 border-[#292345] bg-white text-[#221b39] shadow-[4px_4px_0_#292345] motion-safe:transition-[transform,box-shadow] motion-safe:duration-200 motion-safe:hover:-translate-y-1 motion-safe:hover:shadow-[4px_8px_0_#292345]">
        <div className="bg-[#fff0b5] px-5 py-4 font-mono text-sm font-bold">
          #{id}
        </div>
        {imageUrl && (
          <Image
            src={imageUrl}
            alt=""
            width={96}
            height={96}
            className="mx-auto my-2 [image-rendering:pixelated]"
            unoptimized
          />
        )}
        <div className="border-[#292345] px-5 py-5">
          <h3 className="text-2xl font-bold capitalize">{name}</h3>
        </div>
      </article>
    </Link>
  );
}
