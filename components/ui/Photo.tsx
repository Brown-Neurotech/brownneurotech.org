import Image from "next/image";
import { PHOTOS, type PhotoId } from "@/lib/photos";

type PhotoProps = {
  id: PhotoId;
  /** Tailwind aspect-ratio class for the frame; the image is cropped to cover it. */
  aspect?: string;
  /** `sizes` hint for responsive loading. */
  sizes?: string;
  /** Label printed before the caption, e.g. "Fig. 03.1". */
  label?: string;
  /** Load immediately. Set for photos visible without scrolling. */
  eager?: boolean;
  className?: string;
};

const LINK = "underline decoration-rule underline-offset-2 hover:text-cobalt hover:decoration-cobalt";

/** Framed photograph with its caption and the attribution its licence requires. */
export default function Photo({
  id,
  aspect = "aspect-[4/3]",
  sizes = "(min-width: 1024px) 50vw, 100vw",
  label,
  eager = false,
  className = "",
}: PhotoProps) {
  const photo = PHOTOS[id];

  return (
    <figure className={className}>
      <div className={`relative overflow-hidden border border-rule bg-mist ${aspect}`}>
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes={sizes}
          loading={eager ? "eager" : "lazy"}
          className="object-cover"
        />
      </div>
      <figcaption className="mt-3 flex flex-wrap justify-between gap-x-6 gap-y-1">
        <span className="text-sm text-ink-soft">
          {label && (
            <span className="mr-2 font-mono text-[11px] uppercase tracking-[0.14em] text-cobalt">
              {label}
            </span>
          )}
          {photo.caption}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-faint">
          Photo:{" "}
          <a href={photo.sourceUrl} target="_blank" rel="noreferrer" className={LINK}>
            {photo.author}
          </a>
          ,{" "}
          <a href={photo.licenseUrl} target="_blank" rel="noreferrer license" className={LINK}>
            {photo.license}
          </a>
        </span>
      </figcaption>
    </figure>
  );
}
