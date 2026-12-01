<script setup lang="ts">
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { NEON, NEON_RED } from '~/utils/site'
import { damp } from '~/utils/gl'

const host = ref<HTMLElement | null>(null)
let stop = () => {}

onMounted(async () => {
  const el = host.value
  if (!el) return
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const small = matchMedia('(max-width: 767px), (pointer: coarse)').matches
  const THREE = await import('three')
  let renderer: InstanceType<typeof THREE.WebGLRenderer>
  try {
    renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'default' })
  } catch {
    return
  }
  renderer.setPixelRatio(1)
  renderer.setClearColor(0x000000, 0)
  el.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(42, 1, 0.1, 60)
  cam.position.set(0, 3.4, 9)
  cam.lookAt(0, 0, -2)

  const [sx, sz] = small ? [56, 28] : [84, 42]
  const geo = new THREE.PlaneGeometry(26, 14, sx, sz)
  geo.rotateX(-Math.PI / 2)
  const SIZE = small ? 3.2 : 2.9
  const u = {
    uTime: { value: 4 },
    uSize: { value: SIZE },
    uNeon: { value: new THREE.Color(NEON) },
    uRed: { value: new THREE.Color(NEON_RED) }
  }
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float uTime, uSize;
      uniform vec3 uNeon, uRed;
      varying vec3 vC; varying float vA;
      float wave(vec2 p, float t){
        return sin(p.x*.45 + t*.8)*.55 + sin(p.x*1.1 - p.y*.6 + t*1.3)*.22 + cos(p.y*.8 + t*.6)*.3;
      }
      void main(){
        vec3 p = position;
        float h = wave(p.xz, uTime);
        p.y = h - 1.2;
        vec4 mv = modelViewMatrix*vec4(p, 1.);
        float k = smoothstep(-.7, .9, h);
        vC = mix(uRed, uNeon, k);
        vA = (.25 + .75*k)*smoothstep(-22., -6., mv.z)*(1. - smoothstep(-4., -2., mv.z));
        gl_PointSize = uSize*(7./-mv.z);
        gl_Position = projectionMatrix*mv;
      }`,
    fragmentShader: `
      varying vec3 vC; varying float vA;
      void main(){
        float d = length(gl_PointCoord - .5);
        if (d > .5) discard;
        gl_FragColor = vec4(vC, vA*smoothstep(.5, .1, d)*.85);
      }`
  })
  const pts = new THREE.Points(geo, mat)
  scene.add(pts)

  let raf = 0
  let prev = 0
  let t = 4
  let targetT = 4

  const draw = (val: number) => {
    u.uTime.value = val
    pts.rotation.y = (val - 4) * 0.045
    renderer.render(scene, cam)
  }

  const resize = () => {
    const w = Math.max(1, el.clientWidth)
    const h = Math.max(1, el.clientHeight)
    renderer.setSize(w, h, false)
    cam.aspect = w / h
    cam.updateProjectionMatrix()
    draw(t)
  }

  const step = (now: number) => {
    const dt = Math.min((now - (prev || now)) / 1000, 0.05)
    prev = now
    t = damp(t, targetT, 7, dt)
    draw(t)
    if (Math.abs(targetT - t) < 0.0015) {
      t = targetT
      draw(t)
      raf = 0
      return
    }
    raf = requestAnimationFrame(step)
  }

  const wake = () => {
    if (reduce || document.hidden || raf) return
    prev = 0
    raf = requestAnimationFrame(step)
  }

  const st = ScrollTrigger.create({
    trigger: el.closest('section') ?? el,
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: (s) => {
      targetT = 4 + s.progress * 7.5
      wake()
    }
  })

  const ro = new ResizeObserver(resize)
  ro.observe(el)
  resize()
  el.classList.add('on')

  stop = () => {
    if (raf) cancelAnimationFrame(raf)
    st.kill()
    ro.disconnect()
    geo.dispose()
    mat.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    renderer.domElement.remove()
  }
})

onBeforeUnmount(() => stop())
</script>

<template>
  <div ref="host" class="pf absolute inset-0 -z-10 [&>canvas]:size-full" aria-hidden="true" />
</template>

<style scoped>
.pf { opacity: 0; transition: opacity 900ms var(--ease-out-quart); }
.pf.on { opacity: 1; }
</style>
