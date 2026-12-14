"use client"

import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion"
import { useRef, type ReactNode } from "react"
import { MiruCameo } from "@/components/redesign/miru-cameo"

const ease: [number, number, number, number] = [0.25, 1, 0.5, 1]

type Demo = (props: { progress: MotionValue<number> }) => ReactNode

/** Fades and lifts its children in as `progress` moves through [at, at + 0.12]. Scrolling back reverses it. */
function Step({
  progress,
  at,
  children,
  className,
  from = 10,
}: {
  progress: MotionValue<number>
  at: number
  children: ReactNode
  className?: string
  from?: number
}) {
  const opacity = useTransform(progress, [at, at + 0.12], [0, 1])
  const y = useTransform(progress, [at, at + 0.12], [from, 0])
  return (
    <motion.div style={{ opacity, y }} className={className}>
      {children}
    </motion.div>
  )
}

function Check() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5 text-primary" fill="none" aria-hidden="true">
      <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/* ---------- Automation: one order moving through three systems ---------- */

const runLog = [
  { time: "09:41:02", system: "Shopify", event: "New order #1042 · 2 items" },
  { time: "09:41:03", system: "Telegram", event: "Sent to the team for approval" },
  { time: "09:41:40", system: "LnwShop", event: "Order placed with supplier" },
  { time: "09:58:15", system: "Shopify", event: "Tracking TH8812 synced, customer notified" },
]

const AutomationDemo: Demo = ({ progress }) => {
  const fill = useTransform(progress, [0.1, 0.85], [0, 1])
  return (
    <div className="relative">
      {/* Timeline rail that fills as the order moves */}
      <div className="absolute left-[5px] top-2 bottom-2 w-px bg-border" />
      <motion.div
        style={{ scaleY: fill }}
        className="absolute left-[5px] top-2 bottom-2 w-px bg-primary origin-top"
      />
      <ol className="space-y-5">
        {runLog.map((row, i) => (
          <Step key={row.time} progress={progress} at={0.1 + i * 0.18} from={6}>
            <li className="relative pl-7">
              <span className="absolute left-0 top-1.5 size-[11px] rounded-full border border-primary bg-background" />
              <div className="flex items-baseline gap-3 text-[0.75rem] text-muted-foreground tabular-nums">
                <span>{row.time}</span>
                <span className="text-foreground/80">{row.system}</span>
              </div>
              <p className="text-[0.925rem] text-foreground mt-0.5">{row.event}</p>
            </li>
          </Step>
        ))}
      </ol>
    </div>
  )
}

/* ---------- AI: a payment slip read into structured fields ---------- */

const fields = [
  { key: "Bank", value: "KBank" },
  { key: "Amount", value: "1,250.00 THB" },
  { key: "Paid at", value: "05 Dec, 14:22" },
  { key: "Ref", value: "015340142218" },
]

const AIDemo: Demo = ({ progress }) => {
  // Scan line sweeps the slip, then fields arrive one by one
  const scanY = useTransform(progress, [0.1, 0.45], ["0%", "100%"])
  const scanOpacity = useTransform(progress, [0.1, 0.15, 0.42, 0.47], [0, 1, 1, 0])
  return (
    <div className="grid grid-cols-[minmax(0,104px)_minmax(0,1fr)] sm:grid-cols-[minmax(0,170px)_minmax(0,1fr)] gap-4 sm:gap-10 items-center">
      {/* Slip */}
      <div className="relative aspect-[4/5] rounded-md bg-[oklch(94%_0.01_290)] p-3 sm:p-4 overflow-hidden">
        <div className="h-2 w-12 rounded-full bg-[oklch(60%_0.14_150)]" />
        <div className="mt-4 space-y-2">
          <div className="h-1.5 w-4/5 rounded-full bg-black/15" />
          <div className="h-1.5 w-3/5 rounded-full bg-black/15" />
        </div>
        <div className="mt-4 sm:mt-5 text-[0.85rem] sm:text-[1.1rem] font-heading font-semibold text-[oklch(20%_0.02_290)] tabular-nums">
          1,250.00
        </div>
        <div className="mt-4 space-y-2">
          <div className="h-1.5 w-full rounded-full bg-black/10" />
          <div className="h-1.5 w-2/3 rounded-full bg-black/10" />
          <div className="h-1.5 w-3/4 rounded-full bg-black/10" />
        </div>
        <motion.div
          style={{ top: scanY, opacity: scanOpacity }}
          className="absolute inset-x-0 h-8 -translate-y-1/2 bg-gradient-to-b from-transparent via-primary/35 to-transparent"
        />
      </div>

      {/* Extracted */}
      <dl className="space-y-3">
        {fields.map((f, i) => (
          <Step key={f.key} progress={progress} at={0.3 + i * 0.1} from={6}>
            <div className="flex items-baseline justify-between gap-3 border-b border-border pb-2">
              <dt className="text-[0.75rem] text-muted-foreground">{f.key}</dt>
              <dd className="text-[0.8rem] sm:text-[0.875rem] text-foreground tabular-nums text-right whitespace-nowrap">{f.value}</dd>
            </div>
          </Step>
        ))}
        <Step progress={progress} at={0.72} from={6}>
          <div className="flex items-center gap-2 pt-1 text-[0.8rem] text-primary">
            <Check /> Matched to order #1042
          </div>
        </Step>
      </dl>
    </div>
  )
}

