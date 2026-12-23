// Compatibility scoring — IDENTICAL documented logic to backend/utils/scoring.js.
// Component scores are 0–100; overall score weights:
//   CPU 30%, GPU 40%, RAM 15%, VRAM 10%, Storage/OS 5%.
// scoreComponent: below min 0–50, min–rec 50–85, above rec 85–100 (capped),
// saturating exponentially above recommended:
//   score = 85 + 15 * (1 - exp(-15 * (user-rec)/rec))
// Rationale: "recommended" already means the game runs well, so a small
// headroom above it quickly approaches 100 (diminishing returns), while a
// large headroom still cannot exceed 100. The formula uses the RELATIVE
// headroom (user-rec)/rec, so it is scale-invariant: the backend passes
// RAM/VRAM as tier scores (GB*6 / GB*12) and the frontend passes raw GB,
// yet both produce identical component scores. This is the CANONICAL
// model (unified 23 Dec 2026 with the Space audit): Test PC scores
// GTA V 100 and RDR2 95.
// Tiers: >=90 Excellent Compatibility, 75–89 Good, 60–74 Playable,
//   40–59 Low Performance, <40 Not Recommended.
// Bottleneck = lowest RAW component score among CPU/GPU/RAM/VRAM.

import { getCpu, getGpu } from '../data/hardware.js'

export function scoreComponent(user, min, rec) {
  if (user == null) return 0
  if (user < min) return min === 0 ? 50 : Math.round((user / min) * 50)
  if (user < rec) return Math.round(50 + ((user - min) / Math.max(rec - min, 1)) * 35)
  if (rec <= 0) return 100
  return Math.min(100, Math.round(85 + 15 * (1 - Math.exp(-15 * (user - rec) / rec))))
}

export function tierForScore(score) {
  if (score >= 90) return 'Excellent Compatibility'
  if (score >= 75) return 'Good'
  if (score >= 60) return 'Playable'
  if (score >= 40) return 'Low Performance'
  return 'Not Recommended'
}

function normTier(tier) {
  return String(tier || '').replace(' Compatibility', '').replace(' Performance', '')
}

export function tierColor(tier) {
  switch (normTier(tier)) {
    case 'Excellent': return 'bg-emerald-500'
    case 'Good': return 'bg-green-500'
    case 'Playable': return 'bg-amber-400'
    case 'Low': return 'bg-orange-500'
    default: return 'bg-red-500'
  }
}

export function tierTextColor(tier) {
  switch (normTier(tier)) {
    case 'Excellent': return 'text-emerald-400'
    case 'Good': return 'text-green-400'
    case 'Playable': return 'text-amber-400'
    case 'Low': return 'text-orange-400'
    default: return 'text-red-400'
  }
}

/**
 * Full compatibility analysis for a game + PC.
 * pc: { cpu, gpu, ram, vram, storage, os }
 * cpu/gpu may be a hardware name (looked up in the DB) or a raw tier score.
 */
export function analyzeCompatibility(game, pc) {
  const cpuScore = typeof pc.cpu === 'number' ? pc.cpu : (getCpu(pc.cpu)?.score ?? 0)
  const gpuEntry = typeof pc.gpu === 'number' ? null : getGpu(pc.gpu)
  const gpuScore = typeof pc.gpu === 'number' ? pc.gpu : (gpuEntry?.score ?? 0)
  const vram = pc.vram ?? gpuEntry?.vram ?? 0
  const ram = pc.ram ?? 0
  const storage = pc.storage ?? 0
  const os = pc.os ? String(pc.os) : ''

  const cpuTier = scoreComponent(cpuScore, game.minCpuScore, game.recCpuScore)
  const gpuTier = scoreComponent(gpuScore, game.minGpuScore, game.recGpuScore)
  const ramTier = scoreComponent(ram, game.minRequirements.ram, game.recRequirements.ram)
  const vramTier = scoreComponent(vram, game.minRequirements.vram, game.recRequirements.vram)
  // Storage/OS (backend logic): 100 if storage covers requirement and OS is
  // compatible, 60 if OS mismatches, 40 if storage is short.
  const osOk = !os || os.toLowerCase().includes('windows')
  const storageTier = storage < game.minRequirements.storage ? 40 : !osOk ? 60 : 100

  const overall = Math.round(
    cpuTier * 0.3 + gpuTier * 0.4 + ramTier * 0.15 + vramTier * 0.1 + storageTier * 0.05,
  )
  const tier = tierForScore(overall)

  // Bottleneck = lowest raw component score (not weighted contribution).
  const raw = { CPU: cpuTier, GPU: gpuTier, RAM: ramTier, VRAM: vramTier }
  const bottleneckName = Object.entries(raw).sort((a, b) => a[1] - b[1])[0][0]
  const bottleneck = `${bottleneckName} bottleneck`

  const reasons = []
  if (cpuScore >= game.recCpuScore) reasons.push(`CPU: ${pc.cpu} (tier ${cpuScore}) meets or beats the recommended ${game.recRequirements.cpu} (tier ${game.recCpuScore}).`)
  else if (cpuScore >= game.minCpuScore) reasons.push(`CPU: ${pc.cpu} (tier ${cpuScore}) meets the minimum ${game.minRequirements.cpu} (tier ${game.minCpuScore}) but is below the recommended ${game.recRequirements.cpu} (tier ${game.recCpuScore}).`)
  else reasons.push(`CPU: ${pc.cpu} (tier ${cpuScore}) is below the minimum ${game.minRequirements.cpu} (tier ${game.minCpuScore}).`)
  if (gpuScore >= game.recGpuScore) reasons.push(`GPU: ${pc.gpu} (tier ${gpuScore}) meets or beats the recommended ${game.recRequirements.gpu} (tier ${game.recGpuScore}).`)
  else if (gpuScore >= game.minGpuScore) reasons.push(`GPU: ${pc.gpu} (tier ${gpuScore}) meets the minimum ${game.minRequirements.gpu} (tier ${game.minGpuScore}) but is below the recommended ${game.recRequirements.gpu} (tier ${game.recGpuScore}).`)
  else reasons.push(`GPU: ${pc.gpu} (tier ${gpuScore}) is below the minimum ${game.minRequirements.gpu} (tier ${game.minGpuScore}).`)
  if (ram >= game.recRequirements.ram) reasons.push(`RAM: ${ram}GB meets or beats the recommended ${game.recRequirements.ram}GB.`)
  else if (ram >= game.minRequirements.ram) reasons.push(`RAM: ${ram}GB meets the minimum ${game.minRequirements.ram}GB but is below the recommended ${game.recRequirements.ram}GB.`)
  else reasons.push(`RAM: ${ram}GB is below the minimum ${game.minRequirements.ram}GB.`)
  if (vram >= game.recRequirements.vram) reasons.push(`VRAM: ${vram}GB meets or beats the recommended ${game.recRequirements.vram}GB.`)
  else if (vram >= game.minRequirements.vram) reasons.push(`VRAM: ${vram}GB meets the minimum ${game.minRequirements.vram}GB but is below the recommended ${game.recRequirements.vram}GB.`)
  else reasons.push(`VRAM: ${vram}GB is below the minimum ${game.minRequirements.vram}GB.`)
  if (storage >= game.minRequirements.storage && osOk) reasons.push(`Storage/OS: ${storage}GB available covers the required ${game.minRequirements.storage}GB and the OS is compatible.`)
  if (storage < game.minRequirements.storage) reasons.push(`Storage: only ${storage}GB available, ${game.title} needs ${game.minRequirements.storage}GB.`)

  return {
    score: overall,
    tier,
    bottleneck,
    reasons,
    breakdown: {
      cpu: Math.round(cpuTier),
      gpu: Math.round(gpuTier),
      ram: Math.round(ramTier),
      vram: Math.round(vramTier),
      storage: Math.round(storageTier),
    },
    cpuScore,
    gpuScore,
  }
}

