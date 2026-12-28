export type PageId =
  | 'home'
  | 'about'
  | 'machining'
  | 'infrastructure'
  | 'components'
  | 'materials'
  | 'industries'
  | 'quality'
  | 'gallery'
  | 'careers'
  | 'contact'
  | 'rfq'
  | 'portal'
  | 'admin';

export type UserRole = 'customer' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt?: string;
}

export type ComponentModelKey =
  | 'gear_blank'
  | 'damper_piston'
  | 'hub_sleeve'
  | 'ss_bush'
  | 'flange'
  | 'crank_shaft';

export interface ProductItem {
  id: string;
  name: string;
  category:
    | 'Powertrain & Gears'
    | 'Suspension & Damper'
    | 'Bushes & Flanges'
    | 'Turned Assemblies'
    | 'Job Work Services';
  materialSummary: string;
  process: string;
  description: string;
  modelKey: ComponentModelKey;
  imageKey: 'parts_studio' | 'turning' | 'vmc' | 'bar_feeder' | 'quality' | 'facility';
  published: boolean;
  technicalNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface MachineItem {
  id: string;
  name: string;
  category: 'CNC Turning' | 'VMC Machining' | 'Bar & Automats' | 'Inspection';
  axisType: string;
  capabilitySummary: string;
  materialsSupported: string;
  published: boolean;
  specificationNote: string;
  imageKey: 'turning' | 'vmc' | 'bar_feeder' | 'quality' | 'facility';
  createdAt: string;
  updatedAt: string;
}

export interface CareerItem {
  id: string;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  summary: string;
  published: boolean;
  createdAt: string;
}

export interface CertificationBannerConfig {
  published: boolean;
  authorizedByBody: boolean;
  bodyName: string;
  label: string;
  standard: string;
  certificateNumber: string;
  validUntil: string;
  verifyUrl: string;
}

export interface SiteContent {
  heroHeadline: string;
  heroSubheadline: string;
  aboutSummary: string;
  qualityStatement: string;
  careersNote: string;
  contactNote: string;
  certificationBanner?: CertificationBannerConfig;
  updatedAt: string;
}

export type RfqStatus =
  | 'received'
  | 'under_review'
  | 'quoted'
  | 'approved'
  | 'rejected'
  | 'in_production'
  | 'dispatched'
  | 'closed';

export interface RfqItem {
  id: string;
  referenceCode: string;
  userId: string | null;
  contactName: string;
  company: string;
  email: string;
  phone: string;
  componentName: string;
  material: string;
  processType: string;
  quantity: string;
  deliveryDate?: string;
  notes: string;
  cadFileId: string | null;
  cadOriginalName: string | null;
  status: RfqStatus;
  adminResponse?: string;
  ownerNotificationStatus?: 'pending' | 'sent' | 'failed' | 'retry' | 'queued_smtp_unconfigured';
  ownerNotificationSentAt?: string;
  ownerNotificationError?: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuotationItem {
  id: string;
  quoteNumber: string;
  rfqId: string;
  userId: string | null;
  customerEmail: string;
  componentName: string;
  amountInr: string;
  leadTimeNote: string;
  validityDate: string;
  remarks: string;
  status: 'draft' | 'issued' | 'accepted' | 'revised' | 'rejected' | 'revision_requested';
  customerNote?: string;
  createdAt: string;
  updatedAt: string;
}

export type OrderStage =
  | 'order_confirmed'
  | 'material_procurement'
  | 'machining'
  | 'quality_inspection'
  | 'ready_for_dispatch'
  | 'dispatched';

export interface OrderItem {
  id: string;
  orderNumber: string;
  quotationId: string | null;
  rfqId: string | null;
  userId: string | null;
  customerEmail: string;
  componentName: string;
  quantity: string;
  stage: OrderStage;
  expectedDispatch: string;
  remarks: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmailNotificationItem {
  id: string;
  recipient: string;
  subject: string;
  category: string;
  status: 'sent' | 'queued_smtp_unconfigured' | 'failed';
  detail: string;
  read?: boolean;
  createdAt: string;
}

export interface JobApplicationItem {
  id: string;
  careerId: string | null;
  roleTitle: string;
  applicantName: string;
  email: string;
  phone: string;
  experience: string;
  message: string;
  createdAt: string;
}

export interface ContactInquiryItem {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  read?: boolean;
  createdAt: string;
}

export type ReviewStatus = 'pending' | 'approved' | 'rejected';

export interface PublicReviewItem {
  id: string;
  customerName: string;
  companyName: string;
  serviceReceived: string;
  rating: number;
  qualityRating?: number;
  accuracyRating?: number;
  deliveryRating?: number;
  serviceRating?: number;
  message: string;
  adminResponse?: string;
  featured: boolean;
  createdAt: string;
  approvedAt: string | null;
}

export interface AdminReviewItem extends PublicReviewItem {
  email: string;
  status: ReviewStatus;
  updatedAt: string;
}

export interface ReviewAnalytics {
  averageRating: number;
  totalApproved: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export interface CustomerReviewItem {
  id: string;
  serviceReceived: string;
  rating: number;
  qualityRating?: number;
  accuracyRating?: number;
  deliveryRating?: number;
  serviceRating?: number;
  message: string;
  adminResponse?: string;
  status: ReviewStatus;
  featured: boolean;
  createdAt: string;
}

export interface MonthlyAnalyticsPoint {
  month: string;
  rfqs: number;
  quotations: number;
  orders: number;
}

export interface RecentActivityItem {
  id: string;
  type: 'rfq' | 'quotation' | 'order' | 'review' | 'inquiry';
  title: string;
  subtitle: string;
  timestamp: string;
}

export interface CustomerSummaryItem extends AuthUser {
  rfqCount: number;
  orderCount: number;
}

export interface CadFileSummaryItem {
  id: string;
  originalName: string;
  sizeBytes: number;
  uploadedByEmail: string;
  rfqId: string | null;
  rfqReference: string | null;
  createdAt: string;
}
