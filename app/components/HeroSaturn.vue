<script setup lang="ts">
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { NEON, NEON_RED } from '~/utils/site'
import { adaptiveDpr, damp } from '~/utils/gl'

const TILT_X = 0.42
const TILT_Z = -0.22
const R_IN = 1.24
const R_OUT = 2.33
const RING_SPIN = 2.8
const OBLATE = 0.91
const MAP = { lo: '/img/saturn-1k.webp', hi: '/img/saturn-2k.webp', ring: '/img/saturn-ring.webp' }

const host = ref<HTMLElement | null>(null)
const failed = ref(false)
const ready = ref(false)
let stop = () => {}

const SHADOW = `
  float shadow(vec3 wp, vec3 L){
    float along = dot(wp, L);
    float d = length(wp - along*L);
    return along < 0. ? mix(.06, 1., smoothstep(.94, 1.06, d)) : 1.;
  }`

onMounted(async () => {
  const el = host.value
  if (!el) return
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const small = matchMedia('(max-width: 767px), (pointer: coarse)').matches
  const FIT = small ? 1.3 : 0.9

  const THREE = await import('three')
  const dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 2)
  let renderer: InstanceType<typeof THREE.WebGLRenderer>
  try {
    // MSAA only pays off at low pixel ratios; on retina screens it just costs fill rate.
    renderer = new THREE.WebGLRenderer({ antialias: dpr < 1.5, alpha: true, powerPreference: 'high-performance' })
  } catch {
    failed.value = true
    return
  }
  renderer.setPixelRatio(dpr)
  renderer.setClearColor(0x000000, 0)
  el.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60)
  const world = new THREE.Group()
  const saturn = new THREE.Group()
  world.add(saturn)
  scene.add(world)
  saturn.rotation.set(TILT_X, 0, TILT_Z)

  const loader = new THREE.TextureLoader()
  const load = (url: string) => new Promise<InstanceType<typeof THREE.Texture>>((res, rej) => loader.load(url, res, undefined, rej))
  let map: InstanceType<typeof THREE.Texture>
  let ringMap: InstanceType<typeof THREE.Texture>
  try {
    [map, ringMap] = await Promise.all([load(small ? MAP.lo : MAP.hi), load(MAP.ring)])
  } catch {
    renderer.dispose()
    renderer.domElement.remove()
    failed.value = true
    return
  }
  map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  ringMap.wrapS = ringMap.wrapT = THREE.ClampToEdgeWrapping

  const light = new THREE.Vector3(-0.62, 0.38, 0.68).normalize()
  const u = {
    uMap: { value: map }, uRing: { value: ringMap }, uLl: { value: light.clone() },
    uTime: { value: 0 }, uIntro: { value: reduce ? 1 : 0 }, uL: { value: light },
    uG: { value: new THREE.Color(NEON) },
    uIn: { value: R_IN }, uOut: { value: R_OUT }
  }

  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(1, 96, 64),
    new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: `
        varying vec3 vW; varying vec3 vP; varying vec3 vV; varying vec2 vUv;
        void main(){
          vP = position;
          vUv = uv;
          vW = normalize((modelMatrix*vec4(normal, 0.)).xyz);
          vV = normalize(normalMatrix*normal);
          gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.);
        }`,
      fragmentShader: `
        uniform vec3 uL, uLl; uniform float uTime, uIn, uOut; uniform sampler2D uMap, uRing;
        varying vec3 vW; varying vec3 vP; varying vec3 vV; varying vec2 vUv;
        void main(){
          // Subtle differential atmospheric band drift near the equator
          float eq = 1. - clamp(abs(vP.y), 0., 1.);
          vec2 uv = vec2(fract(vUv.x + uTime * 0.0018 * (0.4 + eq * 0.6)), vUv.y);
          vec3 tex = texture2D(uMap, uv).rgb;
          // Preserve Saturn's natural warm cream, ochre and pale gold-beige bands
          vec3 luma = vec3(dot(tex, vec3(.299, .587, .114)));
          vec3 base = mix(luma, tex, .92) * .96;

          float ndl = dot(vW, uL);
          float ndv = max(dot(vV, vec3(0., 0., 1.)), 0.);

          // Ray-plane intersection for accurate ring shadow cast onto Saturn's clouds
          vec3 n = normalize(vP);
          float s = -n.y / (abs(uLl.y) < 1e-4 ? 1e-4 : uLl.y);
          vec3 hit = n + uLl * s;
          float rr = length(hit.xz);
          float rt = (rr - uIn) / (uOut - uIn);
          float ringA = s > 0. && rt > 0. && rt < 1. ? texture2D(uRing, vec2(rt, .5)).a : 0.;
          float ringShadow = 1. - ringA * .82;

          // Gas-giant Minnaert-inspired limb darkening + crisp twilight terminator
          float day = smoothstep(-.12, .52, ndl);
          float limb = pow(ndv, .38);
          float wrap = smoothstep(-.3, .2, ndl) * (1. - day);
          vec3 twilight = vec3(.72, .52, .34) * wrap * .16;

          // Subtle ring-shine bounce illuminating Saturn's shadowed night hemisphere
          float ringShine = (1. - day) * smoothstep(.9, 0., abs(vP.y)) * .038;
          vec3 bounce = base * vec3(.95, .92, .85) * ringShine;

          // Soft pale-ivory high-altitude atmospheric haze at the sunlit limb
          float haze = pow(1. - ndv, 3.6) * smoothstep(-.15, .45, ndl);
          vec3 atmoTint = vec3(.94, .9, .82) * haze * .26;

          vec3 c = base * (day * limb * ringShadow + .01) + twilight * ringShadow + bounce + atmoTint;
          gl_FragColor = vec4(c, 1.);
        }`
    })
  )
  planet.scale.set(1, OBLATE, 1)
  planet.renderOrder = 0
  saturn.add(planet)

  // Subtle realistic sunlit atmospheric scattering halo (warm pale ivory, no green overlay)
  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(1.018, 72, 48),
    new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: 'varying vec3 vV; varying vec3 vW; void main(){ vV = normalize(normalMatrix*normal); vW = normalize((modelMatrix*vec4(normal, 0.)).xyz); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `
        uniform vec3 uL; uniform float uIntro; varying vec3 vV; varying vec3 vW;
        void main(){
          float fres = pow(1. - max(dot(vV, vec3(0., 0., 1.)), 0.), 5.5);
          float lit = smoothstep(-.18, .55, dot(vW, uL));
          vec3 col = mix(vec3(.88, .82, .7), vec3(.96, .94, .88), lit);
          gl_FragColor = vec4(col, fres * lit * .32 * uIntro);
        }`,
      blending: THREE.AdditiveBlending, transparent: true, depthWrite: false
    })
  )
  atmo.scale.set(1, OBLATE, 1)
  atmo.renderOrder = 4
  saturn.add(atmo)

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(R_IN, R_OUT, 512, 1),
    new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: `
        varying float vR; varying float vA; varying vec3 vWp;
        void main(){
          vR = length(position.xy);
          vA = atan(position.y, position.x);
          vWp = (modelMatrix*vec4(position, 1.)).xyz;
          gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.);
        }`,
      fragmentShader: `
        uniform vec3 uL; uniform float uIn, uOut, uTime; uniform sampler2D uRing;
        varying float vR; varying float vA; varying vec3 vWp;
        ${SHADOW}
        void main(){
          float t = clamp((vR - uIn)/(uOut - uIn), 0., 1.);
          vec4 tex = texture2D(uRing, vec2(t, .5));
          vec3 luma = vec3(dot(tex.rgb, vec3(.299, .587, .114)));
          vec3 col = mix(luma, tex.rgb, .88);
          float phi = vA + uTime*${RING_SPIN.toFixed(2)}/pow(vR, 1.5);
          // Fine concentric ringlets + subtle Keplerian icy clumping
          float ringlets = sin(t * 260.) * .045 + sin(t * 620.) * .025;
          float clump = sin(phi*23. + t*170.)*sin(phi*41. - t*90. + 1.3)*.5 + sin(phi*7. + t*40.)*.5;
          col *= 1. + clump*.12 + ringlets;
          float sunPhase = pow(max(dot(normalize(vWp), uL), 0.), 3.5);
          float sh = shadow(vWp, uL);
          gl_FragColor = vec4(col * (.78 + sunPhase * .34) * sh, tex.a * (.92 + clump * .06));
        }`,
      side: THREE.DoubleSide, transparent: true, depthWrite: false
    })
  )
  ring.rotation.x = -Math.PI / 2
  ring.renderOrder = 1
  saturn.add(ring)

  const rockGeo = new THREE.IcosahedronGeometry(1, 1)
  const rp = rockGeo.attributes.position!
  for (let i = 0; i < rp.count; i++) {
    const x = rp.getX(i)
    const y = rp.getY(i)
    const z = rp.getZ(i)
    const k = 0.72 + 0.5 * (Math.sin(x * 12.9 + y * 78.2 + z * 37.7) * 0.5 + 0.5)
    rp.setXYZ(i, x * k, y * k, z * k)
  }
  rockGeo.computeVertexNormals()
  const ROCKS = small ? 260 : 700
  const spin = new Float32Array(ROCKS * 4)
  const tone = new Float32Array(ROCKS)
  const debris = new THREE.InstancedMesh(rockGeo, new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: `
      uniform float uTime;
      attribute vec4 aSpin; attribute float aTone;
      varying vec3 vN; varying vec3 vWp; varying float vTone;
      vec3 rot(vec3 v, vec3 k, float a){ return v*cos(a) + cross(k, v)*sin(a) + k*dot(k, v)*(1. - cos(a)); }
      void main(){
        vec3 k = normalize(aSpin.xyz);
        float a = uTime*aSpin.w;
        mat4 m = modelMatrix*instanceMatrix;
        vec4 wp = m*vec4(rot(position, k, a), 1.);
        vWp = wp.xyz;
        vN = normalize(mat3(m)*rot(normal, k, a));
        vTone = aTone;
        gl_Position = projectionMatrix*viewMatrix*wp;
      }`,
    fragmentShader: `
      uniform vec3 uL;
      varying vec3 vN; varying vec3 vWp; varying float vTone;
      ${SHADOW}
      void main(){
        vec3 base = mix(vec3(.12, .115, .11), vec3(.36, .33, .3), vTone);
        float d = max(dot(normalize(vN), uL), 0.);
        gl_FragColor = vec4(base*(.06 + .94*d*shadow(vWp, uL)), 1.);
      }`
  }), ROCKS)
  const dummy = new THREE.Object3D()
  const BANDS: [number, number][] = [[0.3, 0.62], [0.69, 0.95]]
  for (let i = 0; i < ROCKS; i++) {
    const [a, b] = BANDS[Math.random() < 0.55 ? 0 : 1]!
    const r = R_IN + (a + Math.random() * (b - a)) * (R_OUT - R_IN)
    const th = Math.random() * Math.PI * 2
    const s = Math.random() < 0.06 ? 0.022 + Math.random() * 0.014 : 0.005 + Math.random() ** 2 * 0.014
    dummy.position.set(Math.cos(th) * r, (Math.random() - 0.5) * 0.03, Math.sin(th) * r)
    dummy.rotation.set(Math.random() * 6.3, Math.random() * 6.3, Math.random() * 6.3)
    dummy.scale.set(s, s * (0.6 + Math.random() * 0.4), s * (0.7 + Math.random() * 0.3))
    dummy.updateMatrix()
    debris.setMatrixAt(i, dummy.matrix)
    spin.set([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5, (Math.random() - 0.5) * 1.6], i * 4)
    tone[i] = Math.random()
  }
  rockGeo.setAttribute('aSpin', new THREE.InstancedBufferAttribute(spin, 4))
  rockGeo.setAttribute('aTone', new THREE.InstancedBufferAttribute(tone, 1))
  debris.frustumCulled = false
  saturn.add(debris)

  const SEG = 360
  const orbit = (rad: number, tiltX: number, tiltZ: number, speed: number, red: boolean) => {
    const pts = Array.from({ length: SEG + 1 }, (_, i) => {
      const a = (i / SEG) * Math.PI * 2
      return new THREE.Vector3(Math.cos(a) * rad, 0, Math.sin(a) * rad)
    })
    const g = new THREE.BufferGeometry().setFromPoints(pts)
    g.setAttribute('aT', new THREE.Float32BufferAttribute(Array.from({ length: SEG + 1 }, (_, i) => i / SEG), 1))
    const m = new THREE.ShaderMaterial({
      uniforms: { ...u, uC: { value: new THREE.Color(red ? NEON_RED : NEON) }, uSpeed: { value: speed } },
      vertexShader: 'attribute float aT; varying float vT; varying float vZ; void main(){ vT = aT; vec4 mv = modelViewMatrix*vec4(position,1.); vZ = mv.z; gl_Position = projectionMatrix*mv; }',
      fragmentShader: `
        uniform vec3 uC; uniform float uTime, uSpeed, uIntro; varying float vT; varying float vZ;
        void main(){
          float dash = step(.5, fract(vT*140.));
          float head = fract(uTime*uSpeed);
          float dd = fract(vT - head + 1.);
          float trail = smoothstep(.22, 0., dd);
          gl_FragColor = vec4(uC, (dash*.07 + trail*.75)*uIntro);
        }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    })
    const line = new THREE.Line(g, m)
    line.rotation.set(tiltX, 0, tiltZ)
    line.renderOrder = 5
    return line
  }
  const orbits = [orbit(3.25, 0.32, 0.1, 0.05, false), orbit(3.75, 0.55, -0.35, -0.035, true)]
  orbits.forEach(o => world.add(o))

  // Upload textures and compile shaders before the first animated frame, so the
  // intro does not stall on a 2k texture upload or a synchronous shader link.
  renderer.initTexture(map)
  renderer.initTexture(ringMap)
  try {
    await renderer.compileAsync(scene, camera)
  } catch {}
  if (!el.isConnected) {
    scene.traverse((o) => {
      const m = o as unknown as { geometry?: { dispose: () => void }, material?: { dispose: () => void } }
      m.geometry?.dispose()
      m.material?.dispose()
    })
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
    const visW = (R_OUT * 2.3) / FIT
    camera.position.z = Math.max(visW / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect), 5)
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
  const ro = new ResizeObserver(resize)
  ro.observe(el)
  resize()

  let drag = false
  let lastX = 0
  let lastY = 0
  let dx = 0
  let dy = 0
  let scrollP = 0
  let smoothP = 0
  let running = false
  let prev = 0
  const cv = renderer.domElement
  cv.style.touchAction = 'pan-y'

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
    dx = Math.max(-0.6, Math.min(0.6, dx + (e.clientX - lastX) * 0.004))
    dy = Math.max(-0.35, Math.min(0.35, dy + (e.clientY - lastY) * 0.003))
    lastX = e.clientX
    lastY = e.clientY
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

  const quality = adaptiveDpr(dpr, 1, d => renderer.setPixelRatio(d))
  const q = new THREE.Quaternion()

  const applyAndRender = () => {
    u.uTime.value = smoothP * 8
    planet.rotation.y = smoothP * 0.85
    debris.rotation.y = -smoothP * RING_SPIN * 0.9
    u.uLl.value.copy(light).applyQuaternion(planet.getWorldQuaternion(q).invert())
    world.scale.setScalar(0.86 + 0.14 * (1 - Math.pow(1 - u.uIntro.value, 3)))
    renderer.render(scene, camera)
  }

  function frame() {
    const now = performance.now()
    const raw = prev ? (now - prev) / 1000 : 0
    const dt = Math.min(raw, 0.05)
    prev = now
    quality(raw)
    if (u.uIntro.value < 1) u.uIntro.value = Math.min(1, u.uIntro.value + dt / 1.8)
    smoothP = damp(smoothP, scrollP, 7, dt)
    if (!drag) {
      const k = Math.exp(-4.35 * dt)
      dx *= k
      dy *= k
    }
    world.rotation.x = damp(world.rotation.x, dy, 4.5, dt)
    world.rotation.y = damp(world.rotation.y, dx, 4.5, dt)
    applyAndRender()

    const settled =
      !drag &&
      u.uIntro.value >= 1 &&
      Math.abs(scrollP - smoothP) < 0.0002 &&
      Math.abs(dx) < 0.0008 &&
      Math.abs(dy) < 0.0008 &&
      Math.abs(world.rotation.x) < 0.0008 &&
      Math.abs(world.rotation.y) < 0.0008
    if (settled) {
      smoothP = scrollP
      dx = dy = 0
      world.rotation.set(0, 0, 0)
      applyAndRender()
      setRun(false)
    }
  }

  const vis = () => { if (document.hidden) setRun(false) }
  document.addEventListener('visibilitychange', vis)

  if (reduce) {
    u.uIntro.value = 1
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
    renderer.dispose()
    renderer.domElement.remove()
  }
})

onBeforeUnmount(() => stop())
</script>

<template>
  <div ref="host" class="saturn relative h-full w-full" :class="{ ready }" aria-hidden="true">
    <div v-if="failed" class="absolute inset-0 m-auto aspect-square w-[34%] rounded-full bg-[radial-gradient(circle_at_30%_30%,#1d2a22,#07090a_70%)]" />
  </div>
</template>

<style scoped>
.saturn :deep(canvas) { position: absolute; inset: 0; opacity: 0; transition: opacity 900ms var(--ease-out-quart); }
@media (pointer: fine) {
  .saturn :deep(canvas) { cursor: grab; }
  .saturn :deep(canvas:active) { cursor: grabbing; }
}
.saturn.ready :deep(canvas) { opacity: 1; }
</style>
