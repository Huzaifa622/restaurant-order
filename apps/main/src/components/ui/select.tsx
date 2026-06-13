import { cn } from "@/lib/utils";
import { forwardRef } from "react";

const Select = forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "w-full px-[14px] py-3 text-sm rounded-[var(--r-md)]",
      "bg-[var(--surface)] border border-[var(--hairline-2)] text-[var(--fg)]",
      "focus:outline-none focus:border-[var(--fg)] focus:ring-[3px] focus:ring-[rgba(26,24,22,0.08)]",
      "transition-all duration-150",
      "disabled:opacity-50",
      "appearance-none cursor-pointer",
      className,
    )}
    {...props}
  />
));
Select.displayName = "Select";

export { Select };
