"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"

/**
 * TopLoader — a thin emerald progress bar pinned to the top of the viewport that
 * animates during client-side navigation across every page. Mounted once in the
 * root layout. No external dependency.
 *
 * It starts on anchor clicks, programmatic navigations (history.pushState, used
 * by next/navigation's router.push/replace) and back/forward (popstate), then
 * completes when the pathname actually changes. A safety timeout guarantees it
 * never gets stuck if a navigation is aborted.
 */
const TRICKLE_MS = 300
const FADE_MS = 250
const SAFETY_MS = 10_000

export function TopLoader() {
  const pathname = usePathname()
  const [visible, setVisible] = useState(false)
  const [progress, setProgress] = useState(0)

  const trickle = useRef<ReturnType<typeof setInterval> | null>(null)
  const fade = useRef<ReturnType<typeof setTimeout> | null>(null)
  const safety = useRef<ReturnType<typeof setTimeout> | null>(null)
  const active = useRef(false)
  const firstRender = useRef(true)

  function clearTimers() {
    if (trickle.current) clearInterval(trickle.current)
    if (fade.current) clearTimeout(fade.current)
    if (safety.current) clearTimeout(safety.current)
    trickle.current = null
    fade.current = null
    safety.current = null
  }

  function start() {
    clearTimers()
    active.current = true
    setVisible(true)
    setProgress(8)
    trickle.current = setInterval(() => {
      setProgress((p) => (p >= 90 ? p : Math.min(90, p + (p < 40 ? 9 : p < 70 ? 4 : 1.5))))
    }, TRICKLE_MS)
    safety.current = setTimeout(finish, SAFETY_MS)
  }

  function finish() {
    if (!active.current) return
    active.current = false
    clearTimers()
    setProgress(100)
    fade.current = setTimeout(() => {
      setVisible(false)
      setProgress(0)
    }, FADE_MS)
  }

  // Complete when the route (pathname) changes. Skip the very first render.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    finish()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  // Start on navigations: anchor clicks, pushState (router.push/replace), back/forward.
  useEffect(() => {
    const isSamePage = (href: string) => {
      try {
        const next = new URL(href, window.location.href)
        return next.pathname === window.location.pathname && next.search === window.location.search
      } catch {
        return true
      }
    }

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const anchor = (e.target as HTMLElement | null)?.closest?.("a")
      if (!anchor) return
      const href = anchor.getAttribute("href")
      if (!href || anchor.target === "_blank" || anchor.hasAttribute("download")) return
      if (/^(#|mailto:|tel:|javascript:)/i.test(href)) return
      let url: URL
      try {
        url = new URL(href, window.location.href)
      } catch {
        return
      }
      if (url.origin !== window.location.origin || isSamePage(url.href)) return
      start()
    }

    document.addEventListener("click", onClick)

    const originalPushState = window.history.pushState.bind(window.history)
    window.history.pushState = (data, unused, url) => {
      if (url != null && !isSamePage(String(url))) start()
      return originalPushState(data, unused, url)
    }

    const onPopState = () => start()
    window.addEventListener("popstate", onPopState)

    return () => {
      document.removeEventListener("click", onClick)
      window.removeEventListener("popstate", onPopState)
      window.history.pushState = originalPushState
      clearTimers()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!visible) return null

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[9999] h-0.5">
      <div
        className="h-full rounded-r-full bg-primary transition-[width,opacity] duration-200 ease-out"
        style={{
          width: `${progress}%`,
          opacity: progress >= 100 ? 0 : 1,
          boxShadow: "0 0 10px var(--primary), 0 0 5px var(--primary)",
        }}
      />
    </div>
  )
}
