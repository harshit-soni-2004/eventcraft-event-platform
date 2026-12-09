export interface TicketPreset {
  title: string;
  dateLine: string;
  venueLine: string;
  code: string;
}

export const TICKET_PRESETS: TicketPreset[] = [
  {
    title: "Neon Nights",
    dateLine: "CONCERT · AUG 14, 2027",
    venueLine: "RED ROCKS ARENA",
    code: "TF27-8K3QZ",
  },
  {
    title: "Aarav & Meera",
    dateLine: "WEDDING · NOV 22, 2027",
    venueLine: "PALACE GARDENS",
    code: "TF27-8K3QZ",
  },
  {
    title: "TechFest 2027",
    dateLine: "CONFERENCE · MAY 20, 2027",
    venueLine: "CONVENTION HALL A",
    code: "TF27-8K3QZ",
  },
  {
    title: "City Marathon",
    dateLine: "SPORTS · OCT 10, 2027",
    venueLine: "CENTRAL STADIUM",
    code: "TF27-8K3QZ",
  },
  {
    title: "Product Launch 2027",
    dateLine: "KEYNOTE · JUL 18, 2027",
    venueLine: "TOWN HALL LIVE",
    code: "TF27-8K3QZ",
  },
];
