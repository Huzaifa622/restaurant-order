"use client";

import { ProgressProvider } from "@bprogress/next/app";

export function ProgressBar({ children }: { children: React.ReactNode }) {
  return (
    <ProgressProvider
      height="2px"
      color="var(--accent, #c05c38)"
      options={{ showSpinner: false }}
      shallowRouting
    >
      {children}
    </ProgressProvider>
  );
}
