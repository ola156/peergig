export type UserRole = 'user' | 'admin' | 'super_admin';

export type AcademicLevel =
  | '100 Level'
  | '200 Level'
  | '300 Level'
  | '400 Level'
  | '500 Level'
  | '600 Level'
  | 'Postgraduate'
  | 'Other';

export type VerificationStatus =
  | 'unverified'
  | 'pending'
  | 'verified'
  | 'rejected'
  | 'suspended';

export type VerificationMethod = 'university_email' | 'manual_evidence';

export type GigStatus = 'draft' | 'pending_approval' | 'active' | 'paused' | 'rejected';

export type PackageTier = 'basic' | 'standard' | 'premium';

export type ProjectStatus = 'open' | 'in_progress' | 'completed' | 'closed' | 'cancelled';

export type ProposalStatus = 'pending' | 'shortlisted' | 'accepted' | 'rejected';

export type OfferStatus = 'pending' | 'accepted' | 'rejected' | 'expired' | 'cancelled';

export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'in_progress'
  | 'submitted'
  | 'revision_requested'
  | 'completed'
  | 'cancelled'
  | 'disputed';

export type ReportStatus = 'pending' | 'investigating' | 'resolved' | 'dismissed';

export interface University {
  id: string;
  name: string;
  code: string;
  email_domains: string[];
  state: string;
  country: string;
  is_active: boolean;
  created_at: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  username: string;
  avatar_url?: string | null;
  university_id?: string | null;
  university_name?: string | null;
  department?: string | null;
  academic_level: AcademicLevel;
  bio?: string | null;
  skills: string[];
  availability: string;
  role: UserRole;
  verification_status: VerificationStatus;
  verified_at?: string | null;
  rating: number;
  review_count: number;
  completed_orders_count: number;
  created_at: string;
  updated_at: string;
}

export interface VerificationRequest {
  id: string;
  user_id: string;
  verification_type: VerificationMethod;
  university_email?: string | null;
  email_otp_or_token?: string | null;
  email_verified_at?: string | null;
  evidence_document_url?: string | null;
  evidence_document_type?: string | null;
  evidence_notes?: string | null;
  status: VerificationStatus;
  rejection_reason?: string | null;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields for admin
  user_full_name?: string;
  user_email?: string;
  user_university?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon: string;
  subcategories: string[];
  sort_order: number;
  is_active: boolean;
}

export interface GigPackageFeature {
  name: string;
  included: boolean;
  value?: string;
}

export interface GigPackage {
  id: string;
  gig_id: string;
  package_tier: PackageTier;
  name: string;
  description: string;
  price: number;
  delivery_time_days: number;
  revisions: number; // -1 for unlimited
  features: GigPackageFeature[];
  created_at?: string;
}

export interface GigExtra {
  id: string;
  gig_id: string;
  title: string;
  description?: string;
  price: number;
  additional_days: number;
}

export interface GigFAQ {
  id?: string;
  gig_id?: string;
  question: string;
  answer: string;
  sort_order?: number;
}

export interface GigRequirement {
  id?: string;
  gig_id?: string;
  question: string;
  question_type: 'text' | 'textarea' | 'multiple_choice' | 'file';
  options?: string[];
  is_required: boolean;
  sort_order?: number;
}

export interface GigGalleryItem {
  id: string;
  gig_id: string;
  image_url: string;
  is_cover: boolean;
  sort_order: number;
}

export interface Gig {
  id: string;
  user_id: string;
  title: string;
  slug: string;
  category_id?: string;
  category_name?: string;
  subcategory?: string;
  description: string;
  search_tags: string[];
  cover_image_url: string;
  status: GigStatus;
  rejection_reason?: string | null;
  is_deleted: boolean;
  starting_price: number;
  views_count: number;
  orders_count: number;
  rating: number;
  review_count: number;
  created_at: string;
  updated_at: string;
  // relations
  packages?: GigPackage[];
  extras?: GigExtra[];
  faqs?: GigFAQ[];
  requirements?: GigRequirement[];
  gallery?: GigGalleryItem[];
  freelancer?: Profile;
}

