"use client";

import { useMemo, useState } from "react";
import Papa from "papaparse";
import Link from "next/link";
import { useRouter } from "next/navigation";

import type { DealImportance, DealSignal, DealUrgency } from "@/types/dashboard";
import { useDashboardData } from "@/components/dashboard/DashboardDataProvider";
import { fallbackLatLng, geocodeWithMapTiler, hashToUnit } from "@/lib/dashboard/geo";

type CsvRow = Record<string, string | undefined>;

const REQUIRED_COLUMNS = [
  "property_name",
  "address",
  "city",
  "state",
  "contact_name",
  "phone",
  "email",
  "task",
  "urgency",
  "importance",
  "last_activity",
] as const;

const SAMPLE_ROWS: Array<Record<(typeof REQUIRED_COLUMNS)[number], string>> = [
  {
    property_name: "Stonegate Center",
    address: "1901 N Akard St",
    city: "Dallas",
    state: "TX",
    contact_name: "Jordan Ellis",
    phone: "(214) 555-0148",
    email: "jordan.ellis@stonegatecre.com",
    task: "Call owner to reset momentum",
    urgency: "critical",
    importance: "critical",
    last_activity: "5 days ago",
  },
  {
    property_name: "Hillcrest Plaza",
    address: "1550 Wynkoop St",
    city: "Denver",
    state: "CO",
    contact_name: "Morgan Reyes",
    phone: "(303) 555-0192",
    email: "morgan.reyes@hillcrestplaza.com",
    task: "Respond to LOI",
    urgency: "dueWindow",
    importance: "high",
    last_activity: "3 days ago",
  },
  {
    property_name: "Pine Square",
    address: "191 Peachtree St NE",
    city: "Atlanta",
    state: "GA",
    contact_name: "Alex Okonkwo",
    phone: "(404) 555-0139",
    email: "alex.okonkwo@pinesquare.com",
    task: "Buyer check-in",
    urgency: "stable",
    importance: "normal",
    last_activity: "6 hours ago",
  },
];

function downloadSampleCsv() {
  const csv = Papa.unparse(SAMPLE_ROWS, { columns: [...REQUIRED_COLUMNS] });
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "propulse-sample-pipeline.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function normalizeUrgency(raw: string | undefined): DealUrgency {
  const v = (raw ?? "").trim().toLowerCase();
  if (["critical", "crit", "red", "urgent"].includes(v)) return "critical";
  if (["due", "due_soon", "due-soon", "soon", "yellow", "warning", "dwindow", "duewindow"].includes(v)) {
    return "dueWindow";
  }
  return "stable";
}

function normalizeImportance(raw: string | undefined): DealImportance {
  const v = (raw ?? "").trim().toLowerCase();
  if (["critical", "crit", "c"].includes(v)) return "critical";
  if (["high", "h"].includes(v)) return "high";
  return "normal";
}

function statusLabelForUrgency(u: DealUrgency) {
  if (u === "critical") return "Critical";
  if (u === "dueWindow") return "Due soon";
  return "Stable";
}

function stableNextAction(task: string) {
  const t = task.trim();
  return t.length ? t : "Review next action";
}

function validateColumns(headers: string[]) {
  const set = new Set(headers.map((h) => h.trim()));
  const missing = REQUIRED_COLUMNS.filter((c) => !set.has(c));
  return missing;
}

function unwrapSingleColumnCsv(text: string, headerField?: string | null) {
  if (!headerField || !headerField.includes(",")) return null;
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return null;
  const unwrapped = lines
    .map((line) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) {
        return trimmed.slice(1, -1).replaceAll('""', '"');
      }
      return trimmed;
    })
    .join("\n");
  return unwrapped;
}

function parsePipelineCsv(text: string) {
  const firstPass = Papa.parse<CsvRow>(text, {
    header: true,
    skipEmptyLines: true,
    delimiter: ",",
    transformHeader: (h) => h.trim(),
  });

  const onlyHeader = (firstPass.meta.fields ?? [])[0] ?? null;
  const recovered = unwrapSingleColumnCsv(text, onlyHeader);
  if (!recovered) return firstPass;

  return Papa.parse<CsvRow>(recovered, {
    header: true,
    skipEmptyLines: true,
    delimiter: ",",
    transformHeader: (h) => h.trim(),
  });
}

