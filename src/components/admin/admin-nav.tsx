"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SidebarItem, SidebarSection } from "@/components/kinetic/sidebar";
import {
  LayoutDashboard, UserRound, LayoutTemplate, Wrench, Sparkles, Briefcase, GraduationCap, Trophy, FolderKanban,
  HandPlatter, FileText, Quote, Send, PenLine, StickyNote, Images, Inbox, ListChecks, BarChart3, History,
  DatabaseBackup, ShieldCheck, Signature, Settings, type LucideIcon,
} from "lucide-react";

type Item = { label: string; href: string; icon: LucideIcon };
const groups: { title?: string; items: Item[] }[] = [
  { items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard }] },
  { title: "Site", items: [
    { label: "Profile & SEO", href: "/admin/profile", icon: UserRound },
    { label: "Section builder", href: "/admin/sections", icon: LayoutTemplate },
    { label: "Settings", href: "/admin/settings", icon: Settings },
  ] },
  { title: "Content", items: [
    { label: "Tools", href: "/admin/tools", icon: Wrench },
    { label: "Skills", href: "/admin/skills", icon: Sparkles },
    { label: "Experience", href: "/admin/experience", icon: Briefcase },
    { label: "Education", href: "/admin/education", icon: GraduationCap },
    { label: "Achievements", href: "/admin/achievements", icon: Trophy },
    { label: "Projects", href: "/admin/projects", icon: FolderKanban },
    { label: "Services", href: "/admin/services", icon: HandPlatter },
    { label: "Resume versions", href: "/admin/resume-versions", icon: FileText },
    { label: "Blog posts", href: "/admin/blog", icon: PenLine },
    { label: "Notes", href: "/admin/notes", icon: StickyNote },
    { label: "Media library", href: "/admin/media", icon: Images },
  ] },
  { title: "People", items: [
    { label: "Inbox", href: "/admin/inbox", icon: Inbox },
    { label: "Testimonials", href: "/admin/testimonials", icon: Quote },
    { label: "Testimonial requests", href: "/admin/requests", icon: Send },
    { label: "Email signature", href: "/admin/signature", icon: Signature },
  ] },
  { title: "Insights", items: [
    { label: "Content checker", href: "/admin/checker", icon: ListChecks },
    { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    { label: "Audit log", href: "/admin/audit", icon: History },
  ] },
  { title: "System", items: [
    { label: "Backup & restore", href: "/admin/backup", icon: DatabaseBackup },
    { label: "Security", href: "/admin/security", icon: ShieldCheck },
  ] },
];

export function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <>
      {groups.map((g, gi) => (
        <SidebarSection key={gi} title={g.title}>
          {g.items.map(({ label, href, icon: Icon }) => (
            <SidebarItem
              key={href}
              as={Link}
              href={href}
              label={label}
              icon={<Icon />}
              active={href === "/admin" ? path === href : path.startsWith(href)}
              onClick={onNavigate}
            />
          ))}
        </SidebarSection>
      ))}
    </>
  );
}
