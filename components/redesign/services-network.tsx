"use client"

import { useMemo, useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import * as THREE from "three"

const NODE_COUNT = 42
const LINK_DISTANCE = 1.15
const PACKET_COUNT = 14
const PURPLE = "#A855F7"

// Evenly spread points on a sphere (Fibonacci lattice)
function spherePoints(n: number, r: number) {
  const pts: THREE.Vector3[] = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const radius = Math.sqrt(1 - y * y)
    const theta = golden * i
    pts.push(new THREE.Vector3(Math.cos(theta) * radius * r, y * r, Math.sin(theta) * radius * r))
  }
  return pts
}

function Network({ animate }: { animate: boolean }) {
  const group = useRef<THREE.Group>(null)
  const packetsRef = useRef<THREE.InstancedMesh>(null)

  const { nodes, edges, linePositions } = useMemo(() => {
    const nodes = spherePoints(NODE_COUNT, 1.6)
    const edges: [number, number][] = []
    for (let a = 0; a < nodes.length; a++)
      for (let b = a + 1; b < nodes.length; b++)
        if (nodes[a].distanceTo(nodes[b]) < LINK_DISTANCE) edges.push([a, b])
    const linePositions = new Float32Array(edges.length * 6)
    edges.forEach(([a, b], i) => {
      nodes[a].toArray(linePositions, i * 6)
      nodes[b].toArray(linePositions, i * 6 + 3)
    })
    return { nodes, edges, linePositions }
  }, [])

  // Each packet travels along one edge, then hops to a random new edge
  const packets = useMemo(
    () =>
      // Deterministic start (render must be pure); hops in useFrame are random
      Array.from({ length: PACKET_COUNT }, (_, i) => ({
        edge: (i * 37) % edges.length,
        t: (i * 0.618) % 1,
        speed: 0.25 + ((i * 0.37) % 1) * 0.45,
      })),
    [edges.length]
  )

  const tmp = useMemo(() => new THREE.Object3D(), [])
  const pos = useMemo(() => new THREE.Vector3(), [])

  // Nodes are static inside the group: write their matrices once (2 draw calls instead of 42)
  const hubs = useMemo(() => nodes.filter((_, i) => i % 7 === 0), [nodes])
  const leaves = useMemo(() => nodes.filter((_, i) => i % 7 !== 0), [nodes])
  const placeNodes = (list: THREE.Vector3[]) => (mesh: THREE.InstancedMesh | null) => {
    if (!mesh) return
    list.forEach((n, i) => {
      tmp.position.copy(n)
      tmp.scale.setScalar(1)
      tmp.updateMatrix()
      mesh.setMatrixAt(i, tmp.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }

  useFrame((state, delta) => {
    const g = group.current
    if (g) {
      if (animate) g.rotation.y += delta * 0.12
      // Ease toward the pointer for a subtle parallax tilt
      g.rotation.x += (state.pointer.y * 0.35 - g.rotation.x) * 0.05
      g.rotation.z += (-state.pointer.x * 0.2 - g.rotation.z) * 0.05
    }
    const mesh = packetsRef.current
    if (!mesh) return
    packets.forEach((p, i) => {
      if (animate) {
        p.t += delta * p.speed
        if (p.t >= 1) {
          p.t = 0
          p.edge = Math.floor(Math.random() * edges.length)
        }
      }
      const [a, b] = edges[p.edge]
      pos.lerpVectors(nodes[a], nodes[b], p.t)
      tmp.position.copy(pos)
      tmp.scale.setScalar(Math.sin(p.t * Math.PI) * 0.9 + 0.1)
      tmp.updateMatrix()
      mesh.setMatrixAt(i, tmp.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <group ref={group}>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={PURPLE} transparent opacity={0.22} />
      </lineSegments>

      <instancedMesh ref={placeNodes(hubs)} args={[undefined, undefined, hubs.length]}>
        <sphereGeometry args={[0.06, 12, 12]} />
        <meshBasicMaterial color="#ffffff" />
      </instancedMesh>
      <instancedMesh ref={placeNodes(leaves)} args={[undefined, undefined, leaves.length]}>
        <sphereGeometry args={[0.035, 10, 10]} />
        <meshBasicMaterial color={PURPLE} />
      </instancedMesh>

      <instancedMesh ref={packetsRef} args={[undefined, undefined, PACKET_COUNT]}>
        <sphereGeometry args={[0.05, 10, 10]} />
        <meshBasicMaterial color="#E9D5FF" toneMapped={false} />
      </instancedMesh>
    </group>
  )
}

export default function ServicesNetwork({ active, animate }: { active: boolean; animate: boolean }) {
  const mobile = window.matchMedia("(max-width: 767px)").matches
  return (
    <Canvas
      camera={{ position: [0, 0, 4.6], fov: 45 }}
      dpr={mobile ? [1, 1.5] : [1, 1.75]}
      gl={{ antialias: !mobile, alpha: true, powerPreference: "low-power" }}
      // Stop rendering when the section is off screen
      frameloop={active ? "always" : "never"}
    >
      <Network animate={animate} />
    </Canvas>
  )
}
