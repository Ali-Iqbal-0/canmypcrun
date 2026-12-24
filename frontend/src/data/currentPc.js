// Single source of truth for "my PC" across the whole site.
//
// Before this file existed, every page kept its own copy of the PC
// (Home, Analyzer, FpsCalculator, GameDetail, Recommendations all
// initialised from TEST_PC, and PcBuilder kept its own local state), so
// changing the PC in the Builder had zero effect anywhere else — the
// Navbar chip was even hardcoded text. Now every page reads/writes the
// same PC through useCurrentPc(), persisted in localStorage.
//
// Events: saveCurrentPc() writes localStorage and dispatches
// 'canmypcrun:current-pc-changed' (same-tab); the 'storage' event covers
// cross-tab changes. useCurrentPc() subscribes to both, so every mounted
// page updates live when the PC changes anywhere.
import { useEffect, useState } from 'react'
import { CPUS, GPUS, OS_OPTIONS, RAM_OPTIONS, TEST_PC } from './hardware.js'

export const CURRENT_PC_KEY = 'canmypcrun.currentPc'
export const CURRENT_PC_EVENT = 'canmypcrun:current-pc-changed'

/** The default PC (the Test PC) used on first visit and by "Load Test PC". */
export function defaultPc() {
  return { ...TEST_PC }
}

/**
 * Validate/normalise a stored PC. Unknown CPU/GPU names (e.g. an admin
 * entry that was deleted, or a saved build from an older hardware list)
 * fall back to the Test PC part; bad RAM/OS fall back too. Storage is
 * kept as any positive number (the Builder allows free-form GB input).
 */
export function normalizePc(raw) {
  const fallback = defaultPc()
  if (!raw || typeof raw !== 'object') return fallback
  const cpu = typeof raw.cpu === 'string' && CPUS.some((c) => c.name === raw.cpu) ? raw.cpu : fallback.cpu
  const gpu = typeof raw.gpu === 'string' && GPUS.some((g) => g.name === raw.gpu) ? raw.gpu : fallback.gpu
  const ram = RAM_OPTIONS.includes(raw.ram) ? raw.ram : fallback.ram
  const storage = typeof raw.storage === 'number' && Number.isFinite(raw.storage) && raw.storage > 0 ? Math.round(raw.storage) : fallback.storage
  const os = typeof raw.os === 'string' && OS_OPTIONS.includes(raw.os) ? raw.os : fallback.os
  const gpuEntry = GPUS.find((g) => g.name === gpu)
  const vram = typeof raw.vram === 'number' && Number.isFinite(raw.vram) && raw.vram > 0
    ? raw.vram
    : (gpuEntry?.vram ?? fallback.vram)
  return { cpu, gpu, ram, vram, storage, os }
}

export function loadCurrentPc() {
  try {
    const raw = localStorage.getItem(CURRENT_PC_KEY)
    if (!raw) return defaultPc()
    return normalizePc(JSON.parse(raw))
  } catch {
    return defaultPc()
  }
}

export function saveCurrentPc(pc) {
  const next = normalizePc(pc)
  try {
    localStorage.setItem(CURRENT_PC_KEY, JSON.stringify(next))
  } catch {
    // Private mode / storage full: the in-memory state still updates.
  }
  try {
    window.dispatchEvent(new CustomEvent(CURRENT_PC_EVENT, { detail: next }))
  } catch {
    // Non-browser environment (tests): ignore.
  }
  return next
}

/** Short chip labels, e.g. 'Intel Core i5-12400F' -> 'i5-12400F', 'NVIDIA RTX 2060 6GB' -> 'RTX 2060'. */
export function shortCpu(name) {
  return String(name || '')
    .replace(/^Intel Core\s+/i, '')
    .replace(/^Intel\s+/i, '')
    .replace(/^AMD\s+(?=Ryzen|FX|Phenom|A[0-9])/i, '')
    .trim()
}

export function shortGpu(name) {
  return String(name || '')
    .replace(/^NVIDIA GeForce\s+/i, '')
    .replace(/^NVIDIA\s+/i, '')
    .replace(/^GeForce\s+/i, '')
    .replace(/^AMD Radeon\s+/i, '')
    .replace(/^AMD\s+/i, '')
    .replace(/^Intel Arc\s+/i, 'Arc ')
    .replace(/\s+\d+(\.\d+)?\s*(GB|MB)\s*$/i, '')
    .trim()
}

export function pcChipLabel(pc) {
  const p = normalizePc(pc)
  return `${shortCpu(p.cpu)} · ${shortGpu(p.gpu)} · ${p.ram}GB`
}

/**
 * React hook: [pc, setPc]. setPc persists + notifies every subscriber.
 * Safe when localStorage is unavailable (falls back to in-memory state).
 */
export function useCurrentPc() {
  const [pc, setPcState] = useState(() => loadCurrentPc())

  useEffect(() => {
    const onChange = (e) => {
      if (e?.detail) setPcState(normalizePc(e.detail))
      else setPcState(loadCurrentPc())
    }
    const onStorage = (e) => {
      if (!e || e.key === CURRENT_PC_KEY) setPcState(loadCurrentPc())
    }
    window.addEventListener(CURRENT_PC_EVENT, onChange)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener(CURRENT_PC_EVENT, onChange)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  const setPc = (next) => {
    const saved = saveCurrentPc(typeof next === 'function' ? next(loadCurrentPc()) : next)
    setPcState(saved)
    return saved
  }

  return [pc, setPc]
}
