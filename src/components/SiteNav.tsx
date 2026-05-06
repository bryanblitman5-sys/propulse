import Link from "next/link";
import { variantClasses } from "./Button";

export function SiteNav() {
  return (
    <header className="fixed left-0 right-0 top-0 z-50 border-b border-white/[0.08] bg-[#05070c]/90 backdrop-blur-md supports-[backdrop-filter]:bg-[#05070c]/78">
      <nav
        className="mx-auto flex max-w-[1400px] items-center justify-between gap-6 px-5 py-4 sm:px-8 lg:px-10"
        aria-label="Primary"
      >
        <Link href="/" className="text-[15px] font-semibold tracking-tight text-white">
          Propulse
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-5 sm:gap-8 lg:gap-10">
          <Link
            href="/dashboard"
            className="text-[13px] font-semibold text-slate-400 underline-offset-4 transition-colors hover:text-white hover:underline"
          >
            Dashboard
          </Link>
          <Link
            href="#workflow"
            className="text-[13px] font-semibold text-slate-400 underline-offset-4 transition-colors hover:text-white hover:underline"
          >
            Watch demo
          </Link>
          <Link
            href="#get-started"
            className={`inline-flex items-center justify-center gap-2 rounded-[10px] px-3.5 py-2 text-[12px] font-semibold tracking-tight transition-[transform,box-shadow,background-color,color] duration-200 sm:px-4 sm:text-[13px] ${variantClasses.primary}`}
          >
            Get started
          </Link>
        </div>
      </nav>
    </header>
  );
}
