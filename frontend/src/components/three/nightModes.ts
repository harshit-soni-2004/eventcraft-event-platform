export type EventNightMode = "concert" | "wedding" | "conference";

export interface NightModeConfig {
  id: EventNightMode;
  label: string;
  beamPrimary: string;
  beamSecondary: string;
  auroraPrimary: string;
  auroraSecondary: string;
  palette: string[];
}

export const NIGHT_MODES: NightModeConfig[] = [
  {
    id: "concert",
    label: "Concert",
    beamPrimary: "#FF2D55",
    beamSecondary: "#E11D74",
    auroraPrimary: "346 100% 58%",
    auroraSecondary: "332 82% 50%",
    palette: ["#FF2D55", "#E11D74", "#F59E0B", "#FFFFFF"],
  },
  {
    id: "wedding",
    label: "Wedding",
    beamPrimary: "#FFB84D",
    beamSecondary: "#F59E0B",
    auroraPrimary: "36 100% 62%",
    auroraSecondary: "24 90% 48%",
    palette: ["#FFB84D", "#F59E0B", "#FDE68A", "#FFFBEB"],
  },
  {
    id: "conference",
    label: "Conference",
    beamPrimary: "#5B8CFF",
    beamSecondary: "#E0F2FE",
    auroraPrimary: "221 100% 66%",
    auroraSecondary: "205 95% 58%",
    palette: ["#5B8CFF", "#38BDF8", "#E0F2FE", "#818CF8"],
  },
];
