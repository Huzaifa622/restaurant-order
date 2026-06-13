import { cn } from "@/lib/utils";
import { forwardRef } from "react";

const Textarea = forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "w-full px-[14px] py-3 text-sm rounded-[var(--r-md)]",
      "bg-[var(--surface)] border border-[var(--hairline-2)] text-[var(--fg)]",
      "placeholder:text-[var(--fg-4)]",
      "focus:outline-none focus:border-[var(--fg)] focus:ring-[3px] focus:ring-[rgba(26,24,22,0.08)]",
      "transition-all duration-150 resize-none",
      "disabled:opacity-50",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export { Textarea };
