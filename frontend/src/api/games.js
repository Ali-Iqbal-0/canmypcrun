import axios from 'axios'
import { GAMES, getAllGames, getGameBySlug } from '../data/games.js'

// On the live site the API is same-origin (/api). The old default
// (http://localhost:5000/api) made every live page wait for a 4s timeout
// against the visitor's own machine before falling back to bundled data.
const IS_LOCALHOST =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
const API_BASE =
  import.meta.env.VITE_API_URL || (IS_LOCALHOST ? 'http://localhost:5000/api' : '/api')

/**
 * Try the backend first; fall back to the bundled seed data when the
 * backend is unreachable (offline demo mode).
 */
export async function fetchGames() {
  try {
    const res = await axios.get(`${API_BASE}/games`, { timeout: 4000 })
    if (Array.isArray(res.data) && res.data.length > 0) return res.data
    return getAllGames()
  } catch {
    return getAllGames()
  }
}

export async function fetchGame(slug) {
  try {
    const res = await axios.get(`${API_BASE}/games/${slug}`, { timeout: 4000 })
    if (res.data) return res.data
    return getGameBySlug(slug)
  } catch {
    return getGameBySlug(slug)
  }
}
