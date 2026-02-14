export interface Track {
  id: number;
  title: string;
  artist: string;
  album: string;
  duration: number;
  cover: string;
  audioUrl: string;
}

export const tracks: Track[] = [
  {
    id: 1,
    title: "Soft Static in Slow Motion",
    artist: "Suno",
    album: "Synth / Pop",
    duration: 223,
    cover: "/soft-static-in-slow-motion.jpg",
    audioUrl: "https://cdn1.suno.ai/ecce5b6d-d4ca-41fb-af7f-3eda5c0416fa.mp3",
  },
  {
    id: 2,
    title: "Midnight Crumbs",
    artist: "Suno",
    album: "French House / Disco",
    duration: 414,
    cover: "/midnight-crumbs.jpg",
    audioUrl: "https://cdn1.suno.ai/7786541a-8bb3-4f94-99be-496ce022f0b3.mp3",
  },
  {
    id: 3,
    title: "Soft Neon Yesterday",
    artist: "LocalMusicScenes4109",
    album: "Ambient / 2026",
    duration: 216,
    cover: "/soft-neon-yesterday.jpg",
    audioUrl: "https://cdn1.suno.ai/18512e28-e8ad-46e3-a32c-869c2b03b68e.mp3",
  },
  {
    id: 4,
    title: "Late Sun Over Shibuya",
    artist: "LocalMusicScenes4109",
    album: "Jazzhop / 2026",
    duration: 184,
    cover: "/late-sun-over-shibuya.jpg",
    audioUrl: "https://cdn1.suno.ai/384a1827-a8ca-46ee-a46c-2474c604ebe8.mp3",
  },
  {
    id: 5,
    title: "Round About",
    artist: "TheloniousPunkd",
    album: "Jazzhop / 2026",
    duration: 176,
    cover: "/round-about.jpg",
    audioUrl: "https://cdn1.suno.ai/eccf58c5-2276-4840-b6b9-683a1793102c.mp3",
  },
];
