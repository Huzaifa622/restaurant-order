"use client";

import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef } from "react";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 cursor-pointer select-none font-sans font-medium transition-colors duration-150 border disabled:opacity-50 disabled:pointer-events-none active:translate-y-px",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--surface)] border-[var(--hairline-2)] text-[var(--fg)] hover:bg-[var(--bg-2)]",
        primary:
          "bg-[var(--fg)] border-[var(--fg)] text-[var(--bg)] hover:bg-[#2d2a26]",
        accent:
          "bg-[var(--accent)] border-[var(--accent)] text-white hover:brightness-105",
        ghost:
          "bg-transparent border-transparent text-[var(--fg)] hover:bg-[var(--bg-2)]",
        danger:
          "bg-[var(--danger)] border-[var(--danger)] text-white hover:brightness-95",
        outline:
          "bg-transparent border-[var(--hairline-2)] text-[var(--fg)] hover:bg-[var(--bg-2)]",
      },
      size: {
        sm: "px-3 py-[7px] text-xs rounded-[var(--r-sm)]",
        default: "px-[18px] py-3 text-sm rounded-[var(--r-md)]",
        lg: "px-[22px] py-4 text-[15px] rounded-[var(--r-lg)]",
        icon: "p-2 rounded-[var(--r-md)]",
        "icon-sm": "p-[6px] rounded-[var(--r-sm)]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  fullWidth?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, fullWidth, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), fullWidth && "w-full", className)}
      {...props}
    />
  ),
);
Button.displayName = "Button";

export { Button, buttonVariants };
