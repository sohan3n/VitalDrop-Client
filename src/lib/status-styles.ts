export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;

export type BloodGroup = (typeof BLOOD_GROUPS)[number];
export type DonationStatus = "pending" | "inprogress" | "done" | "canceled";
export type UserStatus = "active" | "blocked";
export type UserRole = "donor" | "volunteer" | "admin";
export type UrgencyLevel = "standard" | "urgent" | "critical";

export const DONATION_STATUS_STYLES: Record<DonationStatus, string> = {
  pending: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
  inprogress: "bg-[#DBEAFE] text-[#1E40AF] border-[#BFDBFE]",
  done: "bg-[#D1FAE5] text-[#065F46] border-[#A7F3D0]",
  canceled: "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]",
};

export const USER_STATUS_STYLES: Record<UserStatus, string> = {
  active: "bg-[#D1FAE5] text-[#065F46] border-[#A7F3D0]",
  blocked: "bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]",
};

export const URGENCY_STYLES: Record<UrgencyLevel, string> = {
  standard: "bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]",
  urgent: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
  critical: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
};