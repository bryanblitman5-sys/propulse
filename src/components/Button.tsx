import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost";

export const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-white shadow-[0_1px_2px_rgba(15,31,51,0.08)] hover:bg-accent-hover hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(11,108,255,0.22)] active:translate-y-0 motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-[0_1px_2px_rgba(15,31,51,0.08)]",
  secondary:
    "bg-card text-foreground ring-1 ring-border shadow-[0_1px_2px_rgba(15,31,51,0.06)] hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(15,31,51,0.08)] active:translate-y-0 motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-[0_1px_2px_rgba(15,31,51,0.06)]",
  ghost: "bg-transparent text-foreground ring-1 ring-transparent hover:ring-border hover:bg-surface",
};

type ButtonProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className">;

export function Button({
  children,
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold tracking-tight transition-[transform,box-shadow,background-color,color] duration-200 ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