const RES_MULT = { '720p': 1.45, '1080p': 1.0, '1440p': 0.68, '4K': 0.42 }
const SETTINGS_MULT = { Low: 1.35, Medium: 1.0, High: 0.78, Ultra: 0.6 }

/**
 * FPS estimate — CANONICAL saturating model (unified 23 Dec 2026, same as
 * backend/utils/scoring.js). This is a heuristic estimate, NEVER a benchmark.
 *   base(1080p Medium) = 180 * (1 - exp(-gpuTier/50)) * sqrt(45 / recGpuScore)
 * The GPU term saturates: doubling a fast GPU does not double FPS
 * (diminishing returns, CPU/game-engine ceiling). The game term makes
 * lighter games (low recommended-GPU score, e.g. GTA V rec 35) run faster
 * than demanding games (e.g. RDR2 rec 62) on the same hardware — the old
 * linear model wrongly gave every game the same FPS.
 * Resolution multipliers: 720p 1.45 / 1080p 1.0 / 1440p 0.68 / 4K 0.42.
 * Settings multipliers: Low 1.35 / Medium 1.0 / High 0.78 / Ultra 0.60.
 * CPU cap −15% if cpuTier < gpuTier − 20; RAM < 8 GB −10%.
 * Range: min = avg x 0.80, max = avg x 1.20 (estimate uncertainty, ±20%).
 * Test PC (RTX 2060, tier 65): GTA V 1080p High ≈ 116 avg (93–139);
 * RDR2 1080p High ≈ 87 avg (70–104). Labelled "Estimated — Low confidence".
 */
export function estimateFps(game, pc, resolution = '1080p', settings = 'Medium') {
  const analysis = analyzeCompatibility(game, pc)
  const gpuTier = analysis.gpuScore ?? 40
  const cpuTier = analysis.cpuScore ?? 40
  const demand = Math.sqrt(45 / Math.max(game.recGpuScore || 45, 1))
  let avg = 180 * (1 - Math.exp(-gpuTier / 50)) * demand
  let cpuBottleneck = false
  if (cpuTier < gpuTier - 20) { avg *= 0.85; cpuBottleneck = true }
  if ((pc.ram ?? 0) < 8) avg *= 0.9
  avg = Math.max(1, Math.round(avg * (RES_MULT[resolution] ?? 1) * (SETTINGS_MULT[settings] ?? 1)))
  const minFps = Math.max(1, Math.round(avg * 0.8))
  const maxFps = Math.round(avg * 1.2)
  return {
    estimated: true,
    confidence: 'Low',
    label: 'Estimated — Low confidence',
    avgFps: avg,
    minFps,
    maxFps,
    resolution,
    settings,
    cpuBottleneck,
    compatibilityScore: analysis.score,
    tier: analysis.tier,
    note: 'This is a rough estimate from a saturating GPU-tier model with a per-game demand factor (recommended GPU score), not a measured benchmark. No fabricated benchmark data is used.',
    methodology: 'base FPS (1080p Medium) = 180 * (1 - exp(-gpuTier/50)) * sqrt(45 / recGpuScore); resolution 720p 1.45, 1080p 1.0, 1440p 0.68, 4K 0.42; settings Low 1.35, Medium 1.0, High 0.78, Ultra 0.60; CPU cap -15% if CPU tier is 20+ below GPU tier; RAM <8GB -10%; min = avg x 0.80, max = avg x 1.20.',
  }
}
