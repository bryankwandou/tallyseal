"use client";
import { usePathname } from "next/navigation";

export default function TabForm({ tab }: { tab: { href: string; label: string }[] }) {
  const p = usePathname();
  return (
    <nav className="tab-form" aria-label="Form sections">
      {tab.map((x) => <a key={x.href} href={x.href} aria-current={p.startsWith(x.href) ? "page" : undefined}>{x.label}</a>)}
    </nav>
  );
}
