// Hardware database — tier scores are a 0–100 relative performance scale
// used by the compatibility scorer. Higher = faster.
// Admin additions (localStorage, see data/adminStore.js) are merged over
// the seed lists at load; an admin entry with the same name overrides the
// seed entry. Safe in Node: adminStore.load() catches a missing localStorage.
import { getAdminCpus, getAdminGpus } from './adminStore.js'

function mergeHardware(seed, custom) {
  try {
    const byName = new Map(seed.map((x) => [x.name, x]))
    for (const x of custom || []) byName.set(x.name, x)
    return [...byName.values()]
  } catch {
    return seed
  }
}

const SEED_CPUS = [
  { name: 'Intel Core i3-12100F', brand: 'Intel', cores: 4, threads: 8, score: 55 },
  { name: 'Intel Core i5-12400F', brand: 'Intel', cores: 6, threads: 12, score: 72 },
  { name: 'Intel Core i7-12700K', brand: 'Intel', cores: 12, threads: 20, score: 88 },
  { name: 'AMD Ryzen 5 5600', brand: 'AMD', cores: 6, threads: 12, score: 70 },
  { name: 'AMD Ryzen 7 5800X', brand: 'AMD', cores: 8, threads: 16, score: 82 },
]

const SEED_GPUS = [
  { name: 'NVIDIA GTX 1650 4GB', brand: 'NVIDIA', vram: 4, score: 38 },
  { name: 'AMD RX 580 8GB', brand: 'AMD', vram: 8, score: 42 },
  { name: 'AMD RX 6600 8GB', brand: 'AMD', vram: 8, score: 62 },
  { name: 'NVIDIA RTX 2060 6GB', brand: 'NVIDIA', vram: 6, score: 65 },
  { name: 'NVIDIA RTX 3060 12GB', brand: 'NVIDIA', vram: 12, score: 74 },
  { name: 'NVIDIA RTX 4060 8GB', brand: 'NVIDIA', vram: 8, score: 80 },
]

export const CPUS = mergeHardware(SEED_CPUS, getAdminCpus())
export const GPUS = mergeHardware(SEED_GPUS, getAdminGpus())

export const RAM_OPTIONS = [4, 8, 12, 16, 32, 64]
export const OS_OPTIONS = ['Windows 11', 'Windows 10', 'Windows 8.1', 'Windows 7']

/** Demo / test PC used by the "Test PC" button and the homepage preview. */
export const TEST_PC = {
  cpu: 'Intel Core i5-12400F',
  gpu: 'NVIDIA RTX 2060 6GB',
  ram: 16,
  vram: 6,
  storage: 500,
  os: 'Windows 10',
}

export function getCpu(name) {
  return CPUS.find((c) => c.name === name)
}

export function getGpu(name) {
  return GPUS.find((g) => g.name === name)
}
