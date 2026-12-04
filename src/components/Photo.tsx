import type { Photo as P } from "@/config/photos";

// A photo with its (small, optional) credit line underneath.
export default function Photo({ photo, className = "", imgClassName = "", eager = false, credit = true, sizes = 1600 }: { photo: P; className?: string; imgClassName?: string; eager?: boolean; credit?: boolean; sizes?: number }) {
  return (
    <figure className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.src} alt={photo.alt} width={sizes} height={Math.round(sizes * 0.75)} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} className={`w-full object-cover ${imgClassName}`} />
      {credit && photo.credit && (
        <figcaption className="mt-2 text-[11px] tracking-wide text-muted/80">
          Photo: <a className="underline decoration-muted/30 underline-offset-2" href={photo.credit.href} rel="noopener" target="_blank">{photo.credit.name}</a> / Unsplash
        </figcaption>
      )}
    </figure>
  );
}
