"use client";
import { Suspense, useState } from "react";
import { Menu } from "lucide-react";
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

function SignOut() {
  return (
    <form action={logout} className="mt-auto">
      <Button variant="outline" size="sm" className="w-full">Sign out</Button>
    </form>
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
          <SignOut />
        </SheetContent>
      </Sheet>

      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-6 overflow-y-auto bg-[#14161A] p-4 lg:flex">
        <strong className="px-3 pt-2 text-white">Admin · Portfolio</strong>
        <SearchButton />
        <Nav />
        <SignOut />
      </aside>

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8 min-[1700px]:p-10"><div className="mx-auto w-full max-w-[88rem]">{children}</div></main>
    </div>
  );
}
