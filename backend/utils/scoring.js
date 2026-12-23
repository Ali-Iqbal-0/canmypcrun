/**
 * Scoring engine for CanMyPCRun.
 *
 * METHODOLOGY (documented, no fabricated benchmarks):
 * - Each hardware component gets a 0-100 score by comparing the user's tier
 *   score against the game's minimum and recommended tier scores:
 *     below minimum  -> scales 0-50
 *     minimum-rec    -> scales 50-85
 *     above recommended -> saturates 85-100 (capped at 100):
 *       score = 85 + 15 * (1 - exp(-15 * (user-rec)/rec))
 *       "Recommended" already means the game runs well, so a small headroom
 *       above it quickly approaches 100 (diminishing returns). The formula
 *       uses RELATIVE headroom, so it is scale-invariant: RAM/VRAM are
 *       passed here as tier scores (GB*6 / GB*12) while the frontend passes
 *       raw GB, yet both produce identical component scores.
 *       CANONICAL model, unified 23 Dec 2026 with the Space audit:
 *       Test PC scores GTA V 100 and RDR2 95.
 * - Component scores are combined with fixed weights:
 *     CPU 30%, GPU 40%, RAM 15%, VRAM 10%, Storage/OS 5%.
 * - Tiers: >=90 Excellent Compatibility, 75-89 Good, 60-74 Playable,
 *   40-59 Low Performance, <40 Not Recommended.
 * - FPS numbers from estimateFps are ESTIMATES derived from GPU tier score
 *   with resolution/settings multipliers — labelled Low confidence, never
 *   presented as measured benchmarks.
 */
const { CPUS, GPUS } = require('../data/seed');

function findCpu(name) {
  if (!name) return null;
  const n = String(name).toLowerCase();
  return CPUS.find(c => c.name.toLowerCase() === n) ||
    CPUS.find(c => c.name.toLowerCase().includes(n) || n.includes(c.name.toLowerCase())) || null;
}

function findGpu(name) {
  if (!name) return null;
  const n = String(name).toLowerCase();
  return GPUS.find(g => g.name.toLowerCase() === n) ||
    GPUS.find(g => g.name.toLowerCase().includes(n) || n.includes(g.name.toLowerCase())) || null;
}

/** Score one component (0-100) against min/rec tier scores. */
function scoreComponent(userScore, minScore, recScore) {
  if (userScore == null) return 0;
  if (userScore < minScore) {
    return minScore === 0 ? 50 : Math.round((userScore / minScore) * 50);
  }
  if (userScore < recScore) {
    return Math.round(50 + ((userScore - minScore) / (recScore - minScore)) * 35);
  }
  // Above recommended: saturate 85 -> 100 (see methodology header).
  if (recScore <= 0) return 100;
  return Math.min(100, Math.round(85 + 15 * (1 - Math.exp(-15 * (userScore - recScore) / recScore))));
}

function tierFor(score) {
  if (score >= 90) return 'Excellent Compatibility';
  if (score >= 75) return 'Good';
  if (score >= 60) return 'Playable';
  if (score >= 40) return 'Low Performance';
  return 'Not Recommended';
}

/**
 * Analyze a PC against a game.
 * @param {object} game - game object from seed/DB (with min/rec scores)
 * @param {object} pc - { cpu, gpu, ram, vram, storage, os }
 *   cpu/gpu may be a name (string) or a tierScore (number).
 *   ram/vram/storage in GB.
 */
