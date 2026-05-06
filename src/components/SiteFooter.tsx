export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface/40">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-2 px-5 py-8 text-[13px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
        <p className="font-medium tracking-tight text-foreground">
          Propulse <span aria-hidden className="text-border">/</span>{" "}
          <span className="tabular-nums">© 2026</span>
        </p>
        <p className="text-[12px] uppercase tracking-[0.16em] text-muted">
          Keep your deals alive.
        </p>
      </div>
    </footer>
  );
}