function formatUrgencyLabel(raw: string | undefined) {
  const norm = normalizeUrgency(raw);
  if (norm === "critical") return "Critical";
  if (norm === "dueWindow") return "Due soon";
  return "Stable";
}

export default function ImportPage() {
  const { deals, replaceDeals, clearDeals, bumpImportAnimation } = useDashboardData();
  const router = useRouter();
  const [fileName, setFileName] = useState<string | null>(null);
  const [rawText, setRawText] = useState<string | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [rows, setRows] = useState<CsvRow[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [useGeocoding, setUseGeocoding] = useState(true);
  const [stagedHeaders, setStagedHeaders] = useState<string[]>([]);

  const maptilerKey = (process.env.NEXT_PUBLIC_MAPTILER_API_KEY ?? "").trim();
  const canGeocode = useGeocoding && maptilerKey.length > 0;

  const missingColumns = useMemo(() => {
    if (rows.length === 0) return [];
    return validateColumns(stagedHeaders);
  }, [rows.length, stagedHeaders]);

  const handleFile = async (file: File) => {
    setParseError(null);
    setIsImporting(false);
    setProgress(null);
    setFileName(file.name);
    const text = await file.text();
    setRawText(text);

    const parsed = parsePipelineCsv(text);

    if (parsed.errors?.length) {
      setParseError(parsed.errors[0]?.message ?? "Failed to parse CSV");
      setRows([]);
      setStagedHeaders([]);
      return;
    }

    const headers = (parsed.meta.fields ?? []).map((h) => (h ?? "").trim()).filter(Boolean);
    setStagedHeaders(headers);

    const data = (parsed.data ?? []).filter((r) => Object.keys(r).length > 0);
    if (data.length === 0) {
      setParseError("No rows detected. Make sure the file is a comma-delimited CSV with a header row.");
      setRows([]);
      setStagedHeaders(headers);
      return;
    }
    setRows(data);
  };

  const cancelPreview = () => {
    setFileName(null);
    setRawText(null);
    setParseError(null);
    setRows([]);
    setStagedHeaders([]);
    setProgress(null);
    setIsImporting(false);
  };

  const onDrop: React.DragEventHandler<HTMLDivElement> = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await handleFile(file);
  };

  const importRows = async () => {
    if (!rawText) return;
    setIsImporting(true);
    setParseError(null);
    setProgress(null);

    const parsed = parsePipelineCsv(rawText);

    const headers = (parsed.meta.fields ?? []).map((h) => h ?? "");
    const missing = validateColumns(headers);
    if (missing.length) {
      setParseError(`Missing required columns: ${missing.join(", ")}`);
      setIsImporting(false);
      return;
    }

    const data = (parsed.data ?? []).filter((r) => Object.keys(r).length > 0);
    if (data.length === 0) {
      setParseError("No rows detected. Make sure the file is a comma-delimited CSV with a header row.");
      setIsImporting(false);
      return;
    }

    const out: DealSignal[] = [];
    for (let i = 0; i < data.length; i += 1) {
      const r = data[i] ?? {};
      const property = (r.property_name ?? "").trim();
      const address = (r.address ?? "").trim();
      const city = (r.city ?? "").trim();
      const state = (r.state ?? "").trim();
      const cityState = [city, state].filter(Boolean).join(", ");
      const contactName = (r.contact_name ?? "").trim();
      const phone = (r.phone ?? "").trim();
      const email = (r.email ?? "").trim();
      const task = (r.task ?? "").trim();
      const urgency = normalizeUrgency(r.urgency);
      const importance = normalizeImportance(r.importance);
      const lastActivity = (r.last_activity ?? "").trim();

      const query = `${address}, ${cityState}`;

      setProgress(`Processing ${i + 1} / ${data.length}`);

      let latLng: { lat: number; lng: number } | null = null;
      if (canGeocode && query.trim().length) {
        try {
          const geo = await geocodeWithMapTiler(query, maptilerKey);
          latLng = geo ? { lat: geo.lat, lng: geo.lng } : null;
        } catch {
          latLng = null;
        }
      }

      if (!latLng) {
        latLng = fallbackLatLng(query || property || String(i));
      }

      const idSeed = `${property}::${address}::${cityState}::${email || phone || i}`;
      const id = `csv-${i}-${Math.floor(hashToUnit(idSeed) * 1e9)}`;

      out.push({
        id,
        property: property || `Imported deal ${i + 1}`,
        address,
        cityState,
        lat: latLng.lat,
        lng: latLng.lng,
        contactName: contactName || "—",
        phone,
        email,
        importance,
        urgency,
        statusLabel: statusLabelForUrgency(urgency),
        task: task || "—",
        due:
          urgency === "critical"
            ? "Overdue"
            : urgency === "dueWindow"
              ? "Due soon"
              : "On track",
        lastActivity: lastActivity ? `Last activity: ${lastActivity}` : "Last activity: —",
        nextAction: stableNextAction(task),
        expandBullets: [
          phone ? `Phone: ${phone}` : "Phone: —",
          email ? `Email: ${email}` : "Email: —",
        ] as const,
        isCriticalChrome: urgency === "critical",
      });
    }

    replaceDeals(out);
    bumpImportAnimation();
    setProgress(null);
    setIsImporting(false);
    router.push("/dashboard");
  };

  return (
    <div className="min-h-[100dvh] bg-[#eef2f6] px-4 py-6 sm:px-6">
      <div className="mx-auto w-full max-w-[1100px]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-600">
              Import
            </p>
            <h1 className="mt-1 text-[18px] font-semibold tracking-tight text-slate-900">
              Import your pipeline
            </h1>
            <p className="mt-2 max-w-[520px] text-[13px] leading-relaxed text-slate-600">
              Upload a deal list to generate map signals, follow-up tracking, and urgency monitoring.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard"
              className="rounded-md border border-slate-200 bg-white px-3 py-2 text-[12px] font-semibold text-slate-700 shadow-sm transition-[border-color,background-color] hover:border-slate-300 hover:bg-slate-50"
            >
              Back to dashboard
            </Link>
            <button
              type="button"
              onClick={() => clearDeals()}
              className="rounded-md border border-slate-200 bg-white px-3 py-2 text-[12px] font-semibold text-slate-700 shadow-sm transition-[border-color,background-color] hover:border-slate-300 hover:bg-slate-50"
            >
              Clear imported
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div
              onDragEnter={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDragging(true);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDragging(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDragging(false);
              }}
              onDrop={onDrop}
              className={[
                "rounded-lg border border-dashed px-4 py-10 text-center transition-[border-color,background-color] sm:px-6",
                isDragging
                  ? "border-[#0b6cff]/50 bg-[#0b6cff]/5"
                  : "border-slate-200 bg-slate-50/60",
              ].join(" ")}
            >
              <p className="text-[13px] font-medium text-slate-700">
                Drag &amp; drop your CSV here
              </p>
              <p className="mt-1 text-[12px] text-slate-500">
                Or choose a file to upload. Parsed client-side only.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
                <label className="inline-flex cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-white px-3 py-2 text-[12px] font-semibold text-slate-700 shadow-sm transition-[border-color,background-color] hover:border-slate-300 hover:bg-slate-50">
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    className="sr-only"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) await handleFile(file);
                    }}
                  />
                  Choose CSV
                </label>

                <button
                  type="button"
                  onClick={downloadSampleCsv}
                  className="inline-flex items-center justify-center text-[12px] font-semibold text-slate-600 underline-offset-4 hover:text-slate-800 hover:underline"
                >
                  Download sample CSV
                </button>
              </div>
              {fileName ? (
                <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-500">
                  {fileName}
                </p>
              ) : null}
            </div>

            <div className="mt-4 rounded-md border border-slate-200 bg-slate-50/60 px-3 py-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-600">
                What happens after import
              </p>
              <ul className="mt-2 space-y-1 text-[12px] text-slate-700">
                <li className="flex gap-2">
                  <span className="mt-[2px] text-slate-400">•</span>
                  <span>Properties appear on the map</span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-[2px] text-slate-400">•</span>
                  <span>Follow-ups become live signals</span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-[2px] text-slate-400">•</span>
                  <span>Urgency updates automatically</span>
                </li>
              </ul>
            </div>

            {parseError ? (
              <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-800">
                {parseError}
              </div>
            ) : null}

            {rawText ? (
              <div className="mt-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[12px] font-semibold text-slate-700">
                      Rows detected:{" "}
                      <span className="font-mono tabular-nums">{rows.length}</span>
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Previewing first 5 rows before import.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 text-[12px] font-medium text-slate-600">
                      <input
                        type="checkbox"
                        checked={useGeocoding}
                        onChange={(e) => setUseGeocoding(e.target.checked)}
                      />
                      Geocode addresses
                    </label>
                    <span className="text-[11px] text-slate-500">
                      {maptilerKey ? "MapTiler key detected" : "No MapTiler key — using mock coords"}
                    </span>
                  </div>
                </div>

                {missingColumns.length ? (
                  <div className="mt-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] text-amber-900">
                    Missing required columns:{" "}
                    <span className="font-mono">{missingColumns.join(", ")}</span>
                  </div>
                ) : null}

                {rows.length ? (
                  <div className="mt-4 overflow-hidden rounded-md border border-slate-200">
                    <div className="max-w-full overflow-x-auto">
                      <table className="w-full min-w-[620px] border-separate border-spacing-0 text-left text-[12px]">
                        <thead className="bg-slate-50">
                          <tr className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-600">
                            <th className="px-3 py-2">Property</th>
                            <th className="px-3 py-2">Market</th>
                            <th className="px-3 py-2">Task</th>
                            <th className="px-3 py-2">Urgency</th>
                            <th className="px-3 py-2">Contact</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rows.slice(0, 5).map((r, idx) => {
                            const property = (r.property_name ?? "").trim() || "—";
                            const city = (r.city ?? "").trim();
                            const state = (r.state ?? "").trim();
                            const market = [city, state].filter(Boolean).join(", ") || "—";
                            const task = (r.task ?? "").trim() || "—";
                            const urgency = formatUrgencyLabel(r.urgency);
                            const contact = (r.contact_name ?? "").trim() || "—";
                            return (
                              <tr
                                key={`${property}-${idx}`}
                                className="border-t border-slate-200 text-slate-800"
                              >
                                <td className="max-w-[220px] truncate px-3 py-2 font-semibold text-slate-900">
                                  {property}
                                </td>
                                <td className="max-w-[160px] truncate px-3 py-2 text-slate-700">
                                  {market}
                                </td>
                                <td className="max-w-[280px] truncate px-3 py-2 text-slate-800">
                                  {task}
                                </td>
                                <td className="px-3 py-2 font-medium text-slate-700">{urgency}</td>
                                <td className="max-w-[180px] truncate px-3 py-2 text-slate-700">
                                  {contact}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : null}

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={cancelPreview}
                    disabled={isImporting}
                    className="rounded-md border border-slate-200 bg-white px-4 py-2 text-[12px] font-semibold text-slate-700 shadow-sm transition-[border-color,background-color,opacity] hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isImporting || rows.length === 0 || missingColumns.length > 0}
                    onClick={importRows}
                    className="rounded-md border border-[#0b6cff]/25 bg-[#0b6cff] px-4 py-2 text-[12px] font-semibold text-white shadow-sm transition-[filter,opacity] hover:brightness-110 disabled:opacity-50"
                  >
                    {isImporting ? "Importing…" : "Confirm import"}
                  </button>
                  {progress ? (
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-500">
                      {progress}
                    </span>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-600">
              Required fields
            </p>
            <ul className="mt-3 space-y-1 text-[12px] text-slate-700">
              <li>Property name</li>
              <li>Address</li>
              <li>Contact name</li>
              <li>Task</li>
              <li>Urgency</li>
            </ul>

            <details className="mt-4 rounded-md border border-slate-200 bg-slate-50/60 px-3 py-2">
              <summary className="cursor-pointer text-[12px] font-semibold text-slate-700">
                Advanced fields
              </summary>
              <ul className="mt-2 space-y-1 font-mono text-[11px] text-slate-600">
                <li>phone</li>
                <li>email</li>
                <li>importance</li>
                <li>last_activity</li>
              </ul>
            </details>

            <div className="mt-6 border-t border-slate-200 pt-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-600">
                Current pipeline
              </p>
              <p className="mt-2 text-[12px] text-slate-600">
                <span className="font-mono tabular-nums">{deals.length}</span>{" "}
                active deals loaded
              </p>
              <p className="mt-2 text-[12px] text-slate-500">
                Import replaces the dataset for this session (no backend yet).
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

