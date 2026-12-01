<script setup lang="ts">
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { NEON } from '~/utils/site'
import { adaptiveDpr, damp } from '~/utils/gl'

const TILT_X = 0.56
const INIT_Y = -1.52
const MAP_URL = '/img/earth-mask.webp'

// Major global financial trading hubs [lat, lon]
const HUBS: [number, number][] = [
  [51.51, -0.13],   // London
  [40.71, -74.01],  // New York
  [50.11, 8.68],    // Frankfurt
  [47.37, 8.54],    // Zurich
  [25.20, 55.27],   // Dubai
  [-26.20, 28.05],  // Johannesburg
  [1.35, 103.82],   // Singapore
  [35.68, 139.69],  // Tokyo
  [22.32, 114.17],  // Hong Kong
  [-33.87, 151.21], // Sydney
  [43.65, -79.38],  // Toronto
  [-23.55, -46.63]  // Sao Paulo
]

const host = ref<HTMLElement | null>(null)
const failed = ref(false)
const ready = ref(false)
let stop = () => {}

onMounted(async () => {
  const el = host.value
  if (!el) return
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const small = matchMedia('(max-width: 767px), (pointer: coarse)').matches

  const THREE = await import('three')
  const dpr = Math.min(devicePixelRatio || 1, small ? 1.25 : 1.5)
  let renderer: InstanceType<typeof THREE.WebGLRenderer>
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  } catch {
    failed.value = true
    return
  }
  renderer.setPixelRatio(dpr)
  renderer.setClearColor(0x000000, 0)
  el.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40)
  const world = new THREE.Group()
  const globe = new THREE.Group()
  world.add(globe)
  scene.add(world)

  globe.rotation.set(TILT_X, INIT_Y, -0.04)

  const loader = new THREE.TextureLoader()
  let map: InstanceType<typeof THREE.Texture>
  try {
    map = await new Promise<InstanceType<typeof THREE.Texture>>((res, rej) => loader.load(MAP_URL, res, undefined, rej))
  } catch {
    renderer.dispose()
    renderer.domElement.remove()
    failed.value = true
    return
  }
  map.wrapS = THREE.RepeatWrapping
  map.wrapT = THREE.ClampToEdgeWrapping
  map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())

  const neonCol = new THREE.Color(NEON)
  const sun = new THREE.Vector3(0.04, 0.92, 0.39).normalize()
  const shared = {
    uTime: { value: 0 },
    uIntro: { value: reduce ? 1 : 0 },
    uSun: { value: sun },
    uNeon: { value: neonCol },
    uDpr: { value: dpr }
  }

  // 1. Dark obsidian Earth with sunlit luminous emerald continents & solar-eclipse crown rim
  const planetGeo = new THREE.SphereGeometry(1, small ? 64 : 96, small ? 48 : 64)
  const planetMat = new THREE.ShaderMaterial({
    uniforms: { ...shared, uMap: { value: map } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vW;
      varying vec3 vV;
      varying vec3 vLocal;
      void main() {
        vUv = uv;
        vLocal = position;
        vW = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
        vV = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform vec3 uSun, uNeon;
      uniform float uTime, uIntro;
      varying vec2 vUv;
      varying vec3 vW;
      varying vec3 vV;
      varying vec3 vLocal;

      void main() {
        float raw = texture2D(uMap, vUv).r;
        float land = smoothstep(0.24, 0.56, raw);
        float coast = smoothstep(0.76, 0.96, raw);

        vec3 N = normalize(vW);
        vec3 V = normalize(vV);
        float ndv = max(V.z, 0.0);
        float ndl = dot(N, uSun);

        // Top-crown solar illumination peaking at the 12 o'clock horizon arc
        float topArc = smoothstep(-0.18, 0.92, V.y);
        float crown = smoothstep(0.32, 0.96, V.y) * smoothstep(-0.1, 0.78, ndl);
        float fresnel = pow(1.0 - ndv, 3.0);
        float topRim = fresnel * smoothstep(-0.16, 0.65, V.y);

        // Deep obsidian oceans with subtle translucent emerald backlit scatter near the horizon
        vec3 oceanDeep = vec3(0.014, 0.022, 0.018);
        vec3 oceanLit = vec3(0.055, 0.19, 0.098);
        vec3 ocean = mix(oceanDeep, oceanLit, pow(topArc, 1.65) * 0.76);
        ocean += uNeon * fresnel * topArc * 0.24;

        // Continents: rich dark jade below -> vivid emerald mid -> bright pale mint at 12 o'clock crown
        vec3 landShadow = vec3(0.04, 0.115, 0.062);
        vec3 landMid = vec3(0.18, 0.58, 0.28);
        vec3 landBright = vec3(0.56, 0.92, 0.64);
        vec3 landCrown = vec3(0.90, 1.0, 0.92);

        vec3 continent = mix(landShadow, landMid, smoothstep(-0.18, 0.52, V.y));
        continent = mix(continent, landBright, smoothstep(0.28, 0.82, V.y));
        continent = mix(continent, landCrown, pow(crown, 1.45) * 0.82);

        // Subtle sweeping data sheen across continents
        float sweep = smoothstep(0.62, 1.0, sin(vLocal.y * 4.5 - uTime * 0.85 + vLocal.x * 1.4) * 0.5 + 0.5);
        continent += uNeon * sweep * 0.10 * topArc;

        // Crisp luminous coastline edge
        vec3 coastCol = mix(uNeon, vec3(0.88, 1.0, 0.92), topArc * 0.55);

        vec3 col = mix(ocean, continent, land);
        col += coastCol * coast * (0.18 + 0.44 * topArc);

        // Blazing white-mint to neon-emerald solar eclipse rim along the top dome
        vec3 rimCol = mix(uNeon, vec3(0.95, 1.0, 0.96), smoothstep(0.45, 0.94, V.y));
        col += rimCol * topRim * 1.65;
        col += vec3(0.94, 1.0, 0.95) * pow(max(V.y, 0.0), 7.0) * pow(1.0 - ndv, 2.2) * 1.1;

        // Smooth fade into obsidian toward lower bottom so the globe blends into the page
        float lowerFade = smoothstep(-0.68, -0.05, V.y);
        col *= mix(0.14, 1.0, lowerFade);

        gl_FragColor = vec4(col * (0.45 + 0.55 * uIntro), 1.0);
      }
    `
  })
  const planet = new THREE.Mesh(planetGeo, planetMat)
  planet.renderOrder = 0
  globe.add(planet)

  // 2. Signature curved triangulated geodesic wireframe hugging the globe at r = 1.007
  // Subdivide each geodesic edge into 4 great-circle segments so chords NEVER clip into the sphere!
  const WIRE_R = 1.007
  const EDGE_STEPS = 4
  const ico = new THREE.IcosahedronGeometry(1, 3)
  const posAttr = ico.attributes.position!
  const vertMap = new Map<string, number>()
  const uniqueVerts: number[] = []
  const getVertIdx = (i: number) => {
    const x = posAttr.getX(i)
    const y = posAttr.getY(i)
    const z = posAttr.getZ(i)
    const key = `${Math.round(x * 1000)},${Math.round(y * 1000)},${Math.round(z * 1000)}`
    let idx = vertMap.get(key)
    if (idx === undefined) {
      idx = uniqueVerts.length / 3
      vertMap.set(key, idx)
      const len = Math.hypot(x, y, z) || 1
      uniqueVerts.push(x / len, y / len, z / len)
    }
    return idx
  }

  const edgeSet = new Set<string>()
  const edgePositions: number[] = []
  const edgeSeeds: number[] = []
  const triCount = posAttr.count / 3
  for (let t = 0; t < triCount; t++) {
    const ids = [getVertIdx(t * 3), getVertIdx(t * 3 + 1), getVertIdx(t * 3 + 2)]
    for (let e = 0; e < 3; e++) {
      const a = ids[e]!
      const b = ids[(e + 1) % 3]!
      const lo = Math.min(a, b)
      const hi = Math.max(a, b)
      const k = `${lo}_${hi}`
      if (edgeSet.has(k)) continue
      edgeSet.add(k)
      const ax = uniqueVerts[lo * 3]!, ay = uniqueVerts[lo * 3 + 1]!, az = uniqueVerts[lo * 3 + 2]!
      const bx = uniqueVerts[hi * 3]!, by = uniqueVerts[hi * 3 + 1]!, bz = uniqueVerts[hi * 3 + 2]!
      const seed = ((lo * 73 + hi * 137) % 1000) / 1000
      for (let s = 0; s < EDGE_STEPS; s++) {
        const t0 = s / EDGE_STEPS
        const t1 = (s + 1) / EDGE_STEPS
        let p0x = ax + (bx - ax) * t0, p0y = ay + (by - ay) * t0, p0z = az + (bz - az) * t0
        let p1x = ax + (bx - ax) * t1, p1y = ay + (by - ay) * t1, p1z = az + (bz - az) * t1
        const l0 = Math.hypot(p0x, p0y, p0z) || 1
        const l1 = Math.hypot(p1x, p1y, p1z) || 1
        p0x = (p0x / l0) * WIRE_R; p0y = (p0y / l0) * WIRE_R; p0z = (p0z / l0) * WIRE_R
        p1x = (p1x / l1) * WIRE_R; p1y = (p1y / l1) * WIRE_R; p1z = (p1z / l1) * WIRE_R
        edgePositions.push(p0x, p0y, p0z, p1x, p1y, p1z)
        edgeSeeds.push(seed, seed)
      }
    }
  }
  ico.dispose()

  const wireGeo = new THREE.BufferGeometry()
  wireGeo.setAttribute('position', new THREE.Float32BufferAttribute(edgePositions, 3))
  wireGeo.setAttribute('aSeed', new THREE.Float32BufferAttribute(edgeSeeds, 1))
  const wireMat = new THREE.ShaderMaterial({
    uniforms: shared,
    vertexShader: /* glsl */ `
      attribute float aSeed;
      varying vec3 vV;
      varying vec3 vLocal;
      varying float vSeed;
      void main() {
        vSeed = aSeed;
        vLocal = position;
        vV = normalize(normalMatrix * normalize(position));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uNeon;
      uniform float uTime, uIntro;
      varying vec3 vV;
      varying vec3 vLocal;
      varying float vSeed;
      void main() {
        float facing = smoothstep(0.0, 0.36, vV.z);
        float topArc = smoothstep(-0.45, 0.78, vV.y);
        float wave = pow(sin(vLocal.y * 5.0 - uTime * 1.15 + vLocal.x * 2.0) * 0.5 + 0.5, 4.0);
        float pulse = pow(sin(uTime * 1.3 + vSeed * 28.0) * 0.5 + 0.5, 6.0);
        vec3 col = mix(uNeon, vec3(0.86, 1.0, 0.90), topArc * 0.42 + wave * 0.32);
        float alpha = facing * (0.20 + 0.52 * topArc + wave * 0.24 + pulse * 0.14) * uIntro;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  })
  const wire = new THREE.LineSegments(wireGeo, wireMat)
  wire.renderOrder = 2
  globe.add(wire)

  // 3. Crisp luminous vertex junction nodes at geodesic triangle intersections
  const nodeGeo = new THREE.BufferGeometry()
  const nodeCount = uniqueVerts.length / 3
  const nodePos = new Float32Array(uniqueVerts.length)
  const nodeSeed = new Float32Array(nodeCount)
  const NODE_R = 1.009
  for (let i = 0; i < nodeCount; i++) {
    nodePos[i * 3] = uniqueVerts[i * 3]! * NODE_R
    nodePos[i * 3 + 1] = uniqueVerts[i * 3 + 1]! * NODE_R
    nodePos[i * 3 + 2] = uniqueVerts[i * 3 + 2]! * NODE_R
    nodeSeed[i] = ((i * 97 + 19) % 1000) / 1000
  }
  nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePos, 3))
  nodeGeo.setAttribute('aSeed', new THREE.BufferAttribute(nodeSeed, 1))
  const nodeMat = new THREE.ShaderMaterial({
    uniforms: shared,
    vertexShader: /* glsl */ `
      uniform float uTime, uDpr;
      attribute float aSeed;
      varying float vA;
      varying float vHot;
      void main() {
        vec3 vN = normalize(normalMatrix * normalize(position));
        float facing = smoothstep(0.05, 0.35, vN.z);
        float topArc = smoothstep(-0.42, 0.78, vN.y);
        float twinkle = 0.62 + 0.38 * sin(uTime * (1.3 + aSeed * 1.7) + aSeed * 40.0);
        vHot = topArc * twinkle;
        vA = facing * (0.24 + 0.76 * topArc) * twinkle;
        gl_PointSize = (3.8 + 3.4 * vHot) * uDpr;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uNeon;
      uniform float uIntro;
      varying float vA;
      varying float vHot;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float core = smoothstep(0.24, 0.0, d);
        float glow = pow(smoothstep(0.5, 0.0, d), 2.1);
        vec3 col = mix(uNeon, vec3(0.95, 1.0, 0.96), core * 0.8 + vHot * 0.25);
        gl_FragColor = vec4(col, (glow * 0.78 + core) * vA * uIntro);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  })
  const nodes = new THREE.Points(nodeGeo, nodeMat)
  nodes.renderOrder = 3
  globe.add(nodes)

  // 4. Real-world global trading hub beacons
  const hubPos = new Float32Array(HUBS.length * 3)
  const hubSeed = new Float32Array(HUBS.length)
  HUBS.forEach(([lat, lon], i) => {
    const phi = ((lon + 180) / 360) * Math.PI * 2
    const theta = ((90 - lat) / 180) * Math.PI
    const r = 1.012
    hubPos[i * 3] = -r * Math.cos(phi) * Math.sin(theta)
    hubPos[i * 3 + 1] = r * Math.cos(theta)
    hubPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
    hubSeed[i] = i / HUBS.length
  })
  const hubGeo = new THREE.BufferGeometry()
  hubGeo.setAttribute('position', new THREE.BufferAttribute(hubPos, 3))
  hubGeo.setAttribute('aSeed', new THREE.BufferAttribute(hubSeed, 1))
  const hubMat = new THREE.ShaderMaterial({
    uniforms: shared,
    vertexShader: /* glsl */ `
      uniform float uTime, uDpr;
      attribute float aSeed;
      varying float vA;
      varying float vPulse;
      void main() {
        vec3 vN = normalize(normalMatrix * normalize(position));
        float facing = smoothstep(0.08, 0.35, vN.z);
        vPulse = fract(uTime * 0.42 + aSeed);
        vA = facing * smoothstep(-0.38, 0.38, vN.y);
        gl_PointSize = (14.0 + vPulse * 11.0) * uDpr;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uNeon;
      uniform float uIntro;
      varying float vA;
      varying float vPulse;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float core = smoothstep(0.14, 0.0, d);
        float ring = smoothstep(0.055, 0.0, abs(d - (0.14 + vPulse * 0.32))) * (1.0 - vPulse);
        vec3 col = mix(uNeon, vec3(0.96, 1.0, 0.97), core * 0.85);
        gl_FragColor = vec4(col, (core + ring * 0.85) * vA * uIntro);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  })
  const hubs = new THREE.Points(hubGeo, hubMat)
  hubs.renderOrder = 4
  globe.add(hubs)

  // 5. Seamless soft solar-eclipse atmospheric halo (peaks at planet rim, smoothly 0 at outer edge)
  const haloGeo = new THREE.SphereGeometry(1.26, 64, 48)
  const haloMat = new THREE.ShaderMaterial({
    uniforms: shared,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec3 vV;
      void main() {
        vV = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uNeon;
      uniform float uIntro;
      varying vec3 vV;
      void main() {
        // Flip BackSide normal outward; abs(n.z) is 0.0 at outer edge (1.26) and ~0.61 at planet limb (1.0)
        vec3 n = -normalize(vV);
        float softFade = pow(clamp(abs(n.z) / 0.64, 0.0, 1.0), 3.6);
        float topCrown = smoothstep(-0.1, 0.92, n.y);
        float apex = pow(max(n.y, 0.0), 4.0);
        vec3 col = mix(uNeon, vec3(0.94, 1.0, 0.96), apex * 0.78);
        float alpha = softFade * (0.14 + 0.95 * topCrown + apex * 0.85) * uIntro;
        gl_FragColor = vec4(col, alpha * 0.82);
      }
    `
  })
  const halo = new THREE.Mesh(haloGeo, haloMat)
  halo.renderOrder = -1
  world.add(halo)

  // 6. Delicate sweeping orbital hairline arcs framing the horizon
  const SEG = 240
  const makeOrbit = (rad: number, rx: number, rz: number, speed: number) => {
    const pts = Array.from({ length: SEG + 1 }, (_, i) => {
      const a = (i / SEG) * Math.PI * 2
      return new THREE.Vector3(Math.cos(a) * rad, 0, Math.sin(a) * rad)
    })
    const g = new THREE.BufferGeometry().setFromPoints(pts)
    g.setAttribute('aT', new THREE.Float32BufferAttribute(Array.from({ length: SEG + 1 }, (_, i) => i / SEG), 1))
    const m = new THREE.ShaderMaterial({
      uniforms: { ...shared, uSpeed: { value: speed } },
      vertexShader: 'attribute float aT; varying float vT; void main(){ vT = aT; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `
        uniform vec3 uNeon;
        uniform float uTime, uSpeed, uIntro;
        varying float vT;
        void main() {
          float head = fract(uTime * uSpeed);
          float d = fract(vT - head + 1.0);
          float trail = smoothstep(0.18, 0.0, d);
          gl_FragColor = vec4(mix(uNeon, vec3(0.92, 1.0, 0.95), trail * 0.7), (0.07 + trail * 0.58) * uIntro);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
    const line = new THREE.Line(g, m)
    line.rotation.set(rx, 0, rz)
    line.renderOrder = 5
    return line
  }
  const orbits = [makeOrbit(1.22, 1.32, 0.28, 0.036), makeOrbit(1.36, 1.52, -0.34, -0.024)]
  orbits.forEach(o => world.add(o))

  renderer.initTexture(map)
  try {
    await renderer.compileAsync(scene, camera)
  } catch {}
  if (!el.isConnected) {
    scene.traverse((o) => {
      const m = o as unknown as { geometry?: { dispose: () => void }, material?: { dispose: () => void } }
      m.geometry?.dispose()
      m.material?.dispose()
    })
    map.dispose()
    renderer.dispose()
    renderer.domElement.remove()
    return
  }

  const resize = () => {
    const w = el.clientWidth
    const h = el.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    renderer.domElement.style.width = `${w}px`
    renderer.domElement.style.height = `${h}px`
    camera.aspect = w / h
    // Monumental planetary horizon spanning wide across the lower hero below the headline
    const isNarrow = w < 768
    const fitH = isNarrow ? 2.12 : 1.72
    const zForH = fitH / (2 * Math.tan((camera.fov * Math.PI) / 360))
    const zForW = (isNarrow ? 2.28 : 2.32) / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect)
    camera.position.z = Math.max(zForH, zForW, 2.28)
    world.position.y = isNarrow ? -0.62 : -0.84
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
  const ro = new ResizeObserver(resize)
  ro.observe(el)
  resize()

  let drag = false
  let lastX = 0
  let lastY = 0
  let dragRot = 0
  let spinVel = 0
  let tiltOffset = 0
  let scrollP = 0
  let smoothP = 0
  const cv = renderer.domElement
  cv.style.touchAction = 'pan-y'

  let running = false
  let prev = 0
  const setRun = (on: boolean) => {
    if (on === running) return
    running = on
    if (on) prev = 0
    renderer.setAnimationLoop(on ? frame : null)
  }
  const wake = () => { if (!document.hidden && !reduce) setRun(true) }

  const down = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    drag = true
    lastX = e.clientX
    lastY = e.clientY
    cv.setPointerCapture(e.pointerId)
    wake()
  }
  const move = (e: PointerEvent) => {
    if (!drag) return
    const dx = e.clientX - lastX
    const dy = e.clientY - lastY
    lastX = e.clientX
    lastY = e.clientY
    dragRot += dx * 0.0045
    spinVel = dx * 0.012
    tiltOffset = Math.max(-0.28, Math.min(0.28, tiltOffset + dy * 0.0025))
    wake()
  }
  const up = () => { drag = false }
  cv.addEventListener('pointerdown', down)
  cv.addEventListener('pointermove', move)
  cv.addEventListener('pointerup', up)
  cv.addEventListener('pointercancel', up)

  const st = ScrollTrigger.create({
    trigger: el.closest('section') ?? el,
    start: 'top top',
    end: 'bottom top',
    onUpdate: (s) => {
      scrollP = s.progress
      wake()
    }
  })

  const quality = adaptiveDpr(dpr, 1, (d) => {
    renderer.setPixelRatio(d)
    shared.uDpr.value = d
  })

  const applyAndRender = () => {
    shared.uTime.value = smoothP * 9
    globe.rotation.y = INIT_Y + smoothP * 0.9 + dragRot
    globe.rotation.x = TILT_X + tiltOffset
    const introEase = 1 - Math.pow(1 - shared.uIntro.value, 3)
    world.scale.setScalar(0.92 + 0.08 * introEase)
    renderer.render(scene, camera)
  }

  function frame() {
    const now = performance.now()
    const raw = prev ? (now - prev) / 1000 : 0
    const dt = Math.min(raw, 0.05)
    prev = now
    quality(raw)

    if (shared.uIntro.value < 1) shared.uIntro.value = Math.min(1, shared.uIntro.value + dt / 1.4)
    smoothP = damp(smoothP, scrollP, 7, dt)

    if (!drag) {
      spinVel = damp(spinVel, 0, 4.5, dt)
      tiltOffset = damp(tiltOffset, 0, 3.6, dt)
      dragRot += spinVel * dt
    }
    applyAndRender()

    const settled =
      !drag &&
      shared.uIntro.value >= 1 &&
      Math.abs(scrollP - smoothP) < 0.0002 &&
      Math.abs(spinVel) < 0.001 &&
      Math.abs(tiltOffset) < 0.001
    if (settled) {
      smoothP = scrollP
      spinVel = 0
      tiltOffset = 0
      applyAndRender()
      setRun(false)
    }
  }

  const vis = () => { if (document.hidden) setRun(false) }
  document.addEventListener('visibilitychange', vis)

  if (reduce) {
    shared.uIntro.value = 1
    applyAndRender()
  } else wake()
  ready.value = true

  stop = () => {
    setRun(false)
    st.kill()
    document.removeEventListener('visibilitychange', vis)
    cv.removeEventListener('pointerdown', down)
    cv.removeEventListener('pointermove', move)
    cv.removeEventListener('pointerup', up)
    cv.removeEventListener('pointercancel', up)
    ro.disconnect()
    scene.traverse((o) => {
      const m = o as unknown as { geometry?: { dispose: () => void }, material?: { dispose: () => void } }
      m.geometry?.dispose()
      m.material?.dispose()
    })
    map.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
})

onBeforeUnmount(() => stop())
</script>

<template>
  <div ref="host" class="globe relative h-full w-full" :class="{ ready }" aria-hidden="true">
    <div v-if="failed" class="globe-fb absolute inset-x-0 bottom-[-28%] mx-auto aspect-square w-[min(96vw,54rem)] rounded-full" />
  </div>
</template>

<style scoped>
.globe :deep(canvas) { position: absolute; inset: 0; opacity: 0; transition: opacity 850ms var(--ease-out-quart); }
@media (pointer: fine) {
  .globe :deep(canvas) { cursor: grab; }
  .globe :deep(canvas:active) { cursor: grabbing; }
}
.globe.ready :deep(canvas) { opacity: 1; }
.globe-fb {
  background: radial-gradient(circle at 50% 8%, color-mix(in oklab, var(--color-gold-2) 55%, transparent), color-mix(in oklab, var(--color-gold) 22%, transparent) 32%, var(--color-ink) 68%);
  box-shadow: 0 -24px 90px -12px color-mix(in oklab, var(--color-gold) 45%, transparent);
}
</style>
