"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

type Option<T extends string> = { value: T; label: string; short?: string };

/** A compact select with consistent styling and listbox keyboard interaction. */
export default function FilterSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly Option<T>[];
  onChange: (value: T) => void;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [placement, setPlacement] = useState({
    above: false,
    maxHeight: 288,
    bottom: 0,
  });
  const selected = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const current = options[selected];

  useEffect(() => {
    if (!open) return;
    menu.current?.focus({ preventScroll: true });
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target))
        setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  useEffect(() => {
    if (!open || !menu.current) return;
    const option = menu.current.querySelector<HTMLElement>(
      `[data-index="${active}"]`,
    );
    if (!option) return;
    const bounds = option.getBoundingClientRect();
    const view = menu.current.getBoundingClientRect();
    if (bounds.top < view.top + 4)
      menu.current.scrollTop -= view.top + 4 - bounds.top;
    if (bounds.bottom > view.bottom - 4)
      menu.current.scrollTop += bounds.bottom - view.bottom + 4;
  }, [active, open]);

  function show(index = selected) {
    const bounds = trigger.current?.getBoundingClientRect();
    if (bounds) {
      // Keep the menu inside the available viewport, including the sticky site nav.
      const below = window.innerHeight - bounds.bottom - 12;
      const above =
        bounds.top -
        parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
      const up = below < 240 && above > below;
      setPlacement({
        above: up,
        maxHeight: Math.max(48, Math.min(288, up ? above : below)),
        bottom: bounds.height + 4,
      });
    }
    typed.current = { text: "", at: 0 };
    setActive(index);
    setOpen(true);
  }

  function close(returnFocus = false) {
    if (returnFocus) trigger.current?.focus({ preventScroll: true });
    setOpen(false);
  }

  function choose(index: number) {
    const option = options[index];
    if (!option) return;
    onChange(option.value);
    close(true);
  }

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    const key = event.key;
    if (key === "Tab") {
      close(true);
      return;
    }
    if (key === "Escape") {
      event.preventDefault();
      close(true);
      return;
    }
    if (["ArrowDown", "ArrowUp", "Home", "End", "Enter", " "].includes(key)) {
      event.preventDefault();
      if (key === "Enter" || key === " ") choose(active);
      else
        setActive(
          key === "Home"
            ? 0
            : key === "End"
              ? options.length - 1
              : Math.max(
                  0,
                  Math.min(
                    options.length - 1,
                    active + (key === "ArrowDown" ? 1 : -1),
                  ),
                ),
        );
      return;
    }
    if (key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey)
      return;
    event.preventDefault();
    const now = Date.now();
    const char = key.toLowerCase();
    const buffer =
      now - typed.current.at > 700 ? char : typed.current.text + char;
    typed.current = { text: buffer, at: now };
    const query = [...buffer].every((letter) => letter === char)
      ? char
      : buffer;
    const start = query.length === 1 ? active + 1 : active;
    for (let offset = 0; offset < options.length; offset++) {
      const index = (start + offset) % options.length;
      if (options[index].label.toLowerCase().startsWith(query)) {
        setActive(index);
        break;
      }
    }
  }

  return (
    <div
      ref={root}
      className="relative min-w-0"
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          close();
      }}
    >
      <label
        htmlFor={`${id}-trigger`}
        className="mb-1.5 block text-sm font-medium text-ink-soft"
      >
        {label}
      </label>
      <button
        id={`${id}-trigger`}
        ref={trigger}
        type="button"
        aria-label={`${label}: ${current.short ? `${current.short} (${current.label})` : current.label}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        title={current.label}
        className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-sm font-medium focus-visible:border-cobalt focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cobalt ${open || selected > 0 ? "border-cobalt bg-mist text-cobalt" : "border-ink-faint/65 bg-white text-ink hover:border-cobalt"}`}
        onClick={() => (open ? close(true) : show())}
        onKeyDown={(event) => {
          if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
            event.preventDefault();
            show(
              event.key === "Home"
                ? 0
                : event.key === "End"
                  ? options.length - 1
                  : selected,
            );
          }
        }}
      >
        <span className="min-w-0 truncate normal-case">
          {current.short ?? current.label}
        </span>
        <span
          aria-hidden="true"
          className={`mr-0.5 size-2 shrink-0 border-r border-b border-current ${open ? "rotate-[225deg]" : "rotate-45 -translate-y-0.5"}`}
        />
      </button>
      <div
        ref={menu}
        id={`${id}-menu`}
        role="listbox"
        aria-label={label}
        aria-activedescendant={open ? `${id}-option-${active}` : undefined}
        tabIndex={-1}
        hidden={!open}
        onKeyDown={handleKeys}
        onPointerDown={(event) => {
          if (
            event.pointerType === "mouse" &&
            (event.target as HTMLElement).closest("[data-index]")
          )
            event.preventDefault();
        }}
        onClick={(event) => {
          const option = (event.target as HTMLElement).closest<HTMLElement>(
            "[data-index]",
          );
          if (option) choose(Number(option.dataset.index));
        }}
        style={{
          maxHeight: placement.maxHeight,
          bottom: placement.above ? placement.bottom : undefined,
        }}
        className={`absolute left-0 z-20 w-max min-w-full max-w-[min(20rem,calc(100vw-48px))] overflow-auto overscroll-contain rounded-lg border border-rule bg-white p-1 shadow-lg outline-none ${placement.above ? "" : "top-full mt-1"}`}
      >
        {options.map((option, index) => (
          <div
            id={`${id}-option-${index}`}
            key={option.value}
            role="option"
            aria-selected={option.value === value}
            data-index={index}
            className={`flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded px-3 py-2 text-sm text-ink hover:bg-mist ${option.value === value ? "bg-periwinkle font-medium text-cobalt" : ""} ${open && index === active ? "outline outline-1 -outline-offset-1 outline-cobalt/60" : ""}`}
          >
            <span className="min-w-0 wrap-break-word normal-case">
              {option.label}
            </span>
            {option.value === value && (
              <span
                aria-hidden="true"
                className="mr-0.5 h-3 w-1.5 shrink-0 rotate-45 border-r-2 border-b-2 border-cobalt"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
