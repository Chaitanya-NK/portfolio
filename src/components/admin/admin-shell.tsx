"use client";
import { Suspense, useState } from "react";
import { Menu, LogOut, ExternalLink } from "lucide-react";
import { Button } from "@/components/kinetic/button";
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

function SidebarFooter() {
  return (
    <div className="mt-auto flex flex-col gap-1 border-t border-white/10 pt-3">
      <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-neutral-400 transition-colors hover:bg-white/5 hover:text-white">
        <ExternalLink className="h-4 w-4 shrink-0" />View live site
      </a>
      <form action={logout}>
        <Button
          type="submit" variant="ghost" size="sm"
          className="h-9 w-full justify-start gap-3 rounded-lg px-3 text-sm font-normal text-neutral-300 hover:bg-red-500/15 hover:text-red-300"
        >
          <LogOut className="h-4 w-4" />Sign out
        </Button>
      </form>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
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
        <SheetContent side="left" className="flex w-72 flex-col gap-4 overflow-y-auto border-0 bg-[#14161A] p-4 text-white [&>button]:text-white/70 [&>button:hover]:bg-white/10 [&>button:hover]:text-white">
          <DialogTitle className="sr-only">Menu</DialogTitle>
          <strong className="px-3 pt-2">Admin · Portfolio</strong>
          <Nav onNavigate={() => setOpen(false)} />
          <SidebarFooter />
        </SheetContent>
      </Sheet>

      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-6 overflow-y-auto bg-[#14161A] p-4 lg:flex">
        <strong className="px-3 pt-2 text-white">Admin · Portfolio</strong>
        <SearchButton />
        <Nav />
        <SidebarFooter />
      </aside>

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8 min-[1700px]:p-10"><div className="mx-auto w-full max-w-[88rem]">{children}</div></main>
    </div>
  );
}
