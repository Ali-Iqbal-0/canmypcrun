// Node test for the shared current-PC store (data/currentPc.js).
// Run from frontend/:  node src/data/currentPc.test.mjs
// Stubs localStorage + window; never touches the network or the DOM.
// Exit code 0 = all checks pass.
import assert from 'node:assert'

const store = new Map()
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
}
class FakeEvent {
  constructor(type, init = {}) { this.type = type; this.detail = init.detail }
}
globalThis.CustomEvent = FakeEvent
globalThis.window = {
  _listeners: {},
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => true,
}

const { loadCurrentPc, saveCurrentPc, normalizePc, shortCpu, shortGpu, pcChipLabel, CURRENT_PC_KEY } =
  await import('./currentPc.js')
const { TEST_PC } = await import('./hardware.js')

let passed = 0
function check(name, fn) {
  fn()
  passed += 1
  console.log(`ok - ${name}`)
}

// 1. Empty storage -> Test PC defaults
check('empty storage loads TEST_PC', () => {
  assert.deepEqual(loadCurrentPc(), TEST_PC)
})

// 2. Save -> load round-trip (the Builder "Load" path)
const myPc = { cpu: 'AMD Ryzen 5 5600', gpu: 'AMD RX 6600 8GB', ram: 32, vram: 8, storage: 1000, os: 'Windows 10' }
check('save/load round-trip', () => {
  saveCurrentPc(myPc)
  assert.deepEqual(loadCurrentPc(), myPc)
  assert.equal(JSON.parse(store.get(CURRENT_PC_KEY)).cpu, 'AMD Ryzen 5 5600')
})

// 3. Invalid stored values fall back to TEST_PC parts (never a broken select)
check('invalid stored values fall back to TEST_PC', () => {
  const bad = normalizePc({ cpu: 'Fake CPU 9999', gpu: 'Fake GPU 9999', ram: 999, vram: 0, storage: -5, os: 'MS-DOS' })
  assert.deepEqual(bad, TEST_PC)
  store.set(CURRENT_PC_KEY, JSON.stringify({ cpu: 'Fake CPU 9999', gpu: 'Fake GPU 9999', ram: 999, os: 'MS-DOS' }))
  assert.deepEqual(loadCurrentPc(), TEST_PC)
})

// 4. Corrupted stored JSON falls back to TEST_PC
check('corrupted JSON falls back to TEST_PC', () => {
  store.set(CURRENT_PC_KEY, '{not json')
  assert.deepEqual(loadCurrentPc(), TEST_PC)
})

// 5. Short chip labels (Navbar)
check('shortCpu/shortGpu labels', () => {
  assert.equal(shortCpu('Intel Core i5-12400F'), 'i5-12400F')
  assert.equal(shortCpu('AMD Ryzen 5 5600'), 'Ryzen 5 5600')
  assert.equal(shortCpu('AMD FX-8300'), 'FX-8300')
  assert.equal(shortGpu('NVIDIA RTX 2060 6GB'), 'RTX 2060')
  assert.equal(shortGpu('AMD RX 6600 8GB'), 'RX 6600')
  assert.equal(shortGpu('NVIDIA GeForce GTX 1060 6GB'), 'GTX 1060')
  assert.equal(pcChipLabel(TEST_PC), 'i5-12400F · RTX 2060 · 16GB')
  assert.equal(pcChipLabel(myPc), 'Ryzen 5 5600 · RX 6600 · 32GB')
})

console.log(`\n${passed}/5 currentPc checks passed`)
