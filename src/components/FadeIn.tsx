import type { ReactNode } from "react";

type FadeInProps = {
  children: ReactNode;
  className?: string;
  delayMs?: number;
};

export function FadeIn({ children, className = "", delayMs = 0 }: FadeInProps) {
  return (
    <div
      className={`opacity-0 motion-reduce:opacity-100 animate-fade-slide-in ${className}`}
      style={
        delayMs > 0
          ? { animationDelay: `${delayMs}ms`, animationFillMode: "forwards" }
          : { animationFillMode: "forwards" }
      }
    >
      {children}
    </div>
  );
}
