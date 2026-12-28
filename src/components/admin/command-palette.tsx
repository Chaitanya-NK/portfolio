"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { CommandPalette as Palette, type CommandItem } from "@/components/kinetic/command-palette";
import { searchAdmin, type Hit } from "@/app/admin/search-actions";
import { logout } from "@/app/admin/actions";

const PAGES: [string, string][] = [
  ["Dashboard", "/admin"], ["Profile & SEO", "/admin/profile"], ["Section builder", "/admin/sections"],
  ["Tools", "/admin/tools"], ["Skills", "/admin/skills"], ["Experience", "/admin/experience"],
  ["Education", "/admin/education"], ["Achievements", "/admin/achievements"], ["Projects", "/admin/projects"],
  ["Testimonials", "/admin/testimonials"], ["Testimonial requests", "/admin/requests"], ["Blog posts", "/admin/blog"],
  ["Media library", "/admin/media"], ["Inbox", "/admin/inbox"], ["Analytics", "/admin/analytics"],
  ["Content checker", "/admin/checker"], ["Services", "/admin/services"], ["Notes", "/admin/notes"], ["Email signature", "/admin/signature"], ["Backup & restore", "/admin/backup"], ["Resume versions", "/admin/resume-versions"], ["Audit log", "/admin/audit"], ["Security", "/admin/security"], ["Settings", "/admin/settings"],
];

export function SearchButton({ compact, collapsed }: { compact?: boolean; collapsed?: boolean }) {
  const fire = () => window.dispatchEvent(new Event("open-palette"));
  if (compact)
    return (
      <button onClick={fire} aria-label="Search" className="ml-auto mr-1 flex h-10 w-10 items-center justify-center rounded-md text-white hover:bg-white/10">
        <Search className="h-5 w-5" />
      </button>
    );
  if (collapsed)
    return (
      <button onClick={fire} aria-label="Search" className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-neutral-300 hover:bg-white/10 hover:text-white">
        <Search className="h-[18px] w-[18px]" />
      </button>
    );
  return (
    <button
      onClick={fire}
      className="flex h-11 w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3.5 text-[15px] text-neutral-300 transition-colors hover:border-white/20 hover:bg-white/10 hover:text-white"
    >
      <Search className="h-[18px] w-[18px] shrink-0 text-neutral-400" />
      <span className="flex-1 text-left">Search…</span>
      <kbd className="rounded-md border border-white/15 px-1.5 py-0.5 font-mono text-[11px] text-neutral-400">⌘K</kbd>
    </button>
  );
}

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);

  useEffect(() => {
    const ext = () => setOpen(true);
    window.addEventListener("open-palette", ext);
    return () => window.removeEventListener("open-palette", ext);
  }, []);

  useEffect(() => {
    if (!open) { setQ(""); setHits([]); return; }
    const term = q.trim();
    if (term.length < 2) { setHits([]); return; }
    let live = true;
    const t = setTimeout(async () => { const r = await searchAdmin(term); if (live) setHits(r); }, 200);
    return () => { live = false; clearTimeout(t); };
  }, [q, open]);

  const go = useCallback((href: string) => { setOpen(false); router.push(href); }, [router]);

  const term = q.trim().toLowerCase();
  const match = (label: string) => !term || label.toLowerCase().includes(term);
  const items: CommandItem[] = [
    ...PAGES.filter(([label]) => match(label)).map(([label, href]): CommandItem => ({ id: href, label, group: "Go to", onSelect: () => go(href) })),
    ...([
      { id: "new-post", label: "New blog post", onSelect: () => go("/admin/blog/new") },
      { id: "request-link", label: "Create testimonial request link", onSelect: () => go("/admin/requests") },
      { id: "live-site", label: "View live site", onSelect: () => window.open("/", "_blank") },
      { id: "resume", label: "View resume", onSelect: () => window.open("/resume", "_blank") },
      { id: "sign-out", label: "Sign out", onSelect: () => { logout(); } },
    ] as CommandItem[]).filter((i) => match(i.label)).map((i) => ({ ...i, group: "Actions" })),
    ...hits.map((h): CommandItem => ({
      id: `${h.kind}-${h.id}`, label: h.title, group: h.kind, description: h.sub || undefined, onSelect: () => go(h.href),
    })),
  ];

  return (
    <Palette
      items={items}
      open={open}
      onOpenChange={setOpen}
      placeholder="Search screens and content…"
      filter={false}
      onQueryChange={setQ}
    />
  );
}
