// Seed data for CanMyPCRun.
// System requirements below are the REAL publisher specifications for each
// game (source: "Publisher specification"). Scores are internal tier scores
// (0-100) used by the compatibility engine, not publisher data.
// Benchmarks are NOT seeded here — see models/Benchmark.js.

const GAMES = [
  {
    slug: 'gta-5-pc-requirements',
    title: 'Grand Theft Auto V',
    description: 'Grand Theft Auto V is an open-world action-adventure game set in the sprawling city of Los Santos and the surrounding state of San Andreas. Players switch between three protagonists — Michael, Franklin and Trevor — as they pull off heists and explore one of the most detailed open worlds ever made.',
    releaseDate: new Date('2015-04-14'),
    genre: ['Action-Adventure', 'Open World'],
    developer: 'Rockstar North',
    publisher: 'Rockstar Games',
    coverImage: '',
    minRequirements: { cpu: 'Intel Core 2 Quad Q6600 / AMD Phenom 9850', gpu: 'NVIDIA 9800 GT 1GB / AMD HD 4870 1GB', ram: 4, vram: 1, storage: 72, os: 'Windows 7/8 64-bit', directX: 'DirectX 10' },
    recRequirements: { cpu: 'Intel Core i5-3470 / AMD FX-8350', gpu: 'NVIDIA GTX 660 2GB / AMD HD 7870 2GB', ram: 8, vram: 2, storage: 72, os: 'Windows 7/8 64-bit', directX: 'DirectX 10' },
    minCpuScore: 20, recCpuScore: 45, minGpuScore: 15, recGpuScore: 35,
    seoTitle: 'Can I Run GTA 5? GTA V PC System Requirements & FPS Check — CanMyPCRun',
    seoDescription: 'Check if your PC can run GTA 5. Compare your CPU, GPU, RAM and VRAM against the official minimum and recommended requirements for Grand Theft Auto V on PC.'
  },
  {
    slug: 'red-dead-redemption-2-pc-requirements',
    title: 'Red Dead Redemption 2',
    description: 'Red Dead Redemption 2 is Rockstar\'s epic western set in 1899 America, following outlaw Arthur Morgan and the Van der Linde gang as the age of outlaws comes to an end. It features a vast open world, a deep story and some of the most demanding graphics on PC.',
    releaseDate: new Date('2019-11-05'),
    genre: ['Action-Adventure', 'Open World', 'Western'],
    developer: 'Rockstar Studios',
    publisher: 'Rockstar Games',
    coverImage: '',
    minRequirements: { cpu: 'Intel Core i5-2500K / AMD FX-6300', gpu: 'NVIDIA GTX 770 2GB / AMD R9 280', ram: 8, vram: 2, storage: 150, os: 'Windows 10', directX: 'DirectX 12' },
    recRequirements: { cpu: 'Intel Core i7-4770K / AMD Ryzen 5 1500X', gpu: 'NVIDIA GTX 1060 6GB / AMD RX 480 4GB', ram: 12, vram: 4, storage: 150, os: 'Windows 10', directX: 'DirectX 12' },
    minCpuScore: 50, recCpuScore: 68, minGpuScore: 45, recGpuScore: 62,
    seoTitle: 'Can I Run Red Dead Redemption 2? RDR2 PC System Requirements — CanMyPCRun',
    seoDescription: 'Check if your PC can run Red Dead Redemption 2. Compare your hardware against the official minimum and recommended PC requirements for RDR2.'
  },
  {
    slug: 'fortnite-pc-requirements',
    title: 'Fortnite',
    description: 'Fortnite is Epic Games\' free-to-play battle royale where 100 players drop onto an island, loot weapons and fight to be the last one standing. Its building mechanics and constant seasonal updates keep it one of the most played games in the world.',
    releaseDate: new Date('2017-07-25'),
    genre: ['Battle Royale', 'Shooter'],
    developer: 'Epic Games',
    publisher: 'Epic Games',
    coverImage: '',
    minRequirements: { cpu: 'Intel Core i3-3225', gpu: 'Intel HD 4000', ram: 8, vram: 1, storage: 26, os: 'Windows 10', directX: 'DirectX 11' },
    recRequirements: { cpu: 'Intel Core i5-7300U', gpu: 'NVIDIA GTX 960 / AMD R9 280', ram: 8, vram: 2, storage: 26, os: 'Windows 10', directX: 'DirectX 11' },
    minCpuScore: 35, recCpuScore: 55, minGpuScore: 20, recGpuScore: 40,
    seoTitle: 'Can I Run Fortnite? Fortnite PC System Requirements — CanMyPCRun',
    seoDescription: 'Check if your PC can run Fortnite. Compare your CPU, GPU and RAM against the official minimum and recommended requirements.'
  },
  {
    slug: 'cyberpunk-2077-pc-requirements',
    title: 'Cyberpunk 2077',
    description: 'Cyberpunk 2077 is an open-world action RPG set in the neon-soaked Night City, where you play as V, a mercenary chasing a one-of-a-kind implant. It is known for its dense city, branching story and very demanding ray-traced graphics.',
    releaseDate: new Date('2020-12-10'),
    genre: ['Action RPG', 'Open World', 'Sci-Fi'],
    developer: 'CD Projekt Red',
    publisher: 'CD Projekt',
    coverImage: '',
    minRequirements: { cpu: 'Intel Core i5-3570K / AMD FX-8310', gpu: 'NVIDIA GTX 780 / AMD RX 470 3GB', ram: 8, vram: 3, storage: 70, os: 'Windows 7/10', directX: 'DirectX 12' },
    recRequirements: { cpu: 'Intel Core i7-4790 / AMD Ryzen 3 3200G', gpu: 'NVIDIA GTX 1060 6GB / AMD R9 Fury 4GB', ram: 12, vram: 4, storage: 70, os: 'Windows 7/10', directX: 'DirectX 12' },
    minCpuScore: 48, recCpuScore: 65, minGpuScore: 48, recGpuScore: 62,
    seoTitle: 'Can I Run Cyberpunk 2077? PC System Requirements & FPS Check — CanMyPCRun',
    seoDescription: 'Check if your PC can run Cyberpunk 2077. Compare your hardware against the official minimum and recommended PC requirements for Night City.'
  },
  {
    slug: 'valorant-pc-requirements',
    title: 'Valorant',
    description: 'Valorant is Riot Games\' free tactical 5v5 shooter where agents with unique abilities compete in precise, round-based gunplay. It is designed to run well on modest hardware, making it accessible to almost any PC.',
    releaseDate: new Date('2020-06-02'),
    genre: ['Tactical Shooter', 'FPS'],
    developer: 'Riot Games',
    publisher: 'Riot Games',
    coverImage: '',
    minRequirements: { cpu: 'Intel Core i3-4150 / AMD Ryzen 3 1200', gpu: 'NVIDIA GT 730 / AMD R7 240 1GB', ram: 4, vram: 1, storage: 22, os: 'Windows 10', directX: 'DirectX 11' },
    recRequirements: { cpu: 'Intel Core i5-9400F / AMD Ryzen 5 2600X', gpu: 'NVIDIA GTX 1050 Ti / AMD R7 370', ram: 4, vram: 2, storage: 22, os: 'Windows 10', directX: 'DirectX 11' },
    minCpuScore: 40, recCpuScore: 60, minGpuScore: 18, recGpuScore: 35,
    seoTitle: 'Can I Run Valorant? Valorant PC System Requirements — CanMyPCRun',
    seoDescription: 'Check if your PC can run Valorant. Compare your CPU, GPU and RAM against the official minimum and recommended requirements.'
  },
  {
    slug: 'minecraft-pc-requirements',
    title: 'Minecraft',
    description: 'Minecraft is Mojang\'s sandbox game of infinite blocky worlds where players mine, build and explore — or survive against monsters at night. It runs on almost any hardware, but heavy modpacks and shaders raise the bar considerably.',
    releaseDate: new Date('2011-11-18'),
    genre: ['Sandbox', 'Survival'],
    developer: 'Mojang Studios',
    publisher: 'Mojang Studios',
    coverImage: '',
    minRequirements: { cpu: 'Intel Core i3-3210 / AMD A8-7600', gpu: 'Intel HD 4000', ram: 4, vram: 1, storage: 1, os: 'Windows 10', directX: 'DirectX 11' },
    recRequirements: { cpu: 'Intel Core i5-4690 / AMD A10-7800', gpu: 'NVIDIA GTX 700 series / AMD RX 700 series', ram: 8, vram: 2, storage: 1, os: 'Windows 10', directX: 'DirectX 11' },
    minCpuScore: 35, recCpuScore: 55, minGpuScore: 15, recGpuScore: 30,
    seoTitle: 'Can I Run Minecraft? Minecraft PC System Requirements — CanMyPCRun',
    seoDescription: 'Check if your PC can run Minecraft. Compare your CPU, GPU and RAM against the official minimum and recommended requirements.'
  },
  {
    slug: 'elden-ring-pc-requirements',
    title: 'Elden Ring',
    description: 'Elden Ring is FromSoftware\'s vast open-world action RPG set in the Lands Between, a dark fantasy realm full of brutal bosses and hidden secrets. It combines Souls-style combat with true open-world exploration for the first time in the series.',
    releaseDate: new Date('2022-02-25'),
    genre: ['Action RPG', 'Souls-like', 'Open World'],
    developer: 'FromSoftware',
    publisher: 'Bandai Namco Entertainment',
    coverImage: '',
    minRequirements: { cpu: 'Intel Core i5-8400 / AMD Ryzen 3 3300X', gpu: 'NVIDIA GTX 1060 3GB / AMD RX 580 4GB', ram: 12, vram: 3, storage: 60, os: 'Windows 10', directX: 'DirectX 12' },
    recRequirements: { cpu: 'Intel Core i7-8700K / AMD Ryzen 5 3600X', gpu: 'NVIDIA GTX 1070 8GB / AMD RX Vega 56', ram: 16, vram: 8, storage: 60, os: 'Windows 10', directX: 'DirectX 12' },
    minCpuScore: 62, recCpuScore: 75, minGpuScore: 58, recGpuScore: 72,
    seoTitle: 'Can I Run Elden Ring? Elden Ring PC System Requirements — CanMyPCRun',
    seoDescription: 'Check if your PC can run Elden Ring. Compare your hardware against the official minimum and recommended PC requirements.'
  },
  {
    slug: 'counter-strike-2-pc-requirements',
    title: 'Counter-Strike 2',
    description: 'Counter-Strike 2 is Valve\'s free-to-play successor to CS:GO, rebuilt on the Source 2 engine with upgraded graphics, smoke physics and sub-tick servers. It remains the benchmark competitive tactical FPS on PC.',
    releaseDate: new Date('2023-09-27'),
    genre: ['FPS', 'Tactical Shooter'],
    developer: 'Valve',
    publisher: 'Valve',
    coverImage: '',
    minRequirements: { cpu: 'Intel Core i5-750', gpu: 'DirectX 11 compatible GPU with 1GB VRAM', ram: 8, vram: 1, storage: 85, os: 'Windows 10', directX: 'DirectX 11' },
    recRequirements: { cpu: 'Intel Core i7-9700K', gpu: 'NVIDIA GTX 1060 6GB', ram: 16, vram: 6, storage: 85, os: 'Windows 10', directX: 'DirectX 11' },
    minCpuScore: 35, recCpuScore: 70, minGpuScore: 20, recGpuScore: 62,
    seoTitle: 'Can I Run Counter-Strike 2? CS2 PC System Requirements — CanMyPCRun',
    seoDescription: 'Check if your PC can run Counter-Strike 2. Compare your CPU, GPU and RAM against the official minimum and recommended requirements for CS2.'
  }
];

