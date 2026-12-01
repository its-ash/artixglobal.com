export interface Quote { sym: string, px: number, chg: number, dir: 1 | -1 | 0, dp: number }

const BASE: [string, number, number, number][] = [
  ['XAU/USD', 2386.4, 2, 0.42], ['XAG/USD', 28.62, 3, 0.31], ['EUR/USD', 1.0842, 5, 0.14], ['GBP/USD', 1.2715, 5, -0.09],
  ['USD/JPY', 151.38, 3, 0.22], ['US500', 5248.1, 1, 0.56], ['UK100', 8143.6, 1, 0.19], ['BTC/USD', 67420, 0, 1.84],
  ['ETH/USD', 3478.2, 1, 1.12], ['WTI', 81.24, 2, -0.35], ['BRENT', 85.67, 2, -0.28], ['AAPL', 189.84, 2, 0.64], ['TSLA', 178.21, 2, -0.47]
]

const quotes = ref<Quote[]>(BASE.map(([sym, px, dp, chg]) => ({ sym, px, chg, dir: 0, dp })))

export const useFeed = (_active?: Ref<boolean>) => quotes

export const sparkPath = (seed: number, w = 120, h = 40, n = 32) => {
  let s = seed * 9301 + 49297
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  let v = 0.5
  const pts = Array.from({ length: n }, (_, i) => {
    v = Math.min(0.95, Math.max(0.05, v + (rnd() - 0.46) * 0.18))
    return [(i / (n - 1)) * w, h - v * h] as const
  })
  return pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
}
