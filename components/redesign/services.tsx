"use client"

import dynamic from "next/dynamic"
import { motion, useInView, useMotionValue, useReducedMotion, useScroll } from "framer-motion"
import { useRef, type MouseEvent } from "react"

const ServicesNetwork = dynamic(() => import("./services-network"), { ssr: false })
const CardView = dynamic(() => import("./services-cards-3d").then((m) => m.CardView), { ssr: false })
const CardsStage = dynamic(() => import("./services-cards-3d").then((m) => m.CardsStage), { ssr: false })

const ease: [number, number, number, number] = [0.25, 1, 0.5, 1]

const services = [
  {
    title: "Automation",
    description:
      "Connect the tools you already use so orders, payments, stock and reports move on their own instead of by copy-paste.",
    tools: ["Make", "Google Apps Script", "Webhooks", "Scheduled jobs", "REST APIs"],
  },
  {
    title: "AI Integration",
    description:
      "Put AI where the manual work is: reading payment slips, parsing chat messages, matching products and summarising data.",
    tools: ["LLM APIs", "OCR", "Prompt design", "Structured output"],
  },
  {
    title: "Chatbots",
    description:
      "LINE, Telegram and Discord bots that take orders, answer customers and alert your team the moment something needs a human.",
    tools: ["LINE Messaging API", "LINE LIFF", "Telegram Bot API", "Discord"],
  },
]

// Cursor-following spotlight: position goes into CSS vars, no re-render
function trackSpotlight(e: MouseEvent<HTMLDivElement>) {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`)
}

function ServiceCard({
  service,
  index,
  isInView,
  reduceMotion,
}: {
  service: (typeof services)[number]
  index: number
  isInView: boolean
  reduceMotion: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  // 0 when the card enters at the bottom of the viewport, 1 when it leaves at the top
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const builtState = useMotionValue(0.5)

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease, delay: 0.3 + index * 0.12 }}
      whileHover={reduceMotion ? undefined : { y: -6 }}
      onMouseMove={trackSpotlight}
      className="group relative overflow-hidden rounded-lg border border-border bg-background/40 backdrop-blur-sm transition-colors duration-500 hover:border-[#A855F7]/50"
    >
      {/* Spotlight */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(320px circle at var(--mx, 50%) var(--my, 50%), rgba(168,85,247,0.16), transparent 70%)",
        }}
      />

      {/* 3D scene slot, scrubbed by scroll (static built state for reduced motion) */}
      <div className="relative h-48 md:h-52 border-b border-border">
        <CardView
          index={index}
          progress={reduceMotion ? builtState : scrollYProgress}
          className="absolute inset-0"
        />
        <span className="absolute top-4 right-5 text-[0.75rem] text-muted-foreground tracking-wider">
          0{index + 1}
        </span>
      </div>

      <div className="relative p-8">
        <h3 className="font-heading text-xl md:text-2xl font-semibold text-foreground mb-4 group-hover:text-[#A855F7] transition-colors duration-400">
          {service.title}
        </h3>
        <p className="text-[0.925rem] text-muted-foreground leading-relaxed mb-6">
          {service.description}
        </p>
        <div className="flex flex-wrap gap-2">
          {service.tools.map((tool) => (
            <span
              key={tool}
              className="text-[0.75rem] text-muted-foreground px-2.5 py-1 border border-border rounded-sm"
            >
              {tool}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

export function ServicesRedesign() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-120px" })
  const isOnScreen = useInView(ref, { margin: "100px" })
  const reduceMotion = useReducedMotion() ?? false

  return (
    <section id="services" ref={ref} className="relative py-28 md:py-40 px-6 md:px-10">
      <div className="max-w-[1200px] mx-auto">
        {/* Section marker */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, ease }}
          className="flex items-center gap-4 mb-16 md:mb-24"
        >
          <span className="text-[0.75rem] text-muted-foreground tracking-wider uppercase">
            02
          </span>
          <div className="separator flex-1" />
          <span className="text-[0.75rem] text-muted-foreground tracking-wider uppercase">
            Services
          </span>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 40 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, ease, delay: 0.1 }}
            className="md:col-span-7 text-title font-heading font-semibold text-foreground max-w-xl"
          >
            Automation, AI and bots that take work off your plate.
          </motion.h2>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 1.2, ease, delay: 0.2 }}
            className="md:col-span-5 h-[260px] md:h-[340px]"
            aria-hidden="true"
          >
            <ServicesNetwork active={isOnScreen} animate={!reduceMotion} />
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {services.map((s, i) => (
            <ServiceCard key={s.title} service={s} index={i} isInView={isInView} reduceMotion={reduceMotion} />
          ))}
        </div>
      </div>

      {/* Shared canvas that draws every card's scene into its slot */}
      {/* Viewport-sized and fixed: the framebuffer stays screen-sized however tall the section is.
          Hidden off-screen so the last drawn frame never lingers over other sections. */}
      <div
        className="pointer-events-none fixed inset-0 z-10"
        style={{ visibility: isOnScreen ? "visible" : "hidden" }}
        aria-hidden="true"
      >
        <CardsStage active={isOnScreen} />
      </div>
    </section>
  )
}