export interface PortfolioItem {
  id: string;
  user_id: string;
  title: string;
  description: string;
  images: string[];
  external_url?: string | null;
  skills: string[];
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  client_id: string;
  title: string;
  category_id?: string;
  category_name?: string;
  description: string;
  min_budget: number;
  max_budget: number;
  deadline?: string | null;
  required_skills: string[];
  attachments: string[];
  status: ProjectStatus;
  accepted_proposal_id?: string | null;
  proposal_count: number;
  created_at: string;
  updated_at: string;
  client?: Profile;
}

export interface Proposal {
  id: string;
  project_id: string;
  freelancer_id: string;
  cover_letter: string;
  proposed_price: number;
  delivery_days: number;
  portfolio_links: string[];
  additional_notes?: string;
  status: ProposalStatus;
  created_at: string;
  updated_at: string;
  freelancer?: Profile;
  project?: Project;
}

export interface Conversation {
  id: string;
  created_at: string;
  updated_at: string;
  last_message_text?: string | null;
  last_message_at?: string | null;
  last_message_sender_id?: string | null;
  other_participant?: Profile;
  unread_count?: number;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  recipient_id: string;
  content: string;
  attachments: string[];
  is_read: boolean;
  created_at: string;
  sender?: Profile;
}

export interface CustomOffer {
  id: string;
  conversation_id: string;
  sender_id: string;
  recipient_id: string;
  gig_id?: string | null;
  title: string;
  description: string;
  price: number;
  delivery_days: number;
  revisions: number;
  terms?: string | null;
  status: OfferStatus;
  created_order_id?: string | null;
  created_at: string;
  updated_at: string;
  sender?: Profile;
}

export interface Order {
  id: string;
  order_number: string;
  buyer_id: string;
  freelancer_id: string;
  gig_id?: string | null;
  project_id?: string | null;
  proposal_id?: string | null;
  package_name?: string | null;
  title: string;
  description?: string | null;
  price: number;
  delivery_days: number;
  revisions_allowed: number;
  revisions_used: number;
  deadline?: string | null;
  agreed_terms?: string | null;
  status: OrderStatus;
  delivery_note?: string | null;
  delivery_attachments: string[];
  delivered_at?: string | null;
  completed_at?: string | null;
  cancelled_at?: string | null;
  created_at: string;
  updated_at: string;
  buyer?: Profile;
  freelancer?: Profile;
  review?: Review;
}

export interface OrderActivity {
  id: string;
  order_id: string;
  actor_id: string;
  actor_name?: string;
  action:
    | 'created'
    | 'accepted'
    | 'work_started'
    | 'work_submitted'
    | 'revision_requested'
    | 'completed'
    | 'dispute_raised'
    | 'cancelled';
  message?: string;
  attachments: string[];
  created_at: string;
}

export interface Review {
  id: string;
  order_id: string;
  reviewer_id: string;
  freelancer_id: string;
  gig_id?: string | null;
  quality_rating: number;
  communication_rating: number;
  timeliness_rating: number;
  overall_rating: number;
  comment: string;
  created_at: string;
  reviewer?: Profile;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'message' | 'proposal' | 'offer' | 'order' | 'verification' | 'review' | 'system';
  link?: string | null;
  is_read: boolean;
  created_at: string;
}

export interface Report {
  id: string;
  reporter_id: string;
  reported_user_id?: string | null;
  gig_id?: string | null;
  project_id?: string | null;
  order_id?: string | null;
  reason: string;
  details?: string | null;
  status: ReportStatus;
  admin_notes?: string | null;
  created_at: string;
  resolved_at?: string | null;
  reporter?: Profile;
  reported_user?: Profile;
}

export interface AdminAuditLog {
  id: string;
  admin_id: string;
  action: string;
  target_type: string;
  target_id?: string | null;
  details: Record<string, any>;
  created_at: string;
}
