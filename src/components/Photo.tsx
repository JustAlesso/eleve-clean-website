import type { Photo as P } from "@/config/photos";

// A site photo. Photographer credits are kept in src/config/photos.ts for our
// records; the Unsplash License does not require showing them on the page.
export default function Photo({ photo, className = "", imgClassName = "", eager = false, sizes = 1600 }: { photo: P; className?: string; imgClassName?: string; eager?: boolean; credit?: boolean; sizes?: number }) {
  return (
    <figure className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.src} alt={photo.alt} width={sizes} height={Math.round(sizes * 0.75)} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} className={`w-full object-cover ${imgClassName}`} />
    </figure>
  );
}
