import type {
  BloodGroup,
  DonationStatus,
  UrgencyLevel,
} from "@/lib/status-styles";

export interface PublicDonationRequest {
  id: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  bloodGroup: BloodGroup;
  donationDate: string;
  donationTime: string;
  urgency: UrgencyLevel;
  status: DonationStatus;
  createdAt: string | null;
}

export interface DonationRequestDetail extends PublicDonationRequest {
  requesterId: string;
  requesterName: string;
  requesterEmail: string;
  fullAddress: string;
  requestMessage: string;
  contactPhone: string;
  donorId: string | null;
  donorName: string | null;
  donorEmail: string | null;
  updatedAt: string | null;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}