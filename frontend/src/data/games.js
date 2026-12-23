import { getAdminGames, getDeletedGameSlugs } from './adminStore.js'

// Seed game data — mirrors the backend seed data so the site works fully
// offline (demo mode) when the API at http://localhost:5000 is unreachable.
// System requirements are the publishers' official specs.

export const GAMES = [
  {
    slug: 'gta-5-pc-requirements',
    title: 'Grand Theft Auto V',
    description:
      'Los Santos is a sprawling sun-soaked metropolis full of self-help gurus, starlets and fading celebrities. Amid this madness, three very different criminals plot their own chances of survival and success in Grand Theft Auto V.',
    releaseDate: '2015-04-14',
    genre: ['Action', 'Adventure', 'Open World'],
    developer: 'Rockstar North',
    publisher: 'Rockstar Games',
    minRequirements: {
      cpu: 'Intel Core 2 Quad Q6600 / AMD Phenom 9850',
      gpu: 'NVIDIA 9800 GT 1GB / AMD HD 4870 1GB',
      ram: 4,
      vram: 1,
      storage: 72,
      os: 'Windows 8.1 64-bit',
      directX: 'DirectX 10',
    },
    recRequirements: {
      cpu: 'Intel Core i5-3470 / AMD FX-8350',
      gpu: 'NVIDIA GTX 660 2GB / AMD HD 7870 2GB',
      ram: 8,
      vram: 2,
      storage: 72,
      os: 'Windows 8.1 64-bit',
      directX: 'DirectX 11',
    },
    minCpuScore: 20,
    recCpuScore: 45,
    minGpuScore: 15,
    recGpuScore: 35,
    seoTitle: 'Can My PC Run GTA 5? GTA V System Requirements & FPS',
    seoDescription:
      'Check if your PC can run GTA 5. Compare your CPU, GPU and RAM against the official minimum and recommended requirements and get an estimated FPS.',
  },
  {
    slug: 'red-dead-redemption-2-pc-requirements',
    title: 'Red Dead Redemption 2',
    description:
      'America, 1899. The end of the Wild West era has begun. Arthur Morgan and the Van der Linde gang are forced to flee across a harsh, unforgiving heartland in Rockstar’s epic tale of outlaw life.',
    releaseDate: '2019-11-05',
    genre: ['Action', 'Adventure', 'Open World'],
    developer: 'Rockstar Games',
    publisher: 'Rockstar Games',
    minRequirements: {
      cpu: 'Intel Core i5-2500K / AMD FX-6300',
      gpu: 'NVIDIA GTX 770 2GB / AMD Radeon R9 280 3GB',
      ram: 8,
      vram: 2,
      storage: 150,
      os: 'Windows 7 64-bit',
      directX: 'DirectX 12',
    },
    recRequirements: {
      cpu: 'Intel Core i7-4770K / AMD Ryzen 5 1500X',
      gpu: 'NVIDIA GTX 1060 6GB / AMD Radeon RX 480 4GB',
      ram: 12,
      vram: 4,
      storage: 150,
      os: 'Windows 10 64-bit',
      directX: 'DirectX 12',
    },
    minCpuScore: 50,
    recCpuScore: 68,
    minGpuScore: 45,
    recGpuScore: 62,
    seoTitle: 'Can My PC Run Red Dead Redemption 2? RDR2 System Requirements & FPS',
    seoDescription:
      'Check if your PC can run Red Dead Redemption 2. Compare your specs against the official minimum and recommended requirements and get an estimated FPS.',
  },
  {
    slug: 'fortnite-pc-requirements',
    title: 'Fortnite',
    description:
      'Fortnite is a free-to-play battle royale where 100 players fight to be the last one standing. Build, loot and outplay your opponents across an ever-changing island.',
    releaseDate: '2017-07-25',
    genre: ['Battle Royale', 'Shooter', 'Multiplayer'],
    developer: 'Epic Games',
    publisher: 'Epic Games',
    minRequirements: {
      cpu: 'Intel Core i3-3225',
      gpu: 'Intel HD 4000',
      ram: 8,
      vram: 1,
      storage: 26,
      os: 'Windows 7/8/10 64-bit',
      directX: 'DirectX 11',
    },
    recRequirements: {
      cpu: 'Intel Core i5-7300U',
      gpu: 'NVIDIA GTX 960 / AMD R9 280',
      ram: 8,
      vram: 2,
      storage: 26,
      os: 'Windows 10 64-bit',
      directX: 'DirectX 11',
    },
    minCpuScore: 35,
    recCpuScore: 55,
    minGpuScore: 20,
    recGpuScore: 40,
    seoTitle: 'Can My PC Run Fortnite? Fortnite System Requirements & FPS',
    seoDescription:
      'Check if your PC can run Fortnite. Compare your CPU, GPU and RAM against the official minimum and recommended requirements and get an estimated FPS.',
  },
  {
    slug: 'cyberpunk-2077-pc-requirements',
    title: 'Cyberpunk 2077',
    description:
      'Cyberpunk 2077 is an open-world action-adventure RPG set in Night City, a megalopolis obsessed with power, glamour and body modification. Play as V, a mercenary outlaw going after a one-of-a-kind implant.',
    releaseDate: '2020-12-10',
    genre: ['RPG', 'Action', 'Open World'],
    developer: 'CD Projekt Red',
    publisher: 'CD Projekt',
    minRequirements: {
      cpu: 'Intel Core i5-3570K / AMD FX-8310',
      gpu: 'NVIDIA GTX 780 3GB / AMD Radeon RX 470',
      ram: 8,
      vram: 3,
      storage: 70,
      os: 'Windows 7/10 64-bit',
      directX: 'DirectX 12',
    },
    recRequirements: {
      cpu: 'Intel Core i7-4790 / AMD Ryzen 3 3200G',
      gpu: 'NVIDIA GTX 1060 6GB / AMD Radeon R9 Fury',
      ram: 12,
      vram: 4,
      storage: 70,
      os: 'Windows 10 64-bit',
      directX: 'DirectX 12',
    },
    minCpuScore: 48,
    recCpuScore: 65,
    minGpuScore: 48,
    recGpuScore: 62,
    seoTitle: 'Can My PC Run Cyberpunk 2077? System Requirements & FPS',
    seoDescription:
      'Check if your PC can run Cyberpunk 2077. Compare your CPU, GPU and RAM against the official minimum and recommended requirements and get an estimated FPS.',
  },
  {
    slug: 'valorant-pc-requirements',
    title: 'Valorant',
    description:
      'Valorant is a free-to-play 5v5 tactical shooter from Riot Games. Blend precise gunplay with unique agent abilities in round-based combat where every decision matters.',
    releaseDate: '2020-06-02',
    genre: ['Shooter', 'Tactical', 'Multiplayer'],
    developer: 'Riot Games',
    publisher: 'Riot Games',
    minRequirements: {
      cpu: 'Intel Core i3-4150 / AMD Ryzen 3 1200',
      gpu: 'NVIDIA GeForce GT 730 1GB / AMD Radeon R7 240',
      ram: 4,
      vram: 1,
      storage: 22,
      os: 'Windows 7/8/10 64-bit',
      directX: 'DirectX 11',
    },
    recRequirements: {
      cpu: 'Intel Core i5-9400F / AMD Ryzen 5 2600X',
      gpu: 'NVIDIA GTX 1050 Ti / AMD Radeon R7 370',
      ram: 4,
      vram: 2,
      storage: 22,
      os: 'Windows 10 64-bit',
      directX: 'DirectX 11',
    },
    minCpuScore: 40,
    recCpuScore: 60,
    minGpuScore: 18,
    recGpuScore: 35,
    seoTitle: 'Can My PC Run Valorant? Valorant System Requirements & FPS',
    seoDescription:
      'Check if your PC can run Valorant. Compare your CPU, GPU and RAM against the official minimum and recommended requirements and get an estimated FPS.',
  },
  {
    slug: 'minecraft-pc-requirements',
    title: 'Minecraft',
    description:
      'Minecraft is a sandbox game about breaking and placing blocks. Explore infinite worlds, build anything from the simplest home to the grandest castle, and survive the night against hostile mobs.',
    releaseDate: '2011-11-18',
    genre: ['Sandbox', 'Adventure', 'Survival'],
    developer: 'Mojang Studios',
    publisher: 'Mojang Studios',
    minRequirements: {
      cpu: 'Intel Core i3-3210 / AMD A8-7600',
      gpu: 'Intel HD Graphics 4000 / AMD Radeon R5',
      ram: 4,
      vram: 1,
      storage: 1,
      os: 'Windows 7 or later',
      directX: 'DirectX 11',
    },
    recRequirements: {
      cpu: 'Intel Core i5-4690 / AMD A10-7800',
      gpu: 'NVIDIA GeForce 700 Series / AMD Radeon Rx 200 Series',
      ram: 8,
      vram: 2,
      storage: 1,
      os: 'Windows 10',
      directX: 'DirectX 11',
    },
    minCpuScore: 35,
    recCpuScore: 55,
    minGpuScore: 15,
    recGpuScore: 30,
    seoTitle: 'Can My PC Run Minecraft? Minecraft System Requirements & FPS',
    seoDescription:
      'Check if your PC can run Minecraft. Compare your CPU, GPU and RAM against the official minimum and recommended requirements and get an estimated FPS.',
  },
  {
    slug: 'elden-ring-pc-requirements',
    title: 'Elden Ring',
    description:
      'Elden Ring is an action RPG set in the Lands Between. Rise, Tarnished, and be guided by grace to brandish the power of the Elden Ring and become an Elden Lord in this vast world from FromSoftware.',
    releaseDate: '2022-02-25',
    genre: ['RPG', 'Action', 'Souls-like'],
    developer: 'FromSoftware',
    publisher: 'Bandai Namco Entertainment',
    minRequirements: {
      cpu: 'Intel Core i5-8400 / AMD Ryzen 3 3300X',
      gpu: 'NVIDIA GTX 1060 3GB / AMD RX 580 4GB',
      ram: 12,
      vram: 3,
      storage: 60,
      os: 'Windows 10 64-bit',
      directX: 'DirectX 12',
    },
    recRequirements: {
      cpu: 'Intel Core i7-8700K / AMD Ryzen 5 3600X',
      gpu: 'NVIDIA GTX 1070 8GB / AMD RX Vega 56 8GB',
      ram: 16,
      vram: 8,
      storage: 60,
      os: 'Windows 10/11 64-bit',
      directX: 'DirectX 12',
    },
    minCpuScore: 62,
    recCpuScore: 75,
    minGpuScore: 58,
    recGpuScore: 72,
    seoTitle: 'Can My PC Run Elden Ring? Elden Ring System Requirements & FPS',
    seoDescription:
      'Check if your PC can run Elden Ring. Compare your CPU, GPU and RAM against the official minimum and recommended requirements and get an estimated FPS.',
  },
  {
    slug: 'counter-strike-2-pc-requirements',
    title: 'Counter-Strike 2',
    description:
      'Counter-Strike 2 is the largest technical leap forward in Counter-Strike history. Built on the Source 2 engine, it modernises the legendary 5v5 tactical FPS with updated maps, dynamic smoke and sub-tick gameplay.',
    releaseDate: '2023-09-27',
    genre: ['Shooter', 'Tactical', 'Multiplayer'],
    developer: 'Valve',
    publisher: 'Valve',
    minRequirements: {
      cpu: 'Intel Core i5-750',
      gpu: '1GB VRAM, DirectX 11 compatible',
      ram: 8,
      vram: 1,
      storage: 85,
      os: 'Windows 10 64-bit',
      directX: 'DirectX 11',
    },
    recRequirements: {
      cpu: 'Intel Core i7-9700K',
      gpu: 'NVIDIA GTX 1060 6GB / AMD RX 580',
      ram: 16,
      vram: 6,
      storage: 85,
      os: 'Windows 10/11 64-bit',
      directX: 'DirectX 11',
    },
    minCpuScore: 35,
    recCpuScore: 70,
    minGpuScore: 20,
    recGpuScore: 62,
    seoTitle: 'Can My PC Run Counter-Strike 2? CS2 System Requirements & FPS',
    seoDescription:
      'Check if your PC can run Counter-Strike 2 (CS2). Compare your CPU, GPU and RAM against the official minimum and recommended requirements and get an estimated FPS.',
  },
]

export function getAllGames() {
  try {
    const deleted = new Set(getDeletedGameSlugs())
    const overrides = getAdminGames()
    const merged = GAMES.filter((g) => !deleted.has(g.slug)).map(
      (g) => overrides.find((o) => o.slug === g.slug) || g,
    )
    const custom = overrides.filter((o) => !GAMES.some((g) => g.slug === o.slug))
    return [...merged, ...custom]
  } catch {
    return GAMES
  }
}

export function getGameBySlug(slug) {
  return getAllGames().find((g) => g.slug === slug)
}

export const ALL_GENRES = [...new Set(GAMES.flatMap((g) => g.genre))].sort()
