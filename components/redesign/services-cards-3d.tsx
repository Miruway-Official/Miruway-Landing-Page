"use client"

import { useEffect, useMemo, useRef } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { PerspectiveCamera, RoundedBox, View } from "@react-three/drei"
import type { MotionValue } from "framer-motion"
import * as THREE from "three"

const PURPLE = "#A855F7"
const LILAC = "#E9D5FF"
const { clamp, damp, lerp, smoothstep } = THREE.MathUtils

/**
 * Scenes are scrubbed by scroll: `progress` goes 0 → 1 while the card travels
 * from the bottom of the viewport to the top. ~0.5 = card centred = scene fully built.
 * Scrolling back up plays it in reverse.
 */
type SceneProps = { progress: MotionValue<number> }

// Phones get fewer points and a lower pixel ratio: GPU fill rate is the bottleneck there
const isMobile = () => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches

/**
 * Damped copy of the scroll value so the scene glides instead of jumping with each wheel tick.
 * The canvas runs frameloop="demand": a scroll change requests a frame, and frames keep coming
 * only until the damped value catches up, so a still page costs no GPU work.
 */
function useSmoothProgress(progress: MotionValue<number>) {
  const value = useRef(progress.get())
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => progress.on("change", () => invalidate()), [progress, invalidate])
  useFrame((_, delta) => {
    const target = progress.get()
    value.current = damp(value.current, target, 6, delta)
    if (Math.abs(target - value.current) > 0.0005) invalidate()
    else value.current = target
  })
  return value
}

function SceneRig({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 4.2]} fov={40} />
      <ambientLight intensity={0.5} />
      <pointLight position={[2, 3, 4]} intensity={30} color="#ffffff" />
      <pointLight position={[-3, -2, 2]} intensity={15} color={PURPLE} />
      {children}
    </>
  )
}

/* ---------- 01 Automation: a packet runs the pipeline, each station lights up as it passes ---------- */

const STATIONS = [-1.3, 0, 1.3]

function AutomationScene({ progress }: SceneProps) {
  const p = useSmoothProgress(progress)
  const group = useRef<THREE.Group>(null)
  const packet = useRef<THREE.Mesh>(null)
  const stations = useRef<(THREE.Mesh | null)[]>([])
  const rings = useRef<(THREE.Mesh | null)[]>([])

  useFrame(() => {
    const t = p.current
    const run = smoothstep(t, 0.12, 0.5)
    const x = lerp(-1.9, 1.9, run)

    if (group.current) group.current.rotation.set(0.35 - t * 0.3, -0.5 + t * 1.0, 0)
    if (packet.current) {
      packet.current.position.x = x
      packet.current.position.y = Math.sin(run * Math.PI * 3) * 0.12
      packet.current.rotation.set(t * 8, t * 10, 0)
    }
    STATIONS.forEach((sx, i) => {
      // A station stays lit once the packet has reached it
      const lit = smoothstep(x, sx - 0.35, sx + 0.05)
      const m = stations.current[i]
      if (m) {
        const mat = m.material as THREE.MeshStandardMaterial
        mat.emissiveIntensity = lit * 0.7
        m.scale.setScalar(1 + lit * 0.12)
      }
      const r = rings.current[i]
      if (r) r.rotation.z = t * Math.PI * (i % 2 ? -4 : 4)
    })
  })

  return (
    <SceneRig>
      <group ref={group}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 3.2, 8]} />
          <meshBasicMaterial color={PURPLE} transparent opacity={0.35} />
        </mesh>
        {STATIONS.map((sx, i) => (
          <group key={sx} position={[sx, 0, 0]}>
            <RoundedBox
              ref={(m: THREE.Mesh | null) => { stations.current[i] = m }}
              args={[0.5, 0.5, 0.5]}
              radius={0.08}
              smoothness={4}
            >
              <meshStandardMaterial color="#1a1028" emissive={PURPLE} emissiveIntensity={0} roughness={0.35} metalness={0.4} />
            </RoundedBox>
            <mesh ref={(m) => { rings.current[i] = m }}>
              <torusGeometry args={[0.48, 0.015, 8, 48, Math.PI * 1.5]} />
              <meshBasicMaterial color={LILAC} transparent opacity={0.6} />
            </mesh>
          </group>
        ))}
        <mesh ref={packet}>
          <boxGeometry args={[0.18, 0.18, 0.18]} />
          <meshStandardMaterial color={LILAC} emissive={LILAC} emissiveIntensity={1.2} />
        </mesh>
      </group>
    </SceneRig>
  )
}

/* ---------- 02 AI: scattered data points converge into a structured sphere ---------- */

const POINT_COUNT = 700
const POINT_COUNT_MOBILE = 350

