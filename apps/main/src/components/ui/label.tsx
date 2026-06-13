import { cn } from "@/lib/utils";
import { forwardRef } from "react";

const Label = forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn(
      "block text-xs font-medium text-[var(--fg-2)] mb-1.5 tracking-[0.01em]",
      className,
    )}
    {...props}
  />
));
Label.displayName = "Label";

export { Label };
