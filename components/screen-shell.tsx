import { cn } from "@/lib/utils"
import type { ReactNode } from "react"

export function ScreenShell({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <main className="relative flex min-h-dvh w-full justify-center overflow-hidden">
      {/* ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 h-64 w-64 rounded-full bg-secondary/15 blur-3xl"
      />
      <div
        className={cn(
          "relative z-10 flex min-h-dvh w-full max-w-md flex-col px-5 py-6",
          className,
        )}
      >
        {children}
      </div>
    </main>
  )
}