const CPUS = [
  { name: 'Intel Core i3-12100F', brand: 'Intel', cores: 4, threads: 8, tierScore: 55 },
  { name: 'Intel Core i5-12400F', brand: 'Intel', cores: 6, threads: 12, tierScore: 72 },
  { name: 'Intel Core i7-12700K', brand: 'Intel', cores: 12, threads: 20, tierScore: 88 },
  { name: 'AMD Ryzen 5 5600', brand: 'AMD', cores: 6, threads: 12, tierScore: 70 },
  { name: 'AMD Ryzen 7 5800X', brand: 'AMD', cores: 8, threads: 16, tierScore: 82 }
];

const GPUS = [
  { name: 'NVIDIA GTX 1650 4GB', brand: 'NVIDIA', vram: 4, tierScore: 38 },
  { name: 'AMD RX 580 8GB', brand: 'AMD', vram: 8, tierScore: 42 },
  { name: 'AMD RX 6600 8GB', brand: 'AMD', vram: 8, tierScore: 62 },
  { name: 'NVIDIA RTX 2060 6GB', brand: 'NVIDIA', vram: 6, tierScore: 65 },
  { name: 'NVIDIA RTX 3060 12GB', brand: 'NVIDIA', vram: 12, tierScore: 74 },
  { name: 'NVIDIA RTX 4060 8GB', brand: 'NVIDIA', vram: 8, tierScore: 80 }
];

module.exports = { GAMES, CPUS, GPUS };
