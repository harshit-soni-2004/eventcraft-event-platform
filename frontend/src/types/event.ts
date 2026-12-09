export type EventMode = "ONLINE" | "OFFLINE";
export type EventStatus = "DRAFT" | "PUBLISHED" | "CLOSED" | "CANCELLED";

export interface EventItem {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  category: string | null;
  eventDate: string;
  startTime: string | null;
  endTime: string | null;
  venue: string | null;
  mode: EventMode;
  organizerName: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  bannerUrl: string | null;
  logoUrl: string | null;
  status: EventStatus;
  maxRegistrations: number | null;
  regStart: string | null;
  regEnd: string | null;
  registrationCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface RecentRegistrationItem {
  id: number;
  registrationCode: string;
  email: string;
  eventId: number;
  eventName: string;
  ticketCategoryName: string;
  createdAt: string;
}

export interface DailyRegistrationPoint {
  date: string;
  count: number;
}

export interface DashboardData {
  totalEvents: number;
  activeEvents: number;
  totalRegistrations: number;
  upcomingEvents: EventItem[];
  pastEvents: EventItem[];
  recentRegistrations: RecentRegistrationItem[];
  dailyRegistrations: DailyRegistrationPoint[];
}

export interface TicketCategoryItem {
  id: number;
  name: string;
  quantity: number;
  sortOrder: number;
  registeredCount: number;
  remainingSeats: number;
}

export interface TicketCapacitySummary {
  maxRegistrations: number | null;
  regStart: string | null;
  regEnd: string | null;
  totalRegistered: number;
  overallRemaining: number | null;
  categories: TicketCategoryItem[];
}

export type SectionType =
  | "about"
  | "schedule"
  | "speakers"
  | "sponsors"
  | "venue"
  | "faqs"
  | "contact";

export interface LandingTheme {
  primaryColor: string;
  backgroundColor: string;
  fontFamily: string;
}

export interface LandingSection {
  id: string;
  type: SectionType;
  visible: boolean;
  content: Record<string, unknown>;
}

export interface LandingPageConfig {
  template: "modern" | "immersive" | string;
  theme: LandingTheme;
  sections: LandingSection[];
  updatedAt?: string;
}

export type FieldType =
  | "TEXT"
  | "TEXTAREA"
  | "EMAIL"
  | "PHONE"
  | "NUMBER"
  | "DROPDOWN"
  | "RADIO"
  | "CHECKBOX"
  | "DATE";

export interface FormFieldItem {
  id?: number;
  label: string;
  type: FieldType;
  required: boolean;
  options: string[];
  sortOrder: number;
  validation: Record<string, unknown>;
}

export interface PublicEventData {
  event: EventItem;
  landingPage: LandingPageConfig;
  formFields: FormFieldItem[];
  tickets: TicketCapacitySummary;
  registrationOpen: boolean;
  registrationStatusMessage: string;
}

export interface PublicRegistrationResult {
  registrationCode: string;
  eventName: string;
  eventSlug: string;
  ticketCategoryName: string;
  email: string;
  createdAt: string;
}

export interface ParticipantItem {
  id: number;
  registrationCode: string;
  email: string;
  ticketCategoryId: number;
  ticketCategoryName: string;
  answers: Record<string, unknown>;
  createdAt: string;
}

export interface PagedParticipants {
  items: ParticipantItem[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}