function analyzeCompatibility(game, pc) {
  const reasons = [];
  const cpuEntry = typeof pc.cpu === 'string' ? findCpu(pc.cpu) : null;
  const gpuEntry = typeof pc.gpu === 'string' ? findGpu(pc.gpu) : null;
  const cpuScore = typeof pc.cpu === 'number' ? pc.cpu : (cpuEntry ? cpuEntry.tierScore : null);
  const gpuScore = typeof pc.gpu === 'number' ? pc.gpu : (gpuEntry ? gpuEntry.tierScore : null);
  const ram = Number(pc.ram) || 0;
  const vram = Number(pc.vram) || (gpuEntry ? gpuEntry.vram : 0);
  const storage = Number(pc.storage) || 0;
  const os = pc.os ? String(pc.os) : '';

  const cpu = scoreComponent(cpuScore, game.minCpuScore, game.recCpuScore);
  const gpu = scoreComponent(gpuScore, game.minGpuScore, game.recGpuScore);
  const ramScore = scoreComponent(ramToTier(ram), ramToTier(game.minRequirements.ram), ramToTier(game.recRequirements.ram));
  const vramScore = scoreComponent(vramToTier(vram), vramToTier(game.minRequirements.vram), vramToTier(game.recRequirements.vram));

  // Storage/OS: 100 if storage >= required and OS matches, else 60/40.
  let storageOs = 100;
  const osOk = !os || game.minRequirements.os.toLowerCase().includes(os.toLowerCase().split(' ')[0]) ||
    os.toLowerCase().includes('windows');
  if (storage < game.minRequirements.storage) { storageOs = 40; reasons.push(`Storage: only ${storage}GB available, ${game.title} needs ${game.minRequirements.storage}GB.`); }
  else if (!osOk) { storageOs = 60; reasons.push(`OS: ${os || 'unknown'} may not match the required ${game.minRequirements.os}.`); }

  // Reasons explaining WHY each component passes/fails vs min/rec.
  const cpuName = cpuEntry ? cpuEntry.name : (pc.cpu || 'Unknown CPU');
  if (cpuScore == null) reasons.push(`CPU: ${cpuName} is not in our database, so it could not be scored — treat this result with caution.`);
  else if (cpuScore >= game.recCpuScore) reasons.push(`CPU: ${cpuName} (tier ${cpuScore}) meets or beats the recommended ${game.recRequirements.cpu} (tier ${game.recCpuScore}).`);
  else if (cpuScore >= game.minCpuScore) reasons.push(`CPU: ${cpuName} (tier ${cpuScore}) meets the minimum ${game.minRequirements.cpu} (tier ${game.minCpuScore}) but is below the recommended ${game.recRequirements.cpu} (tier ${game.recCpuScore}).`);
  else reasons.push(`CPU: ${cpuName} (tier ${cpuScore}) is below the minimum ${game.minRequirements.cpu} (tier ${game.minCpuScore}).`);

  const gpuName = gpuEntry ? gpuEntry.name : (pc.gpu || 'Unknown GPU');
  if (gpuScore == null) reasons.push(`GPU: ${gpuName} is not in our database, so it could not be scored — treat this result with caution.`);
  else if (gpuScore >= game.recGpuScore) reasons.push(`GPU: ${gpuName} (tier ${gpuScore}) meets or beats the recommended ${game.recRequirements.gpu} (tier ${game.recGpuScore}).`);
  else if (gpuScore >= game.minGpuScore) reasons.push(`GPU: ${gpuName} (tier ${gpuScore}) meets the minimum ${game.minRequirements.gpu} (tier ${game.minGpuScore}) but is below the recommended ${game.recRequirements.gpu} (tier ${game.recGpuScore}).`);
  else reasons.push(`GPU: ${gpuName} (tier ${gpuScore}) is below the minimum ${game.minRequirements.gpu} (tier ${game.minGpuScore}).`);

  if (ram >= game.recRequirements.ram) reasons.push(`RAM: ${ram}GB meets or beats the recommended ${game.recRequirements.ram}GB.`);
  else if (ram >= game.minRequirements.ram) reasons.push(`RAM: ${ram}GB meets the minimum ${game.minRequirements.ram}GB but is below the recommended ${game.recRequirements.ram}GB.`);
  else reasons.push(`RAM: ${ram}GB is below the minimum ${game.minRequirements.ram}GB.`);

  if (vram >= game.recRequirements.vram) reasons.push(`VRAM: ${vram}GB meets or beats the recommended ${game.recRequirements.vram}GB.`);
  else if (vram >= game.minRequirements.vram) reasons.push(`VRAM: ${vram}GB meets the minimum ${game.minRequirements.vram}GB but is below the recommended ${game.recRequirements.vram}GB.`);
  else reasons.push(`VRAM: ${vram}GB is below the minimum ${game.minRequirements.vram}GB.`);

  if (storage >= game.minRequirements.storage && osOk) reasons.push(`Storage/OS: ${storage}GB available covers the required ${game.minRequirements.storage}GB and the OS is compatible.`);

  const breakdown = { cpu, gpu, ram: ramScore, vram: vramScore, storageOs };
  const score = Math.round(cpu * 0.30 + gpu * 0.40 + ramScore * 0.15 + vramScore * 0.10 + storageOs * 0.05);
  // Bottleneck = lowest RAW component score among CPU/GPU/RAM/VRAM
  // (not the lowest weighted contribution — VRAM's 10% weight would
  // otherwise always make it the "bottleneck" even at a perfect score).
  const raw = { CPU: cpu, GPU: gpu, RAM: ramScore, VRAM: vramScore };
  const bottleneck = Object.entries(raw).sort((a, b) => a[1] - b[1])[0][0] + ' bottleneck';

  return { score, tier: tierFor(score), breakdown, bottleneck, reasons };
}

