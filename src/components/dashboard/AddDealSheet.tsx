"use client";

import { useCallback, useEffect, useId, useState } from "react";
import type { DealUrgency } from "@/types/dashboard";
import type { ManualDealDraft } from "@/lib/dashboard/manualDeal";

const emptyForm = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  notes: "",
  propertyName: "",
  address: "",
  city: "",
  state: "",
  noi: "",
  price: "",
  capRate: "",
  propertyType: "",
  taskDescription: "",
  dueDate: "",
  followUpProcedure: "",
  importanceScore: "3",
  urgency: "dueWindow" as DealUrgency,
  useGeocoding: true,
};

type AddDealSheetProps = {
  open: boolean;
  onClose: () => void;
  onSubmitDeal: (
    draft: ManualDealDraft,
    useGeocoding: boolean,
  ) => Promise<{ hint?: string } | void>;
};

function validate(
  f: typeof emptyForm,
):
  | { ok: false; msg: string }
  | { ok: true; draft: ManualDealDraft; useGeocoding: boolean } {
  const req = [
    ["Property name", f.propertyName],
    ["Property address", f.address],
    ["City", f.city],
    ["State", f.state],
    ["First name", f.firstName],
    ["Last name", f.lastName],
    ["Task description", f.taskDescription],
    ["Due date", f.dueDate],
  ] as const;
  for (const [label, v] of req) {
    if (!String(v).trim()) return { ok: false, msg: `${label} is required.` };
  }
  const score = Number(f.importanceScore);
  if (!Number.isFinite(score) || score < 1 || score > 5 || !Number.isInteger(score)) {
    return { ok: false, msg: "Importance must be a whole number from 1 to 5." };
  }
  const due = new Date(`${f.dueDate.trim()}T12:00:00`);
  if (Number.isNaN(due.getTime())) {
    return { ok: false, msg: "Due date is invalid." };
  }

  return {
    ok: true,
    useGeocoding: f.useGeocoding,
    draft: {
      firstName: f.firstName.trim(),
      lastName: f.lastName.trim(),
      phone: f.phone.trim(),
      email: f.email.trim(),
      notes: f.notes.trim(),
      propertyName: f.propertyName.trim(),
      address: f.address.trim(),
      city: f.city.trim(),
      state: f.state.trim(),
      noi: f.noi.trim(),
      price: f.price.trim(),
      capRate: f.capRate.trim(),
      propertyType: f.propertyType.trim(),
      taskDescription: f.taskDescription.trim(),
      dueDate: f.dueDate.trim(),
      followUpProcedure: f.followUpProcedure.trim(),
      importanceScore: score,
      urgency: f.urgency,
    },
  };
}

