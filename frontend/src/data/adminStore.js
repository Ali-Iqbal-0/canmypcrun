// Local-only admin / account store (browser localStorage).
// NOT a server, NOT real authentication: everything here lives only in the
// visitor's own browser. The Admin PIN below is a local gate to stop a
// casual visitor clicking around — it is not security. Real accounts and
// real admin auth are Phase 4 (free Clerk or Auth.js option, see DEPLOY.md).
// Admin-added games/hardware/benchmarks are stored here and merged over the
// seed data on the next page load. Benchmark rows added here are labelled
// "Unverified — user submitted" and are NEVER fed into the FPS estimator
// until a human verifies them against a named source.

const KEYS = {
  games: 'canmypcrun.adminGames',
  deletedGames: 'canmypcrun.adminDeletedGames',
  cpus: 'canmypcrun.adminCpus',
  gpus: 'canmypcrun.adminGpus',
  benchmarks: 'canmypcrun.adminBenchmarks',
  account: 'canmypcrun.account',
  adminPin: 'canmypcrun.adminPin',
}

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

// --- Games: array of full game objects; matching slug overrides the seed game.
export function getAdminGames() { return load(KEYS.games, []) }
export function saveAdminGame(game) {
  const list = getAdminGames().filter((g) => g.slug !== game.slug)
  list.push(game)
  save(KEYS.games, list)
}
export function deleteAdminGame(slug) {
  save(KEYS.games, getAdminGames().filter((g) => g.slug !== slug))
  const deleted = new Set(load(KEYS.deletedGames, []))
  deleted.add(slug)
  save(KEYS.deletedGames, [...deleted])
}
export function getDeletedGameSlugs() { return load(KEYS.deletedGames, []) }
export function undeleteGame(slug) {
  save(KEYS.deletedGames, getDeletedGameSlugs().filter((s) => s !== slug))
}

// --- Hardware additions (merged over the seed CPU/GPU lists).
export function getAdminCpus() { return load(KEYS.cpus, []) }
export function getAdminGpus() { return load(KEYS.gpus, []) }
export function saveAdminCpu(cpu) {
  const list = getAdminCpus().filter((c) => c.name !== cpu.name)
  list.push(cpu)
  save(KEYS.cpus, list)
}
export function saveAdminGpu(gpu) {
  const list = getAdminGpus().filter((g) => g.name !== gpu.name)
  list.push(gpu)
  save(KEYS.gpus, list)
}
export function deleteAdminCpu(name) { save(KEYS.cpus, getAdminCpus().filter((c) => c.name !== name)) }
export function deleteAdminGpu(name) { save(KEYS.gpus, getAdminGpus().filter((g) => g.name !== name)) }

// --- Benchmark rows (unverified by default; never used by the estimator).
export function getAdminBenchmarks() { return load(KEYS.benchmarks, []) }
export function saveAdminBenchmark(row) {
  save(KEYS.benchmarks, [...getAdminBenchmarks(), { ...row, id: Date.now(), status: 'Unverified — user submitted', createdAt: new Date().toISOString() }])
}
export function deleteAdminBenchmark(id) {
  save(KEYS.benchmarks, getAdminBenchmarks().filter((b) => b.id !== id))
}
export function verifyAdminBenchmark(id) {
  save(KEYS.benchmarks, getAdminBenchmarks().map((b) => (b.id === id ? { ...b, status: 'Verified — check source before using' } : b)))
}

// --- Local account profile (name/email only, stored in this browser).
export function getAccount() { return load(KEYS.account, null) }
export function saveAccount(profile) { save(KEYS.account, { ...profile, updatedAt: new Date().toISOString() }) }
export function clearAccount() { localStorage.removeItem(KEYS.account) }

// --- Admin PIN (local gate only — see header comment).
export function getAdminPin() { return load(KEYS.adminPin, null) }
export function setAdminPin(pin) { save(KEYS.adminPin, pin) }
