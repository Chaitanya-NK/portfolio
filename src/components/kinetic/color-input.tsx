"use client";

import * as React from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { cn, useControllableState } from "@kineticui/core";
import { ColorPicker } from "./color-picker";

const isHex = (s: string) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s.trim());
const normal = (s: string) => {
  const h = s.trim().replace(/^#?/, "#");
  return h.length === 4 ? `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}`.toUpperCase() : h.toUpperCase();
};

export type ColorInputProps = {
  value?: string;
  defaultValue?: string;
  onValueChange?: (hex: string) => void;
  swatches?: string[];
  placeholder?: string;
  disabled?: boolean;
  size?: "sm" | "md";
  className?: string;
  id?: string;
  "aria-label"?: string;
};

/** A hex text field with a swatch that opens the colour picker. Typing a valid hex updates it live. */
export function ColorInput({ value: valueProp, defaultValue = "#C6F432", onValueChange, swatches, placeholder = "#000000", disabled, size = "md", className, id, "aria-label": ariaLabel = "Colour" }: ColorInputProps) {
  const [hex, setHex] = useControllableState({ value: valueProp, defaultValue, onChange: onValueChange });
  const [draft, setDraft] = React.useState(hex);
  React.useEffect(() => setDraft(hex), [hex]);
  const valid = isHex(draft);
  return (
    <div
      className={cn(
        "flex w-full items-center gap-2 rounded-xl border bg-background ps-1.5 pe-3 transition-[border-color,box-shadow] focus-within:border-accent focus-within:shadow-[0_0_0_4px_var(--kn-ring)]",
        size === "sm" ? "h-9 rounded-[10px]" : "h-11",
        valid ? "border-border" : "border-danger",
        disabled && "opacity-50",
        className,
      )}
    >
      <PopoverPrimitive.Root>
        <PopoverPrimitive.Trigger
          disabled={disabled}
          aria-label={`Open colour picker, ${hex}`}
          className={cn("shrink-0 rounded-lg border border-black/10 outline-none transition-transform focus-visible:ring-2 focus-visible:ring-ring active:scale-95", size === "sm" ? "size-6" : "size-8")}
          style={{ background: hex }}
        />
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content align="start" sideOffset={8} collisionPadding={12} className="z-50 rounded-2xl border border-border-strong bg-surface-raised p-3 shadow-overlay data-[state=open]:animate-[kn-pop_0.16s_ease-out]">
            <ColorPicker value={hex} onValueChange={(c) => setHex(normal(c))} swatches={swatches} />
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
      <input
        id={id}
        value={draft}
        disabled={disabled}
        spellCheck={false}
        autoComplete="off"
        aria-label={ariaLabel}
        aria-invalid={!valid || undefined}
        placeholder={placeholder}
        onChange={(e) => {
          setDraft(e.target.value);
          if (isHex(e.target.value)) setHex(normal(e.target.value));
        }}
        onBlur={() => setDraft(hex)}
        className="min-w-0 flex-1 bg-transparent font-mono text-sm uppercase text-foreground outline-none placeholder:text-subtle"
      />
    </div>
  );
}
