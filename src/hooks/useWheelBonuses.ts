import { useEffect, useState } from 'react'

export const WHEEL_DB_URL = 'https://cyberx-wheel-api.sorokin1969s.workers.dev/api/public/rating'
export const RATING_URL = 'https://sorokin1969s-hash.github.io/cyberx-season2/#/rating'
const REFRESH_MS = 20000

interface PublicTotals {
  spins: number
  points: number
  energy: number
  money: number
}

/** Живые счётчики из публичного API: без полных телефонов и истории призов. */
export function useWheelBonuses() {
  const [total, setTotal] = useState<number | null>(null)
  const [energy, setEnergy] = useState<number | null>(null)
  const [money, setMoney] = useState<number | null>(null)
  const [spins, setSpins] = useState<number | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let alive = true
    let timer: ReturnType<typeof setTimeout>

    const load = async () => {
      try {
        const res = await fetch(WHEEL_DB_URL, { cache: 'no-store' })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = (await res.json()) as { totals?: PublicTotals }
        if (!data.totals) throw new Error('Missing public totals')
        if (alive) {
          setTotal(Number(data.totals.points) || 0)
          setEnergy(Number(data.totals.energy) || 0)
          setMoney(Number(data.totals.money) || 0)
          setSpins(Number(data.totals.spins) || 0)
          setLoaded(true)
        }
      } catch {
        // Сохраняем последнее удачное значение до следующего обновления.
      } finally {
        if (alive) timer = setTimeout(load, REFRESH_MS)
      }
    }

    void load()
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [])

  return { total, energy, money, spins, loaded }
}

export const fmt = (n: number) => n.toLocaleString('ru-RU')
