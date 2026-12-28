"use client";
import { BrandIcon } from "@kineticui/icons/iconify";
import { brandSlug } from "@/lib/brand-slug";

/** A skill or tool logo: the uploaded image if there is one, otherwise the brand's logo looked up by name, otherwise the first letter. */
export function BrandMark({ name, src, size = 16, letterClass }: { name: string; src?: string | null; size?: number; letterClass: string }) {
  const letter = <span className={letterClass}>{String(name).slice(0, 1)}</span>;
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" loading="lazy" className="h-full w-full object-contain p-0.5" />;
  }
  const slug = brandSlug(name);
  if (!slug) return letter;
  return <BrandIcon name={slug} variant="color" size={size} fallback={letter} />;
}
