"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavDef = {
  label: string;
  href?: string;
};

const NAV_MAIN: NavDef[] = [
  { label: "Map", href: "/dashboard" },
  { label: "Deals" },
  { label: "Tasks" },
  { label: "Contacts" },
  { label: "Import", href: "/dashboard/import" },
];

function NavIcon({ name }: { name: string }) {
  const common = "h-4 w-4 text-slate-500";
  switch (name) {
    case "map":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <path d="M9 4L3 7v12l6-3 6 3 6-3V4l-6 3-6-3z" strokeLinejoin="round" />
          <path d="M9 4v12M15 7v12" />
        </svg>
      );
    case "deals":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <rect x="4" y="5" width="16" height="14" rx="1.5" />
          <path d="M8 9h8M8 13h5" />
        </svg>
      );
    case "tasks":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <path d="M9 11l2 2 4-4M8 5h8M6 20h12V8H6v12z" strokeLinejoin="round" />
        </svg>
      );
    case "contacts":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <circle cx="9" cy="9" r="3" />
          <path d="M4 20v-1a5 5 0 015-5h0a5 5 0 015 5v1M16 10h2M16 6h2" strokeLinecap="round" />
        </svg>
      );
    case "import":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <path d="M12 5v10M8 9l4-4 4 4M5 19h14" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "settings":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" strokeLinecap="round" />
        </svg>
      );
    default:
      return <span className={common} />;
  }
}

const iconFor = (label: string) => {
  const k = label.toLowerCase();
  if (k === "map") return "map";
  if (k === "deals") return "deals";
  if (k === "tasks") return "tasks";
  if (k === "contacts") return "contacts";
  if (k === "import") return "import";
  return "map";
};

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="flex w-[220px] shrink-0 flex-col border-r border-slate-200 bg-white shadow-[1px_0_0_rgba(15,31,51,0.06)]"
      aria-label="Workspace"
    >
      <div className="border-b border-slate-200 px-4 py-4">
        <Link
          href="/"
          className="block text-[15px] font-semibold tracking-tight text-[#0b6cff] transition-opacity hover:opacity-80"
        >
          Propulse
        </Link>
        <p className="mt-1 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-500">
          Workspace
        </p>
      </div>

      <nav className="flex flex-1 flex-col gap-px px-2 py-3" aria-label="Primary navigation">
        {NAV_MAIN.map((item) => {
          const active = item.href ? pathname === item.href : false;
          const className = [
            "flex min-h-10 w-full items-center gap-3 rounded-[6px] border border-transparent px-3 py-2 text-left text-[13px] font-medium transition-[background-color,border-color,color]",
            active
              ? "border-[#cfe0ff] bg-[#e8efff] text-[#0844a9]"
              : "text-slate-700 hover:bg-slate-50 hover:border-slate-200/70",
          ].join(" ");

          const icon = <NavIcon name={iconFor(item.label)} />;

          if (item.href) {
            return (
              <Link key={item.label} href={item.href} className={className} aria-current={active ? "page" : undefined}>
                {icon}
                {item.label}
              </Link>
            );
          }

          return (
            <button key={item.label} type="button" className={className} disabled>
              {icon}
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-2">
        <button
          type="button"
          className="flex min-h-10 w-full items-center gap-3 rounded-[6px] px-3 py-2 text-left text-[13px] font-medium text-slate-600 transition-[background-color,color] hover:bg-slate-50"
        >
          <NavIcon name="settings" />
          Settings
        </button>
      </div>
    </aside>
  );
}
