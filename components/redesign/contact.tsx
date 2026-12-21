"use client"

import { AnimatePresence, motion, useInView, type TargetAndTransition } from "framer-motion"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { MiruCameo } from "@/components/redesign/miru-cameo"

const ease: [number, number, number, number] = [0.25, 1, 0.5, 1]

type Status = { state: "idle" | "sending" | "sent" } | { state: "error"; message: string }

const pop = { type: "spring", stiffness: 300, damping: 18 } as const

// Miru reacts to the form: points at it, types while sending, cheers on success, ponders on error.
const miruPoses: Record<Status["state"], { src: string; width: number; play?: TargetAndTransition }> = {
  idle: { src: "/miru/pose-point.webp", width: 307 },
  sending: {
    src: "/miru/pose-laptop.webp",
    width: 297,
    play: { y: [0, -5, 0], transition: { y: { duration: 0.5, repeat: Infinity, ease: "easeInOut" }, default: pop } },
  },
  sent: {
    src: "/miru/pose-celebrate.webp",
    width: 314,
    play: { y: [0, -22, 0, -10, 0], transition: { y: { duration: 0.9, ease: "easeOut" }, default: pop } },
  },
  error: {
    src: "/miru/pose-thinking.webp",
    width: 279,
    play: { rotate: [0, -6, 6, -3, 0], transition: { rotate: { duration: 0.7 }, default: pop } },
  },
}

const THANKS_MS = 4000

export function ContactRedesign() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-120px" })
  const [status, setStatus] = useState<Status>({ state: "idle" })
  const pose = miruPoses[status.state]

  useEffect(() => {
    if (status.state !== "sent") return
    const t = setTimeout(() => setStatus({ state: "idle" }), THANKS_MS)
    return () => clearTimeout(t)
  }, [status])

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setStatus({ state: "sending" })
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || "Could not send right now. Please email me directly.")
      form.reset()
      setStatus({ state: "sent" })
    } catch (err) {
      setStatus({ state: "error", message: err instanceof Error ? err.message : "Something went wrong." })
    }
  }

  return (
    <section id="contact" ref={ref} className="py-28 md:py-40 px-6 md:px-10">
      <div className="max-w-[1200px] mx-auto">
        {/* Section marker */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, ease }}
          className="flex items-center gap-4 mb-16 md:mb-24"
        >
          <span className="text-[0.75rem] text-muted-foreground tracking-wider uppercase">
            05
          </span>
          <div className="separator flex-1" />
          <span className="text-[0.75rem] text-muted-foreground tracking-wider uppercase">
            Contact
          </span>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8">
          {/* Left: Big statement */}
          <div className="md:col-span-6">
            <motion.h2
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, ease, delay: 0.1 }}
              className="text-title font-heading font-semibold text-foreground"
            >
              Have a project in mind?
              <br />
              <span className="text-gradient">Let&apos;s make it real.</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, ease, delay: 0.2 }}
              className="mt-6 text-body-lg text-muted-foreground max-w-sm"
            >
              I&apos;m always interested in hearing about new projects and opportunities.
            </motion.p>
          </div>

          {/* Right: Contact form, Miru pointing at it from the gutter */}
          <div className="relative md:col-span-5 md:col-start-8">
            <MiruCameo
              id="contact"
              src={pose.src}
              width={pose.width}
              height={420}
              play={pose.play}
              from="left"
              className="hidden lg:block -left-[150px] top-6 w-[124px]"
            />
            <motion.form
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, ease, delay: 0.25 }}
              className="space-y-6"
              onSubmit={handleSubmit}
            >
              {/* Honeypot: hidden from people, filled by bots */}
              <input
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute -left-[9999px] w-px h-px opacity-0"
              />
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-[0.8rem] font-medium text-muted-foreground mb-2"
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  maxLength={100}
                  autoComplete="name"
                  placeholder="Your name"
                  className="w-full bg-transparent border-b border-border py-3 text-[0.925rem] text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors duration-300"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-[0.8rem] font-medium text-muted-foreground mb-2"
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  maxLength={200}
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="w-full bg-transparent border-b border-border py-3 text-[0.925rem] text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors duration-300"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-[0.8rem] font-medium text-muted-foreground mb-2"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  maxLength={3000}
                  placeholder="Tell me about your project..."
                  className="w-full bg-transparent border-b border-border py-3 text-[0.925rem] text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors duration-300 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={status.state === "sending"}
                className="group flex items-center gap-3 mt-4 text-[0.925rem] font-medium text-foreground hover:text-primary transition-colors duration-300 disabled:opacity-60 disabled:cursor-wait"
              >
                <span>{status.state === "sending" ? "Sending..." : "Send message"}</span>
                {status.state === "sending" ? (
                  // Dash "flies" out to the right while the request is in flight.
                  <span className="relative inline-block w-14 h-px overflow-hidden">
                    <motion.span
                      className="absolute inset-y-0 left-0 w-5 bg-current"
                      animate={{ x: ["-100%", "300%"] }}
                      transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
                    />
                  </span>
                ) : (
                  <span className="inline-block w-8 h-px bg-current transition-all duration-500 group-hover:w-14" />
                )}
              </button>

              <p role="status" aria-live="polite" className="min-h-[1.25rem] text-[0.825rem]">
                <AnimatePresence mode="wait">
                  {status.state === "sent" && (
                    <motion.span
                      key="sent"
                      className="inline-block text-primary"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6, transition: { duration: 0.4 } }}
                    >
                      Thanks! Your message is on its way.
                    </motion.span>
                  )}
                  {status.state === "error" && (
                    <motion.span key="error" className="inline-block text-destructive" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      {status.message}
                    </motion.span>
                  )}
                </AnimatePresence>
              </p>
            </motion.form>

            {/* Direct email */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={isInView ? { opacity: 1 } : {}}
              transition={{ duration: 0.6, ease, delay: 0.45 }}
              className="mt-10 pt-8 border-t border-border"
            >
              <p className="text-[0.825rem] text-muted-foreground">
                Or reach me directly at
              </p>
              <a
                href="mailto:nattapon.peadamrong@gmail.com"
                className="text-[0.925rem] text-foreground hover:text-primary transition-colors duration-300 mt-1 inline-block"
              >
                nattapon.peadamrong@gmail.com
              </a>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
