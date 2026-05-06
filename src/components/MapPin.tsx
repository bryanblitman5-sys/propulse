import type { CSSProperties } from "react";

type MapPinProps = {
  urgency: "urgent" | "warning" | "neutral";
  style?: CSSProperties;
  label?: string;
};

const animationClass = {
  urgent: "animate-pin-red",
  warning: "animate-pin-yellow",
  neutral: "animate-pin-blue",
} as const;

const dotClass = {
  urgent: "bg-urgent ring-2 ring-white",
  warning: "bg-warning ring-2 ring-white",
  neutral: "bg-accent ring-2 ring-white",
} as const;

export function MapPin({ urgency, style, label }: MapPinProps) {
  return (
    <span
      className={`pointer-events-none absolute z-10 inline-flex h-[11px] w-[11px] rounded-full ${dotClass[urgency]} ${animationClass[urgency]}`}
      style={style}
      role="img"
      aria-label={label ?? `Property pin, ${urgency}`}
    />
  );
}
