"use client"

import { useEffect, useState } from "react"

/**
 * ScrollProgress — a thin bar pinned to the top of the viewport that fills
 * left→right as the page is scrolled, replacing the native scrollbar's job of
 * showing reading position. Mounted once in the root layout so it applies to
 * every page. No external dependency.
 *
 * The fill starts with a gold edge (then transitions to emerald) so it stays
 * visible on both the dark/green landing and the light app pages.
 */
export function ScrollProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let frame = 0

    const update = () => {
      const el = document.documentElement
      const scrollable = el.scrollHeight - el.clientHeight
      const pct = scrollable > 0 ? (el.scrollTop / scrollable) * 100 : 0
      setProgress(Math.min(100, Math.max(0, pct)))
    }

    const onScrollOrResize = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", onScrollOrResize, { passive: true })
    window.addEventListener("resize", onScrollOrResize)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScrollOrResize)
      window.removeEventListener("resize", onScrollOrResize)
    }
  }, [])

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[9999] h-[3px]">
      <div
        className="h-full rounded-r-full"
        style={{
          width: `${progress}%`,
          background: "linear-gradient(90deg, #E0B457, var(--primary))",
          boxShadow: "0 0 8px rgba(224, 180, 87, 0.65)",
        }}
      />
    </div>
  )
}
