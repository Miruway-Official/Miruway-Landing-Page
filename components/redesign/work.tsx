"use client"

import { motion, useInView } from "framer-motion"
import { useRef, useState } from "react"
import Image from "next/image"
import { MiruCameo } from "@/components/redesign/miru-cameo"

const ease: [number, number, number, number] = [0.25, 1, 0.5, 1]

interface Project {
  id: number
  title: string
  category: string
  description: string
  image?: string
  tags: string[]
  year: string
  url?: string
  github?: string
}

// image: real screenshot in public/work/; rows without one show no hover preview
const projects: Project[] = [
  {
    id: 7,
    title: "E-commerce Order Bot",
    category: "Automation / Telegram Bot",
    description: "Telegram bot that pulls online-store orders, matches each item to a supplier catalog, places the order, checks payment slips and syncs tracking back to the store.",
    tags: ["Python", "Telegram Bot", "Shopify API"],
    year: "2026",
  },
  {
    id: 8,
    title: "LINE AI Stock Tracker",
    category: "AI / LINE Bot",
    description: "Staff report roasting and sales in plain LINE messages; AI turns them into structured rows in Google Sheets that feed a live Looker Studio stock dashboard.",
    tags: ["LINE Messaging API", "AI", "Google Sheets"],
    year: "2026",
  },
  {
    id: 1,
    title: "Oligio AR",
    category: "Web AR / Campaign",
    description: "Web AR image-tracking experience with marker-based image tracking and lead generation for Oligio's marketing campaign.",
    tags: ["Vite", "React", "Web AR"],
    year: "2026",
  },
  {
    id: 2,
    title: "WonTech Dashboard",
    category: "Admin Panel",
    description: "Staff and superadmin panel for coupon registration, QR code verification, and redemption tracking across campaign locations.",
    // image: "/work/oligio-dashboard.png",
    tags: ["Next.js", "Supabase", "TypeScript"],
    year: "2026",
  },
  {
    id: 3,
    title: "Oligio API For Campaign",
    category: "REST API / Backend",
    description: "REST API backend powering the Oligio campaign platform — coupon lifecycle, verification logic, and PostgreSQL persistence.",
    tags: ["Elysia", "Bun", "Drizzle ORM", "Supabase"],
    year: "2026",
  },
  {
    id: 4,
    title: "PL Platform",
    category: "Service Platform",
    description: "Full-stack automotive service platform with LINE LIFF frontend and .NET Clean Architecture backend, deployed on Docker + Kubernetes.",
    tags: [".NET", "LINE LIFF", "Kubernetes"],
    year: "2025",
  },
  {
    id: 5,
    title: "Miruway Shop",
    category: "E-Commerce",
    description: "E-commerce platform for game top-ups, streaming subscriptions, and premium IDs — built with a Mystic Luxury neon/gold aesthetic.",
    tags: ["Next.js 15", "Framer Motion", "Go Fiber"],
    year: "2025",
  },
  // {
  //   id: 6,
  //   title: "Coup Online",
  //   category: "Multiplayer Game",
  //   description: "Real-time online multiplayer card game with live game state, player rooms, and competitive gameplay.",
  //   tags: ["Next.js 14", "Real-time", "TypeScript"],
  //   year: "2024",
  //   github: "https://github.com/Miruway-Official/Miruway-Bordgame-Coup",
  // },
]

function ProjectRow({ project, index }: { project: Project; index: number }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-80px" })
  const [isHovered, setIsHovered] = useState(false)

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease, delay: index * 0.08 }}
    >
      <a
        href={project.url ?? (project.github ?? "#")}
        target={project.url || project.github ? "_blank" : undefined}
        rel={project.url || project.github ? "noopener noreferrer" : undefined}
        className="group block py-8 md:py-10 border-b border-border"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-0">
          {/* Title + live indicator */}
          <div className="md:flex-1 flex items-center gap-3">
            <h3 className="font-heading text-xl md:text-2xl font-semibold text-foreground group-hover:text-[#A855F7] transition-colors duration-400">
              {project.title}
            </h3>
            {project.url && (
              <span className="hidden md:inline-flex items-center gap-1 text-[0.7rem] text-[#A855F7] border border-[#A855F7]/30 px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <span className="w-1.5 h-1.5 rounded-full bg-[#A855F7] animate-pulse" />
                Live
              </span>
            )}
          </div>

          {/* Category */}
          <div className="md:w-[200px]">
            <span className="text-[0.825rem] text-muted-foreground">
              {project.category}
            </span>
          </div>

          {/* Tags */}
          <div className="md:w-[240px] flex gap-2 flex-wrap">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="text-[0.75rem] text-muted-foreground px-2.5 py-1 border border-border rounded-sm"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Year */}
          <div className="md:w-[60px] text-right">
            <span className="text-[0.825rem] text-muted-foreground">
              {project.year}
            </span>
          </div>
        </div>

        {/* Hover image preview */}
        {project.image && (
        <motion.div
          className="overflow-hidden mt-4 md:mt-0 md:absolute md:right-[140px] md:top-1/2 md:-translate-y-1/2 pointer-events-none z-20"
          initial={false}
          animate={{
            opacity: isHovered ? 1 : 0,
            scale: isHovered ? 1 : 0.95,
          }}
          transition={{ duration: 0.35, ease }}
          style={{ display: isHovered ? "block" : "none" }}
        >
          <div className="hidden md:block relative w-[280px] h-[180px] rounded overflow-hidden">
            <Image
              src={project.image}
              alt={project.title}
              fill
              className="object-cover"
              sizes="280px"
            />
          </div>
        </motion.div>
        )}
      </a>
    </motion.div>
  )
}

export function WorkRedesign() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-120px" })

  return (
    <section id="work" ref={ref} className="py-28 md:py-40 px-6 md:px-10">
      <div className="max-w-[1200px] mx-auto">
        {/* Section marker */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, ease }}
          className="flex items-center gap-4 mb-16 md:mb-24"
        >
          <span className="text-[0.75rem] text-muted-foreground tracking-wider uppercase">
            03
          </span>
          <div className="separator flex-1" />
          <span className="text-[0.75rem] text-muted-foreground tracking-wider uppercase">
            Work
          </span>
        </motion.div>

        {/* Heading */}
        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease, delay: 0.1 }}
          className="text-title font-heading font-semibold text-foreground mb-16 max-w-lg"
        >
          Selected projects I&apos;ve brought to life.
        </motion.h2>

        {/* Project list */}
        <div className="relative border-t border-border">
          <MiruCameo
            id="work"
            src="/miru/pose-thumbsup.webp"
            width={291}
            height={420}
            className="z-10 hidden md:block right-10 bottom-[calc(100%-6px)] w-[124px]"
          />
          {projects.map((project, i) => (
            <ProjectRow key={project.id} project={project} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