// Seeded PRNG: render must stay pure, and the cloud should look the same every visit
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function AIScene({ progress }: SceneProps) {
  const p = useSmoothProgress(progress)
  const points = useRef<THREE.Points>(null)
  const core = useRef<THREE.Mesh>(null)

  const { scattered, target, positions } = useMemo(() => {
    const rand = mulberry32(42)
    const count = isMobile() ? POINT_COUNT_MOBILE : POINT_COUNT
    const scattered = new Float32Array(count * 3)
    const target = new Float32Array(count * 3)
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < count; i++) {
      scattered[i * 3] = (rand() - 0.5) * 6
      scattered[i * 3 + 1] = (rand() - 0.5) * 3.5
      scattered[i * 3 + 2] = (rand() - 0.5) * 3
      const y = 1 - (i / (count - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      target[i * 3] = Math.cos(golden * i) * r * 1.05
      target[i * 3 + 1] = y * 1.05
      target[i * 3 + 2] = Math.sin(golden * i) * r * 1.05
    }
    return { scattered, target, positions: scattered.slice() }
  }, [])

  const lastOrder = useRef(-1)

  useFrame(() => {
    const t = p.current
    const order = smoothstep(t, 0.1, 0.55)
    const pts = points.current
    // Skip the per-point rewrite once the cloud has fully formed (or not started)
    if (pts && order !== lastOrder.current) {
      lastOrder.current = order
      const attr = pts.geometry.attributes.position as THREE.BufferAttribute
      const arr = attr.array as Float32Array
      for (let i = 0; i < arr.length; i++) arr[i] = lerp(scattered[i], target[i], order)
      attr.needsUpdate = true
      ;(pts.material as THREE.PointsMaterial).opacity = 0.3 + order * 0.5
    }
    if (pts) pts.rotation.set(0.3, t * Math.PI * 1.5, 0)
    if (core.current) {
      const s = smoothstep(t, 0.4, 0.6)
      core.current.scale.setScalar(Math.max(s, 0.001) * 0.45)
      core.current.rotation.set(t * 4, t * 6, 0)
    }
  })

  return (
    <SceneRig>
      <points ref={points}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial color={PURPLE} size={0.022} sizeAttenuation transparent depthWrite={false} />
      </points>
      <mesh ref={core}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={LILAC} emissive={PURPLE} emissiveIntensity={0.8} wireframe />
      </mesh>
    </SceneRig>
  )
}

/* ---------- 03 Chatbots: a conversation builds up one bubble at a time ---------- */

const BUBBLES = [
  { x: -0.45, y: 0.72, w: 1.5, bot: false },
  { x: 0.4, y: 0.24, w: 1.7, bot: true },
  { x: -0.55, y: -0.24, w: 1.2, bot: false },
  { x: 0.35, y: -0.72, w: 1.8, bot: true },
]

// Overshoot ease for a "pop" feel
function backOut(x: number) {
  const c = 1.7
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2)
}

function ChatScene({ progress }: SceneProps) {
  const p = useSmoothProgress(progress)
  const group = useRef<THREE.Group>(null)
  const bubbles = useRef<(THREE.Group | null)[]>([])
  const dots = useRef<(THREE.Mesh | null)[]>([])

  useFrame(() => {
    const t = p.current
    if (group.current) group.current.rotation.set(0.1, lerp(0.45, -0.45, t), 0)
    BUBBLES.forEach((b, i) => {
      const g = bubbles.current[i]
      if (!g) return
      const k = clamp((t - (0.12 + i * 0.1)) / 0.1, 0, 1)
      const s = k === 0 ? 0.001 : backOut(k)
      g.scale.setScalar(s)
      g.position.x = b.x + (1 - k) * (b.bot ? 0.6 : -0.6)
    })
    // Typing dots bounce with scroll (not time) so a still page renders nothing
    dots.current.forEach((d, i) => {
      if (d) d.position.y = Math.sin(t * 90 - i * 0.8) * 0.04
    })
  })

  return (
    <SceneRig>
      <group ref={group}>
        {BUBBLES.map((b, i) => (
          <group key={i} ref={(g) => { bubbles.current[i] = g }} position={[b.x, b.y, 0]}>
            <RoundedBox args={[b.w, 0.36, 0.08]} radius={0.04} smoothness={4}>
              <meshStandardMaterial
                color={b.bot ? PURPLE : "#f5f3ff"}
                emissive={b.bot ? PURPLE : "#000000"}
                emissiveIntensity={b.bot ? 0.5 : 0}
                roughness={0.4}
              />
            </RoundedBox>
            {i === BUBBLES.length - 1 &&
              [-0.18, 0, 0.18].map((dx, j) => (
                <mesh key={dx} ref={(m) => { dots.current[j] = m }} position={[dx, 0, 0.06]}>
                  <sphereGeometry args={[0.045, 12, 12]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
              ))}
          </group>
        ))}
      </group>
    </SceneRig>
  )
}

const cardScenes = [AutomationScene, AIScene, ChatScene]

/** DOM slot inside a card; its scene is drawn by the shared <CardsStage> canvas. */
export function CardView({ index, progress, className }: SceneProps & { index: number; className?: string }) {
  const Scene = cardScenes[index]
  return (
    <View className={className}>
      <Scene progress={progress} />
    </View>
  )
}

/** One WebGL canvas for all cards (drei View scissors it per slot) instead of a context per card. */
export function CardsStage({ active }: { active: boolean }) {
  const mobile = isMobile()
  return (
    <Canvas
      className="!pointer-events-none"
      dpr={mobile ? [1, 1.5] : [1, 1.75]}
      gl={{ antialias: !mobile, alpha: true, powerPreference: "low-power" }}
      frameloop={active ? "demand" : "never"}
    >
      <View.Port />
    </Canvas>
  )
}
