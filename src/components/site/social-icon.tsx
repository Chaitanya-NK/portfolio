import { SocialIcon as KineticSocialIcon, detectNetwork, type SocialNetwork } from "@/components/kinetic/social-icons";
import { BrandIcon } from "@kineticui/icons/iconify";

/** Networks Kinetic ships as bundled marks (no network request). */
const KNOWN: [RegExp, SocialNetwork][] = [
  [/linkedin/, "linkedin"],
  [/github/, "github"],
  [/twitter|x\.com|^x$|^x\b/, "x"],
  [/instagram/, "instagram"],
  [/youtube|youtu\.be/, "youtube"],
  [/dribbble/, "dribbble"],
  [/whatsapp|wa\.me/, "whatsapp"],
  [/telegram|t\.me/, "telegram"],
  [/email|mail/, "mail"],
  [/website|portfolio|blog/, "globe"],
];
/** Other brands: drawn from Kinetic's brand catalogue (Simple Icons) on demand. */
const BRANDS: [RegExp, string][] = [
  [/reddit/, "reddit"],
  [/facebook|fb\.com/, "facebook"],
  [/medium/, "medium"],
  [/dev\.to|^dev$/, "devdotto"],
  [/behance/, "behance"],
  [/stack ?overflow/, "stackoverflow"],
  [/discord/, "discord"],
];

function pick(platform: string, url?: string): { network: SocialNetwork } | { brand: string } {
  const probes = [platform.toLowerCase()];
  if (url) {
    try { probes.push(new URL(url).hostname.toLowerCase()); } catch {}
    if (url.startsWith("mailto:")) return { network: "mail" };
  }
  for (const p of probes) {
    for (const [re, network] of KNOWN) if (re.test(p)) return { network };
    for (const [re, brand] of BRANDS) if (re.test(p)) return { brand };
  }
  if (url) { const n = detectNetwork(url); if (n !== "globe") return { network: n }; }
  return { network: "globe" };
}

export function SocialIcon({ platform, url, className = "h-4 w-4" }: { platform: string; url?: string; className?: string }) {
  const hit = pick(platform, url);
  if ("brand" in hit) return <BrandIcon name={hit.brand} className={className} aria-hidden />;
  return <KineticSocialIcon network={hit.network} size={16} className={className} />;
}

export function SocialLinks({ socials }: { socials: Record<string, any>[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {socials.map((x, i) => {
        const name = x.platform ?? x.label ?? "Link";
        const external = /^https?:/i.test(x.url);
        return (
          <li key={i}>
            <a
              href={x.url} data-track="social" data-label={name}
              aria-label={name}
              title={name}
              {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
              className="flex h-11 w-11 items-center justify-center rounded-md border border-[color:var(--line)] bg-[color:var(--surface)] text-[color:var(--muted)] transition-colors hover:border-[color:var(--accent-ink)] hover:text-[color:var(--accent-ink)]"
            >
              <SocialIcon platform={name} url={x.url} className="h-[1.15rem] w-[1.15rem]" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
