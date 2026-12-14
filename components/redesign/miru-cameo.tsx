"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"
import { motion, useInView, useReducedMotion } from "framer-motion"
import { cn } from "@/lib/utils"
import { setCameoVisible } from "@/lib/miru-presence"

type MiruCameoProps = {
  id: string
  src: string
  width: number
  height: number
  /** Positioning (absolute offsets, width, breakpoints). The parent must be `relative`. */
  className?: string
  /** Edge Miru slides in from. */
  from?: "left" | "right" | "bottom"
}

const offsets = { left: { x: -24 }, right: { x: 24 }, bottom: { y: 24 } }

/** Decorative Miru that pops into a section when it scrolls into view. */
export function MiruCameo({ id, src, width, height, className, from = "bottom" }: MiruCameoProps) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.4 })
  const reduceMotion = useReducedMotion() ?? false

  useEffect(() => {
    setCameoVisible(id, inView)
    return () => setCameoVisible(id, false)
  }, [id, inView])

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      initial={false}
      animate={inView ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, ...offsets[from] }}
      transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 220, damping: 18, mass: 0.8 }}
      className={cn("pointer-events-none absolute select-none", className)}
    >
      <Image src={src} width={width} height={height} sizes="150px" alt="" draggable={false} className="h-auto w-full" />
    </motion.div>
  )
}
