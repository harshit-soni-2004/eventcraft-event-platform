export type ParticleKind =
  | "confetti"
  | "lanterns"
  | "sparkles"
  | "dust"
  | "streaks";

export interface HeroCategoryPreset {
  id: string;
  label: string;
  imageFile: string;
  ticketTitle: string;
  ticketDate: string;
  ticketVenue: string;
  ticketCode: string;
  keyColor: string;
  rimColor: string;
  auroraPrimary: string;
  auroraSecondary: string;
  particleType: ParticleKind;
}

export const HERO_CATEGORIES: HeroCategoryPreset[] = [
  {
    id: "concert",
    label: "Concert",
    imageFile: "/hero/concert.webp",
    ticketTitle: "Neon Nights",
    ticketDate: "AUG 14, 2027 · 8:00 PM",
    ticketVenue: "RED ROCKS ARENA",
    ticketCode: "NN27-9X4KP",
    keyColor: "#f43f5e",
    rimColor: "#d946ef",
    auroraPrimary: "348 89% 58%",
    auroraSecondary: "292 84% 58%",
    particleType: "confetti",
  },
  {
    id: "wedding",
    label: "Wedding",
    imageFile: "/hero/wedding.webp",
    ticketTitle: "Aarav & Meera",
    ticketDate: "NOV 22, 2027 · 6:30 PM",
    ticketVenue: "PALACE GARDENS",
    ticketCode: "AM27-2L7QW",
    keyColor: "#f59e0b",
    rimColor: "#fbbf24",
    auroraPrimary: "38 92% 52%",
    auroraSecondary: "24 90% 48%",
    particleType: "lanterns",
  },
  {
    id: "conference",
    label: "Conference",
    imageFile: "/hero/conference.webp",
    ticketTitle: "TechFest 2027",
    ticketDate: "MAY 20, 2027 · 10:00 AM",
    ticketVenue: "CONVENTION HALL A",
    ticketCode: "TF27-8K3QZ",
    keyColor: "#3b82f6",
    rimColor: "#93c5fd",
    auroraPrimary: "217 91% 60%",
    auroraSecondary: "239 84% 64%",
    particleType: "dust",
  },
  {
    id: "party",
    label: "Party & DJ",
    imageFile: "/hero/workshop.webp",
    ticketTitle: "Midnight Groove",
    ticketDate: "DEC 31, 2027 · 10:00 PM",
    ticketVenue: "SKYLINE LOUNGE",
    ticketCode: "MG27-5V1ZR",
    keyColor: "#8b5cf6",
    rimColor: "#06b6d4",
    auroraPrimary: "262 83% 62%",
    auroraSecondary: "189 94% 45%",
    particleType: "sparkles",
  },
  {
    id: "sports",
    label: "Sports",
    imageFile: "/hero/sports.webp",
    ticketTitle: "City Marathon",
    ticketDate: "OCT 10, 2027 · 6:00 AM",
    ticketVenue: "CENTRAL STADIUM",
    ticketCode: "CM27-7H6BN",
    keyColor: "#10b981",
    rimColor: "#a7f3d0",
    auroraPrimary: "152 69% 45%",
    auroraSecondary: "199 89% 48%",
    particleType: "streaks",
  },
  {
    id: "tradeshow",
    label: "Trade Show",
    imageFile: "/hero/tradeshow.webp",
    ticketTitle: "Expo Global",
    ticketDate: "SEP 05, 2027 · 9:00 AM",
    ticketVenue: "EXPO PAVILION 3",
    ticketCode: "EG27-3M8TY",
    keyColor: "#f97316",
    rimColor: "#fb923c",
    auroraPrimary: "25 95% 53%",
    auroraSecondary: "38 92% 50%",
    particleType: "dust",
  },
  {
    id: "launch",
    label: "Product Launch",
    imageFile: "/hero/launch.webp",
    ticketTitle: "Nova Keynote",
    ticketDate: "JUL 18, 2027 · 5:00 PM",
    ticketVenue: "TOWN HALL LIVE",
    ticketCode: "NK27-6C2WX",
    keyColor: "#6366f1",
    rimColor: "#a855f7",
    auroraPrimary: "239 84% 62%",
    auroraSecondary: "271 81% 60%",
    particleType: "sparkles",
  },
  {
    id: "meetup",
    label: "Meetup",
    imageFile: "/hero/meetup.webp",
    ticketTitle: "Founders Night",
    ticketDate: "JUN 12, 2027 · 7:00 PM",
    ticketVenue: "FOUNDRY LOFT",
    ticketCode: "FN27-4R9PL",
    keyColor: "#fb7185",
    rimColor: "#fdba74",
    auroraPrimary: "350 89% 64%",
    auroraSecondary: "27 96% 61%",
    particleType: "dust",
  },
];
