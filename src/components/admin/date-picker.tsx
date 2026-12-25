"use client";
import { useState } from "react";
import { format } from "date-fns";
import { Calendar } from "@/components/kinetic/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/kinetic/popover";
import { Button } from "@/components/kinetic/button";
import { Select } from "@/components/kinetic/select";

const triggerCls =
  "inline-flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-border bg-background px-3.5 text-left text-sm font-normal text-foreground outline-none transition-[border-color,box-shadow] focus-visible:border-accent focus-visible:shadow-[0_0_0_4px_var(--kn-ring)] data-[state=open]:border-accent";

const toDate = (s: string) => {
  const [y, m, d] = s.slice(0, 10).split("-").map(Number);
  return y && m && d ? new Date(y, m - 1, d) : undefined;
};
const toStr = (d: Date) => format(d, "yyyy-MM-dd");

function CalendarPopover({ date, onPick, onClear, placeholder }: {
  date?: Date; onPick: (d: Date) => void; onClear: () => void; placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className={triggerCls}>
        <span className={date ? "" : "text-subtle"}>
          {date ? format(date, "dd MMM yyyy") : placeholder}
        </span>
        <span aria-hidden className="text-subtle">▾</span>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-3" align="start">
        <Calendar
          mode="single"
          selected={date}
          defaultMonth={date}
          onSelect={(d) => {
            if (d) { onPick(d); setOpen(false); }
          }}
        />
        <div className="mt-2 flex justify-end border-t border-border pt-2">
          <Button type="button" variant="ghost" size="sm" onClick={() => { onClear(); setOpen(false); }}>
            Clear
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function DatePicker({ value, onChange, placeholder = "Pick a date" }: {
  value: string; onChange: (v: string) => void; placeholder?: string;
}) {
  return (
    <CalendarPopover
      date={value ? toDate(value) : undefined}
      placeholder={placeholder}
      onPick={(d) => onChange(toStr(d))}
      onClear={() => onChange("")}
    />
  );
}

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0"));

export function DateTimePicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const date = value ? toDate(value) : undefined;
  const hh = value?.slice(11, 13) || "09";
  const mm = value?.slice(14, 16) || "00";
  const build = (d: Date, h: string, m: string) => `${toStr(d)}T${h}:${m}`;
  return (
    <div className="flex gap-2">
      <div className="flex-1">
        <CalendarPopover
          date={date}
          placeholder="Pick a date"
          onPick={(d) => onChange(build(d, hh, mm))}
          onClear={() => onChange("")}
        />
      </div>
      <Select value={hh} onValueChange={(h) => date && h && onChange(build(date, String(h), mm))}
  options={[...HOURS.map((h) => ({ value: h, label: <>{h}</> }))]} className="w-20" aria-label="Hour" disabled={!date}
/>
      <Select value={MINUTES.includes(mm) ? mm : "00"} onValueChange={(m) => date && m && onChange(build(date, hh, String(m)))}
  options={[...MINUTES.map((m) => ({ value: m, label: <>{m}</> }))]} className="w-20" aria-label="Minute" disabled={!date}
/>
    </div>
  );
}