export function AddDealSheet({ open, onClose, onSubmitDeal }: AddDealSheetProps) {
  const titleId = useId();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const reset = useCallback(() => {
    setForm(emptyForm);
    setError(null);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) reset();
  }, [open, reset]);

  if (!open) return null;

  const field = (
    label: string,
    k: keyof typeof emptyForm,
    opts?: { type?: string; autoComplete?: string; className?: string },
  ) => (
    <label className={opts?.className ?? ""}>
      <span className="text-[11px] font-semibold text-slate-600">{label}</span>
      <input
        type={opts?.type ?? "text"}
        autoComplete={opts?.autoComplete}
        value={String(form[k])}
        onChange={(e) => setForm((p) => ({ ...p, [k]: e.target.value }))}
        className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] text-slate-900 shadow-sm outline-none transition-[border-color,box-shadow] placeholder:text-slate-400 focus:border-[#0b6cff]/35 focus:ring-2 focus:ring-[#0b6cff]/15"
      />
    </label>
  );

  return (
    <div className="fixed inset-0 z-[100] flex justify-end" role="presentation">
      <button
        type="button"
        aria-label="Dismiss"
        className="absolute inset-0 bg-slate-900/25 backdrop-blur-[1px]"
        onClick={() => {
          reset();
          onClose();
        }}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex h-full max-h-[100dvh] w-full max-w-[420px] flex-col border-l border-slate-200 bg-white shadow-xl"
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
              Manual entry
            </p>
            <h2 id={titleId} className="mt-0.5 text-[16px] font-semibold tracking-tight text-slate-900">
              Add deal
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              reset();
              onClose();
            }}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            Close
          </button>
        </div>

        <form
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={async (e) => {
            e.preventDefault();
            setError(null);
            const v = validate(form);
            if (!v.ok) {
              setError(v.msg);
              return;
            }
            setSubmitting(true);
            try {
              await onSubmitDeal(v.draft, v.useGeocoding);
              reset();
              onClose();
            } catch {
              setError("Something went wrong saving the deal. Try again.");
            } finally {
              setSubmitting(false);
            }
          }}
        >
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-5">
            {error ? (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-800">
                {error}
              </div>
            ) : null}

            <div>
              <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                Contact info
              </p>
              <div className="grid grid-cols-2 gap-2">
                {field("First name *", "firstName", { autoComplete: "given-name" })}
                {field("Last name *", "lastName", { autoComplete: "family-name" })}
              </div>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {field("Phone", "phone", { type: "tel", autoComplete: "tel" })}
                {field("Email", "email", { type: "email", autoComplete: "email" })}
              </div>
              <label className="mt-2 block">
                <span className="text-[11px] font-semibold text-slate-600">Notes</span>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                  rows={3}
                  className="mt-1 w-full resize-y rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] text-slate-900 shadow-sm outline-none focus:border-[#0b6cff]/35 focus:ring-2 focus:ring-[#0b6cff]/15"
                />
              </label>
            </div>

            <div>
              <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                Property info
              </p>
              <div className="space-y-2">
                {field("Property name *", "propertyName")}
                {field("Property address *", "address", { autoComplete: "street-address" })}
                <div className="grid grid-cols-2 gap-2">
                  {field("City *", "city", { autoComplete: "address-level2" })}
                  {field("State *", "state", { autoComplete: "address-level1" })}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {field("NOI", "noi")}
                  {field("Price", "price")}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {field("Cap rate", "capRate")}
                  {field("Property type", "propertyType")}
                </div>
              </div>
            </div>

            <div>
              <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                Task info
              </p>
              <div className="space-y-2">
                {field("Task description *", "taskDescription")}
                {field("Due date *", "dueDate", { type: "date" })}
                {field("Follow-up procedure", "followUpProcedure")}
                <label className="block">
                  <span className="text-[11px] font-semibold text-slate-600">
                    Importance (1–5) *
                  </span>
                  <select
                    value={form.importanceScore}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, importanceScore: e.target.value }))
                    }
                    className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] text-slate-900 shadow-sm outline-none focus:border-[#0b6cff]/35 focus:ring-2 focus:ring-[#0b6cff]/15"
                  >
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                  </select>
                </label>
                <fieldset className="space-y-2">
                  <legend className="text-[11px] font-semibold text-slate-600">Urgency</legend>
                  <div className="flex flex-wrap gap-3 text-[12px] text-slate-800">
                    {(
                      [
                        ["critical", "Critical"],
                        ["dueWindow", "Due soon"],
                        ["stable", "Stable"],
                      ] as const
                    ).map(([val, lab]) => (
                      <label key={val} className="inline-flex cursor-pointer items-center gap-1.5">
                        <input
                          type="radio"
                          name="urgency"
                          checked={form.urgency === val}
                          onChange={() => setForm((p) => ({ ...p, urgency: val }))}
                          className="border-slate-300 text-[#0b6cff] focus:ring-[#0b6cff]/25"
                        />
                        {lab}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>
            </div>

            <label className="flex items-center gap-2 text-[12px] font-medium text-slate-600">
              <input
                type="checkbox"
                checked={form.useGeocoding}
                onChange={(e) => setForm((p) => ({ ...p, useGeocoding: e.target.checked }))}
                className="rounded border-slate-300 text-[#0b6cff] focus:ring-[#0b6cff]/25"
              />
              Geocode street address (MapTiler)
            </label>
          </div>

          <div className="flex shrink-0 gap-2 border-t border-slate-200 bg-slate-50/80 px-4 py-3 sm:px-5">
            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                reset();
                onClose();
              }}
              className="flex-1 rounded-md border border-slate-200 bg-white px-3 py-2 text-[12px] font-semibold text-slate-700 shadow-sm hover:bg-white disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-md border border-[#0b6cff]/25 bg-[#0b6cff] px-3 py-2 text-[12px] font-semibold text-white shadow-sm transition-[filter] hover:brightness-110 disabled:opacity-50"
            >
              {submitting ? "Saving…" : "Add deal"}
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
