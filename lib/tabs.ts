/** Arrow, Home, and End keys for a `tablist`: focuses and selects the tab they lead to. */
export function handleTabListKeys(event: React.KeyboardEvent<HTMLElement>) {
  const tabs = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>("[role=tab]"),
  );
  const current = tabs.findIndex((tab) => tab === document.activeElement);
  const destinations: Record<string, number> = {
    ArrowRight: (current + 1) % tabs.length,
    ArrowLeft: (current - 1 + tabs.length) % tabs.length,
    Home: 0,
    End: tabs.length - 1,
  };
  const next = destinations[event.key];
  if (next === undefined) return;

  event.preventDefault();
  tabs[next].focus();
  tabs[next].click();
}
