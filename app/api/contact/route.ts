import { NextResponse } from "next/server"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 5

// shortcut: in-memory per-IP limit, per Worker isolate (resets often); use a Cloudflare rate-limit rule if spam shows up
const hits = new Map<string, number[]>()

function rateLimited(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > MAX_PER_WINDOW
}

export async function POST(req: Request) {
  const webhook = process.env.DISCORD_WEBHOOK_URL
  if (!webhook) {
    console.error("[contact] DISCORD_WEBHOOK_URL is not set")
    return NextResponse.json({ error: "Contact form is not configured." }, { status: 503 })
  }

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 })
  }

  // Honeypot: real visitors never see this field, so pretend success for bots.
  if (typeof body.company === "string" && body.company !== "") {
    return NextResponse.json({ ok: true })
  }

  const name = typeof body.name === "string" ? body.name.trim() : ""
  const email = typeof body.email === "string" ? body.email.trim() : ""
  const message = typeof body.message === "string" ? body.message.trim() : ""

  if (!name || name.length > 100) {
    return NextResponse.json({ error: "Please enter your name." }, { status: 400 })
  }
  if (!EMAIL_RE.test(email) || email.length > 200) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 })
  }
  if (!message || message.length > 3000) {
    return NextResponse.json({ error: "Message must be 1–3000 characters." }, { status: 400 })
  }

  const ip =
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "unknown"
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 })
  }

  const res = await fetch(webhook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: "Miruway Contact",
      // Visitor text must never ping @everyone or roles.
      allowed_mentions: { parse: [] },
      embeds: [
        {
          title: "New contact message",
          color: 0xa855f7,
          fields: [
            { name: "Name", value: name, inline: true },
            { name: "Email", value: email, inline: true },
            { name: "Message", value: message.slice(0, 1024) },
          ],
          // Embed field values cap at 1024 chars; the rest goes in the description.
          description: message.length > 1024 ? message.slice(1024) : undefined,
          timestamp: new Date().toISOString(),
        },
      ],
    }),
  }).catch((err) => {
    console.error("[contact] webhook request failed", err)
    return null
  })

  if (!res?.ok) {
    console.error("[contact] webhook returned", res?.status)
    return NextResponse.json({ error: "Could not send right now. Please email me directly." }, { status: 502 })
  }

  return NextResponse.json({ ok: true })
}
