export interface DuotoneSceneConfig {
  id: string;
  label: string;
  photo: string;
  headline: string;
  accentLine: string;
  eventTitle: string;
  ticketCode: string;
  shadowHex: string;
  midHex: string;
  highlightHex: string;
  greenRatio: number;
}

export const DUOTONE_SCENES: DuotoneSceneConfig[] = [
  {
    id: "concert",
    label: "Concert",
    photo: "/hero/scene-1.webp",
    headline: "EVERY SEAT FILLED.",
    accentLine: "Concerts that sell out.",
    eventTitle: "Neon Nights Live",
    ticketCode: "NN27-9X4KP",
    shadowHex: "#0A0C08",
    midHex: "#5B4A14",
    highlightHex: "#E0B93A",
    greenRatio: 0.82,
  },
  {
    id: "wedding",
    label: "Wedding",
    photo: "/hero/scene-2.webp",
    headline: "EVERY DETAIL, INVITED.",
    accentLine: "Guest lists made simple.",
    eventTitle: "Aarav & Meera",
    ticketCode: "AM27-2L7QW",
    shadowHex: "#0B0A07",
    midHex: "#694916",
    highlightHex: "#F5C451",
    greenRatio: 0.88,
  },
  {
    id: "conference",
    label: "Conference",
    photo: "/hero/scene-3.webp",
    headline: "EVERY TALK, STANDING ROOM ONLY.",
    accentLine: "Registrations in minutes.",
    eventTitle: "TechFest 2027",
    ticketCode: "TF27-8K3QZ",
    shadowHex: "#090B0A",
    midHex: "#564818",
    highlightHex: "#E5BE42",
    greenRatio: 0.8,
  },
  {
    id: "party",
    label: "DJ & Party",
    photo: "/hero/scene-4.webp",
    headline: "THE NIGHT STARTS HERE.",
    accentLine: "Free tickets, zero friction.",
    eventTitle: "Midnight Groove",
    ticketCode: "MG27-5V1ZR",
    shadowHex: "#0B080A",
    midHex: "#664019",
    highlightHex: "#FBBF24",
    greenRatio: 0.78,
  },
  {
    id: "sports",
    label: "Sports",
    photo: "/hero/scene-5.webp",
    headline: "EVERY RUNNER, ON THE LINE.",
    accentLine: "Capacity that never oversells.",
    eventTitle: "City Marathon 2027",
    ticketCode: "CM27-7H6BN",
    shadowHex: "#080B0A",
    midHex: "#4D4A18",
    highlightHex: "#D9B83C",
    greenRatio: 0.85,
  },
];