/* ---------- Chatbots: a customer orders through LINE ---------- */

const chat = [
  { bot: false, text: "Is the indoor cat food 2kg in stock?" },
  { bot: true, text: "Yes, 890 THB, 14 in stock. Want me to add it?" },
  { bot: false, text: "2 bags please" },
  { bot: true, text: "Order #1043 created. Here's your payment link." },
]

const ChatDemo: Demo = ({ progress }) => (
  <div className="space-y-2.5">
    {chat.map((m, i) => (
      <Step
        key={m.text}
        progress={progress}
        at={0.1 + i * 0.17}
        className={m.bot ? "flex justify-start" : "flex justify-end"}
      >
        <p
          className={`max-w-[80%] px-3.5 py-2 text-[0.875rem] leading-snug rounded-2xl ${
            m.bot
              ? "rounded-bl-sm bg-secondary text-foreground"
              : "rounded-br-sm bg-primary text-primary-foreground"
          }`}
        >
          {m.text}
        </p>
      </Step>
    ))}
  </div>
)

const services: { title: string; description: string; tools: string[]; Demo: Demo; caption: string }[] = [
  {
    title: "Automation",
    description:
      "Connect the tools you already use so orders, payments, stock and reports move on their own instead of by copy-paste.",
    tools: ["Make", "Google Apps Script", "Webhooks", "Scheduled jobs", "REST APIs"],
    Demo: AutomationDemo,
    caption: "One order, three systems, no copy-paste",
  },
  {
    title: "AI Integration",
    description:
      "Put AI where the manual work is: reading payment slips, parsing chat messages, matching products and summarising data.",
    tools: ["LLM APIs", "OCR", "Prompt design", "Structured output"],
    Demo: AIDemo,
    caption: "A payment slip read and matched to its order",
  },
  {
    title: "Chatbots",
    description:
      "LINE, Telegram and Discord bots that take orders, answer customers and alert your team the moment something needs a human.",
    tools: ["LINE Messaging API", "LINE LIFF", "Telegram Bot API", "Discord"],
    Demo: ChatDemo,
    caption: "A customer orders without leaving LINE",
  },
]

function ServiceRow({
  service,
  isInView,
  index,
  reduceMotion,
}: {
  service: (typeof services)[number]
  isInView: boolean
  index: number
  reduceMotion: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  // 0 as the demo enters the bottom of the screen, 1 once it reaches the middle: the demo plays as you scroll
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "center 0.5"] })
  const built = useMotionValue(1)
  const { Demo } = service

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease, delay: 0.2 + index * 0.1 }}
      className="group grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-8 py-12 md:py-16 border-b border-border"
    >
      <div className="md:col-span-5">
        <h3 className="font-heading text-2xl md:text-3xl font-semibold text-foreground group-hover:text-primary transition-colors duration-400">
          {service.title}
        </h3>
        <p className="mt-4 text-[0.975rem] text-muted-foreground leading-relaxed max-w-[42ch]">
          {service.description}
        </p>
        <p className="mt-6 text-[0.8rem] text-muted-foreground">
          {service.tools.join("  ·  ")}
        </p>
      </div>

      <figure ref={ref} className="md:col-span-6 md:col-start-7">
        <div className="rounded-lg border border-border bg-card p-5 sm:p-8">
          <Demo progress={reduceMotion ? built : scrollYProgress} />
        </div>
        <figcaption className="mt-3 text-[0.75rem] text-muted-foreground">{service.caption}</figcaption>
      </figure>
    </motion.article>
  )
}

export function ServicesRedesign() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-120px" })
  const reduceMotion = useReducedMotion() ?? false

  return (
    <section id="services" ref={ref} className="py-28 md:py-40 px-6 md:px-10">
      <div className="max-w-[1200px] mx-auto">
        {/* Section marker */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, ease }}
          className="flex items-center gap-4 mb-16 md:mb-24"
        >
          <span className="text-[0.75rem] text-muted-foreground tracking-wider uppercase">02</span>
          <div className="separator flex-1" />
          <span className="text-[0.75rem] text-muted-foreground tracking-wider uppercase">Services</span>
        </motion.div>

        <div className="relative">
          <motion.h2
            initial={{ opacity: 0, y: 40 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, ease, delay: 0.1 }}
            className="text-title font-heading font-semibold text-foreground mb-16 max-w-xl"
          >
            Automation, AI and bots that take work off your plate.
          </motion.h2>
          {/* Miru pondering, feet on the list's top rule */}
          <MiruCameo
            id="services"
            src="/miru/pose-thinking.webp"
            width={279}
            height={420}
            from="right"
            className="hidden md:block right-4 -bottom-16 w-[120px] lg:right-12 lg:w-[150px]"
          />
        </div>

        <div className="border-t border-border">
          {services.map((s, i) => (
            <ServiceRow key={s.title} service={s} index={i} isInView={isInView} reduceMotion={reduceMotion} />
          ))}
        </div>
      </div>
    </section>
  )
}
