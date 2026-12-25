"use client";
import { Suspense, useEffect, useState } from "react";
import { Menu, LogOut, ExternalLink } from "lucide-react";
import { Button } from "@/components/kinetic/button";
import { Sidebar, SidebarItem } from "@/components/kinetic/sidebar";
import { Sheet, SheetContent, DialogTitle } from "@/components/kinetic/dialog";
import { AdminNav } from "./admin-nav";
import { CommandPalette, SearchButton } from "./command-palette";
import { UploadCenter } from "./upload-center";
import { logout } from "@/app/admin/actions";

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Suspense fallback={<div className="h-96" />}>
      <AdminNav onNavigate={onNavigate} />
    </Suspense>
  );
}

function Footer() {
  return (
    <div className="flex flex-col gap-0.5 border-t border-white/10 pt-2">
      <SidebarItem icon={<ExternalLink />} label="View live site" onClick={() => window.open("/", "_blank")} />
      <SidebarItem icon={<LogOut />} label="Sign out" onClick={() => { void logout(); }} />
    </div>
  );
}

function Brand({ collapsed }: { collapsed?: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      {!collapsed && <strong className="px-1 pt-1 text-base text-white">Admin · Portfolio</strong>}
      <SearchButton collapsed={collapsed} />
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    try { setCollapsed(localStorage.getItem("admin-sidebar") === "collapsed"); } catch {}
  }, []);
  const toggle = (c: boolean) => {
    setCollapsed(c);
    try { localStorage.setItem("admin-sidebar", c ? "collapsed" : "open"); } catch {}
  };
  return (
    <div className="min-h-dvh bg-neutral-100 text-neutral-900 lg:flex">
      <header className="sticky top-0 z-30 flex min-h-14 items-center pt-[env(safe-area-inset-top)] justify-between bg-[#14161A] px-4 lg:hidden">
        <strong className="text-white">Admin · Portfolio</strong>
        <SearchButton compact />
        <Button
          variant="ghost" size="icon-sm" aria-label="Open menu"
          className="text-white hover:bg-white/10 hover:text-white"
          onClick={() => setOpen(true)}
        >
          <Menu className="h-5 w-5" />
        </Button>
      </header>

      <CommandPalette />
      <UploadCenter />
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 gap-0 overflow-hidden border-0 bg-[#14161A] p-0 text-white [&>button]:text-white/70 [&>button:hover]:bg-white/10 [&>button:hover]:text-white">
          <DialogTitle className="sr-only">Menu</DialogTitle>
          <Sidebar className="dark h-full w-full border-0 bg-transparent" header={<Brand />} footer={<Footer />}>
            <Nav onNavigate={() => setOpen(false)} />
          </Sidebar>
        </SheetContent>
      </Sheet>

      <Sidebar
        className="dark sticky top-0 hidden h-dvh shrink-0 border-white/10 bg-[#14161A] p-4 lg:flex"
        collapsed={collapsed}
        onCollapsedChange={toggle}
        header={<Brand collapsed={collapsed} />}
        footer={<Footer />}
      >
        <Nav />
      </Sidebar>

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8 min-[1700px]:p-10"><div className="mx-auto w-full max-w-[88rem]">{children}</div></main>
    </div>
  );
}
