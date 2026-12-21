"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { X } from "lucide-react"
import { useCameoActive } from "@/lib/miru-presence"

type SectionId = "about" | "services" | "work" | "open-source" | "contact"

const SECTIONS: SectionId[] = ["about", "services", "work", "open-source", "contact"]

const ART = {
  happy: { src: "/miru/bust-happy.webp", width: 331, height: 320 },
  thumbs: { src: "/miru/bust-thumbs.webp", width: 383, height: 320 },
  wave: { src: "/miru/bust-wave.webp", width: 386, height: 320 },
}

const ART_FOR: Record<SectionId, keyof typeof ART> = {
  about: "happy",
  services: "wave",
  work: "thumbs",
  "open-source": "wave",
  contact: "wave",
}

const LINES: Record<SectionId, string> = {
  about: "Hi, I'm Miru!",
  services: "We automate the boring parts.",
  work: "Real projects, real clients.",
  "open-source": "Peek at the code on GitHub.",
  contact: "Got a project? Let's talk.",
}

const DISMISS_KEY = "miru-dismissed"

// sessionStorage throws when the browser blocks site data; a decorative mascot must not take the page down
function readDismissed(): boolean {
  if (typeof window === "undefined") return false
  try {
    return sessionStorage.getItem(DISMISS_KEY) === "1"
  } catch {
    return false
  }
}

/** Miru in the bottom-right corner: changes expression per section, says a line when clicked. */
export function MiruCompanion() {
  const reduceMotion = useReducedMotion() ?? false
  const cameoActive = useCameoActive()
  const [heroGone, setHeroGone] = useState(false)
  const [footerInView, setFooterInView] = useState(false)
  const [section, setSection] = useState<SectionId>("about")
  const [typing, setTyping] = useState(false)
  // Read lazily: on the server and on first paint Miru is hidden anyway (hero in view).
  const [dismissed, setDismissed] = useState(() => readDismissed())
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const hero = document.getElementById("hero")
    const heroObserver = new IntersectionObserver(([entry]) => setHeroGone(!entry.isIntersecting))
    if (hero) heroObserver.observe(hero)
    // the footer's links sit in Miru's corner, so she leaves when it scrolls in
    const footer = document.querySelector("footer")
    const footerObserver = new IntersectionObserver(([entry]) => setFooterInView(entry.isIntersecting))
    if (footer) footerObserver.observe(footer)

    // the section crossing the middle of the viewport is the current one
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setSection(entry.target.id as SectionId)
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    )
    for (const id of SECTIONS) {
      const el = document.getElementById(id)
      if (el) sectionObserver.observe(el)
    }

    // step aside while someone types: on phones the keyboard leaves no room for her
    const isField = (t: EventTarget | null) => t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement
    const onFocusIn = (e: FocusEvent) => setTyping(isField(e.target))
    const onFocusOut = () => setTyping(false)
    document.addEventListener("focusin", onFocusIn)
    document.addEventListener("focusout", onFocusOut)

    return () => {
      heroObserver.disconnect()
      footerObserver.disconnect()
      sectionObserver.disconnect()
      document.removeEventListener("focusin", onFocusIn)
      document.removeEventListener("focusout", onFocusOut)
    }
  }, [])

  const visible = heroGone && !footerInView && !cameoActive && !typing && !dismissed
  const art = ART[ART_FOR[section]]
  const spring = reduceMotion ? { duration: 0 } : { type: "spring" as const, stiffness: 260, damping: 20 }

  const dismiss = () => {
    try {
      sessionStorage.setItem(DISMISS_KEY, "1")
    } catch {
      // storage blocked: the dismissal still holds until the page is reloaded
    }
    setDismissed(true)
  }

  return (
    <AnimatePresence onExitComplete={() => setOpen(false)}>
      {visible && (
        <motion.aside
          key="miru"
          aria-label="Miru"
          initial={{ opacity: 0, y: reduceMotion ? 0 : 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduceMotion ? 0 : 40 }}
          transition={spring}
          className="fixed bottom-0 right-3 z-40 flex flex-col items-end md:right-6"
        >
          <AnimatePresence>
            {open && (
              <motion.div
                id="miru-bubble"
                role="status"
                initial={{ opacity: 0, y: 8, scale: reduceMotion ? 1 : 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8 }}
                transition={spring}
                style={{ transformOrigin: "bottom right" }}
                className="relative mb-2 mr-2 flex max-w-[15rem] items-start gap-3 rounded-2xl rounded-br-md bg-foreground py-3 pl-4 pr-2 text-[0.875rem] leading-snug text-background shadow-[0_10px_30px_-10px_rgb(0_0_0/0.7)]"
              >
                <span className="pt-0.5">{LINES[section]}</span>
                <button
                  type="button"
                  onClick={dismiss}
                  aria-label="Hide Miru"
                  className="shrink-0 rounded-full p-1 text-background/60 transition-colors hover:bg-background/10 hover:text-background focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="miru-bubble"
            aria-label="Say hi to Miru"
            className="group relative block w-[76px] rounded-t-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary md:w-[118px]"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={art.src}
                initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={spring}
                className="origin-bottom transition-transform duration-300 ease-out group-hover:-translate-y-1"
              >
                <Image src={art.src} width={art.width} height={art.height} sizes="(min-width: 768px) 118px, 76px" alt="" draggable={false} className="h-auto w-full" />
              </motion.div>
            </AnimatePresence>
          </button>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