// Map GB to a comparable tier scale so scoreComponent's min/rec logic works.
function ramToTier(gb) { return gb * 6; }   // 8GB -> 48, 16GB -> 96
function vramToTier(gb) { return gb * 12; } // 2GB -> 24, 6GB -> 72

const RES_MULT = { '720p': 1.45, '1080p': 1.0, '1440p': 0.68, '4K': 0.42 };
const SETTINGS_MULT = { Low: 1.35, Medium: 1.0, High: 0.78, Ultra: 0.60 };

/**
 * FPS estimate — CANONICAL saturating model (unified 23 Dec 2026, identical
 * to frontend/src/utils/scoring.js). NOT a benchmark.
 *   base(1080p Medium) = 180 * (1 - exp(-gpuTier/50)) * sqrt(45 / recGpuScore)
 * GPU term saturates (diminishing returns); game term makes lighter games
 * (low recommended-GPU score, e.g. GTA V rec 35) faster than demanding ones
 * (e.g. RDR2 rec 62) on the same hardware. Resolution/settings multipliers
 * and CPU/RAM caps as before. Range min = avg x 0.80, max = avg x 1.20.
 * Test PC (RTX 2060, tier 65): GTA V 1080p High ~116 avg (93-139);
 * RDR2 1080p High ~87 avg (70-104). Always Low confidence.
 */
function estimateFps(game, pc, resolution = '1080p', settings = 'Medium') {
  const gpuEntry = typeof pc.gpu === 'string' ? findGpu(pc.gpu) : null;
  const cpuEntry = typeof pc.cpu === 'string' ? findCpu(pc.cpu) : null;
  const gpuTier = typeof pc.gpu === 'number' ? pc.gpu : (gpuEntry ? gpuEntry.tierScore : 40);
  const cpuTier = typeof pc.cpu === 'number' ? pc.cpu : (cpuEntry ? cpuEntry.tierScore : 40);
  const ram = Number(pc.ram) || 8;

  const demand = Math.sqrt(45 / Math.max(game.recGpuScore || 45, 1));
  let base = 180 * (1 - Math.exp(-gpuTier / 50)) * demand; // 1080p Medium baseline
  let cpuBottleneck = false;
  if (cpuTier < gpuTier - 20) { base *= 0.85; cpuBottleneck = true; }
  if (ram < 8) base *= 0.90;

  const avg = Math.round(base * (RES_MULT[resolution] || 1.0) * (SETTINGS_MULT[settings] || 1.0));
  const minFps = Math.round(avg * 0.80);
  const maxFps = Math.round(avg * 1.20);

  return {
    estimated: true,
    confidence: 'Low',
    label: 'Estimated — Low confidence',
    game: game.slug,
    resolution,
    settings,
    avgFps: avg,
    minFps,
    maxFps,
    cpuBottleneck,
    note: 'This is a rough estimate from a saturating GPU-tier model with a per-game demand factor (recommended GPU score), not a measured benchmark. Real FPS varies with drivers, background apps and in-game scene. No fabricated benchmark data is used.',
    methodology: 'base FPS (1080p Medium) = 180 * (1 - exp(-gpuTier/50)) * sqrt(45 / recGpuScore); resolution multipliers 720p 1.45, 1080p 1.0, 1440p 0.68, 4K 0.42; settings multipliers Low 1.35, Medium 1.0, High 0.78, Ultra 0.60; CPU cap -15% if CPU tier is 20+ below GPU tier; RAM <8GB -10%; min = avg x 0.80, max = avg x 1.20.'
  };
}

module.exports = { scoreComponent, analyzeCompatibility, estimateFps, tierFor, findCpu, findGpu };
