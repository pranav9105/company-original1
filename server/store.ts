import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {
  initMysql,
  isMysqlEmpty,
  isDbConnected,
  loadStoreFromMysql,
  queueMysqlSync,
  flushDbWrites,
} from './db.js';

export type UserRole = 'customer' | 'admin';

export interface UserRecord {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  role: UserRole;
  passwordHash: string;
  createdAt: string;
}

export interface ProductRecord {
  id: string;
  name: string;
  category: 'Powertrain & Gears' | 'Suspension & Damper' | 'Bushes & Flanges' | 'Turned Assemblies' | 'Job Work Services';
  materialSummary: string;
  process: string;
  description: string;
  modelKey: 'gear_blank' | 'damper_piston' | 'hub_sleeve' | 'ss_bush' | 'flange' | 'crank_shaft';
  imageKey: 'parts_studio' | 'turning' | 'vmc' | 'bar_feeder' | 'quality' | 'facility';
  published: boolean;
  technicalNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface MachineRecord {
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

export interface CadFileRecord {
  id: string;
  originalName: string;
  storedName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedByUserId: string | null;
  uploadedByEmail: string;
  rfqId: string | null;
  createdAt: string;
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

export interface RfqRecord {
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
  clientRequestId?: string;
  ownerNotificationStatus?: EmailNotificationRecord['status'];
  ownerNotificationSentAt?: string;
  ownerNotificationError?: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuotationRecord {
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

export interface OrderRecord {
  id: string;
  orderNumber: string;
  quotationId: string | null;
  rfqId: string | null;
  userId: string | null;
  customerEmail: string;
  componentName: string;
  quantity: string;
  stage: 'order_confirmed' | 'material_procurement' | 'machining' | 'quality_inspection' | 'ready_for_dispatch' | 'dispatched';
  expectedDispatch: string;
  remarks: string;
  createdAt: string;
  updatedAt: string;
}

export interface CareerRecord {
  id: string;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  summary: string;
  published: boolean;
  createdAt: string;
}

export interface JobApplicationRecord {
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

export interface EmailNotificationRecord {
  id: string;
  recipient: string;
  subject: string;
  category:
    | 'rfq_customer'
    | 'rfq_admin'
    | 'quotation_update'
    | 'order_update'
    | 'contact_inquiry'
    | 'career_application'
    | 'review_admin'
    | 'password_reset';
  status: 'pending' | 'sent' | 'failed' | 'retry' | 'queued_smtp_unconfigured';
  detail: string;
  rfqId?: string;
  dedupeKey?: string;
  attempts?: number;
  lastAttemptAt?: string;
  read?: boolean;
  createdAt: string;
}

export interface ContactInquiryRecord {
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

export interface SiteContentRecord {
  heroHeadline: string;
  heroSubheadline: string;
  aboutSummary: string;
  qualityStatement: string;
  careersNote: string;
  contactNote: string;
  certificationBanner: CertificationBannerConfig;
  updatedAt: string;
}

export type ReviewStatus = 'pending' | 'approved' | 'rejected';

export interface ReviewRecord {
  id: string;
  customerName: string;
  companyName: string;
  email: string;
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
  updatedAt: string;
  approvedAt: string | null;
}

export interface ReviewAnalytics {
  averageRating: number;
  totalApproved: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export interface PasswordResetRecord {
  id: string;
  userId: string;
  email: string;
  codeHash: string;
  expiresAt: number;
  used: boolean;
  createdAt: string;
}

export interface AdminCredentialRecord {
  email: string;
  passwordHash: string;
  claimedAt: string;
}

export interface StoreSchema {
  users: UserRecord[];
  passwordResets: PasswordResetRecord[];
  adminCredential: AdminCredentialRecord | null;
  products: ProductRecord[];
  machines: MachineRecord[];
  cadFiles: CadFileRecord[];
  rfqs: RfqRecord[];
  quotations: QuotationRecord[];
  orders: OrderRecord[];
  careers: CareerRecord[];
  applications: JobApplicationRecord[];
  contactInquiries: ContactInquiryRecord[];
  emailNotifications: EmailNotificationRecord[];
  reviews: ReviewRecord[];
  siteContent: SiteContentRecord;
  brochureDownloads: number;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');

export function ensureDataDirs() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true, mode: 0o700 });
  }
}

function nowIso() {
  return new Date().toISOString();
}

function createInitialStore(): StoreSchema {
  const ts = nowIso();
  return {
    users: [],
    passwordResets: [],
    adminCredential: null,
    products: [
      {
        id: 'prod-gear-drive',
        name: 'Gear Drive',
        category: 'Powertrain & Gears',
        materialSummary: 'Per customer drawing / alloy & steel grades',
        process: 'CNC Turning & Precision Machining',
        description: 'Precision machined gear drive component manufactured to customer engineering drawings and tolerances.',
        modelKey: 'gear_blank',
        imageKey: 'parts_studio',
        published: true,
        technicalNote: 'Exact dimensions, tolerances, and heat-treatment specs are confirmed against your drawing during RFQ review.',
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 'prod-gear-crank-shaft',
        name: 'Gear Crank Shaft',
        category: 'Powertrain & Gears',
        materialSummary: 'Per customer drawing',
        process: 'CNC Turning & Precision Machining',
        description: 'Turned and machined gear crank shaft supplied for automotive and industrial assemblies.',
        modelKey: 'crank_shaft',
        imageKey: 'turning',
        published: true,
        technicalNote: 'Detailed dimensional drawings and metallurgical specs are reviewed prior to quotation.',
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 'prod-drive-gear-blank',
        name: 'Drive Gear Blank',
        category: 'Powertrain & Gears',
        materialSummary: 'Mild Steel / Forging blanks per drawing',
        process: 'CNC Turning',
        description: 'Precision turned drive gear blank prepared for downstream tooth cutting and finishing operations.',
        modelKey: 'gear_blank',
        imageKey: 'parts_studio',
        published: true,
        technicalNote: 'Blank OD, bore, face runout, and stock allowances are matched to customer specifications.',
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 'prod-hub-sleeve',
        name: 'Hub Sleeve',
        category: 'Powertrain & Gears',
        materialSummary: 'Per customer drawing',
        process: 'CNC Turning & VMC Operations',
        description: 'Machined hub sleeve component produced with concentric turned profiles for mechanical and automotive assemblies.',
        modelKey: 'hub_sleeve',
        imageKey: 'turning',
        published: true,
        technicalNote: 'Material grade, hardness, and surface finish requirements confirmed on RFQ drawing submission.',
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 'prod-damper-piston',
        name: 'Damper Assembly Piston',
        category: 'Suspension & Damper',
        materialSummary: 'Per customer drawing',
        process: 'CNC Precision Turning',
        description: 'Precision machined piston component supplied for damper and suspension sub-assemblies.',
        modelKey: 'damper_piston',
        imageKey: 'parts_studio',
        published: true,
        technicalNote: 'Dimensional tolerances and bore/OD specifications are confirmed against customer CAD drawings.',
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 'prod-cylinder-damper',
        name: 'Cylinder Damper Assembly',
        category: 'Suspension & Damper',
        materialSummary: 'Per customer drawing',
        process: 'CNC Turning & Assembly Machining',
        description: 'Machined cylinder damper assembly produced in accordance with customer manufacturing drawings.',
        modelKey: 'damper_piston',
        imageKey: 'turning',
        published: true,
        technicalNote: 'Sub-component tolerances, sealing surfaces, and batch sizes confirmed during RFQ.',
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 'prod-shift-rail',
        name: 'Shift Rail',
        category: 'Powertrain & Gears',
        materialSummary: 'Per customer drawing',
        process: 'CNC Turning & VMC Machining',
        description: 'Precision turned and milled shift rail component for automotive transmission linkages.',
        modelKey: 'crank_shaft',
        imageKey: 'vmc',
        published: true,
        technicalNote: 'Slot geometry, notch profiles, and material grades manufactured strictly to submitted drawing.',
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 'prod-speedo-adapter',
        name: 'Speedo Body Adapter',
        category: 'Turned Assemblies',
        materialSummary: 'Per customer drawing',
        process: 'CNC Turning & VMC Drilling',
        description: 'Precision machined speedo body adapter manufactured for instrumentation and automotive mounting interfaces.',
        modelKey: 'hub_sleeve',
        imageKey: 'bar_feeder',
        published: true,
        technicalNote: 'Thread standards, mounting pitch, and coating requirements confirmed during quotation.',
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 'prod-ss-bushes',
        name: 'Stainless Steel Bushes',
        category: 'Bushes & Flanges',
        materialSummary: 'Stainless Steel (SS)',
        process: 'CNC Turning & Bar Feeder Machining',
        description: 'Precision turned stainless steel bushes engineered for corrosion-resistant automotive and industrial fittings.',
        modelKey: 'ss_bush',
        imageKey: 'bar_feeder',
        published: true,
        technicalNote: 'Exact SS grade (e.g., as requested in your drawing), wall thickness, and chamfer details confirmed at RFQ.',
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 'prod-flanges',
        name: 'Precision Machined Flanges',
        category: 'Bushes & Flanges',
        materialSummary: 'Cast Iron, Mild Steel, Stainless Steel, GI',
        process: 'CNC Turning & VMC Machining',
        description: 'Machined flanges with turned faces and VMC-drilled bolt patterns for automotive and engineering applications.',
        modelKey: 'flange',
        imageKey: 'vmc',
        published: true,
        technicalNote: 'Bolt circle diameter, bore sizing, and material specs provided upon engineering drawing review.',
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 'prod-traub-components',
        name: 'Traub Machined Components',
        category: 'Turned Assemblies',
        materialSummary: 'Mild Steel, Copper, Stainless Steel',
        process: 'Traub Automatic Turning',
        description: 'High-consistency small turned parts produced on Traub setups for fastener, spacer, and fitting requirements.',
        modelKey: 'ss_bush',
        imageKey: 'bar_feeder',
        published: true,
        technicalNote: 'Batch quantities and drawing tolerances reviewed prior to production commitment.',
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 'prod-bar-feeder',
        name: 'CNC Bar Feeder Machined Components',
        category: 'Turned Assemblies',
        materialSummary: 'Mild Steel, Stainless Steel, Copper',
        process: 'CNC Bar Feeder Turning',
        description: 'Repeatable precision turned components produced via CNC bar feeder workflows for continuous production runs.',
        modelKey: 'hub_sleeve',
        imageKey: 'bar_feeder',
        published: true,
        technicalNote: 'Raw bar diameter availability and part geometry validated during RFQ review.',
        createdAt: ts,
        updatedAt: ts,
      },
    ],
    machines: [
      {
        id: 'mac-cnc-turning',
        name: 'CNC Turning Centers',
        category: 'CNC Turning',
        axisType: 'CNC Turning',
        capabilitySummary: 'Precision turning, facing, boring, threading, and grooving for automotive and industrial parts.',
        materialsSupported: 'Mild Steel, Stainless Steel, Cast Iron, Copper, GI',
        published: true,
        specificationNote: 'Specific machine models, fleet count, chuck sizes, and spindle specs are kept unpublished until verified internally.',
        imageKey: 'turning',
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 'mac-vmc-4axis',
        name: '4-Axis Vertical Machining Centers (VMC)',
        category: 'VMC Machining',
        axisType: '4-Axis VMC',
        capabilitySummary: 'Indexed multi-face milling, drilling, tapping, and precision contouring for complex job work.',
        materialsSupported: 'Cast Iron, Copper, Mild Steel, Galvanized Iron',
        published: true,
        specificationNote: 'Verified machine capacity, table travel, and tooling specs are available directly during RFQ review.',
        imageKey: 'vmc',
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 'mac-vmc-standard',
        name: 'Vertical Machining Centers (VMC)',
        category: 'VMC Machining',
        axisType: 'Standard VMC',
        capabilitySummary: 'Job work milling, flange drilling, slotting, and component finishing for precision engineering.',
        materialsSupported: 'Cast Iron, Copper, Mild Steel, Galvanized Iron',
        published: true,
        specificationNote: 'Unverified machine counts and model numbers are intentionally unpublished.',
        imageKey: 'vmc',
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 'mac-cnc-bar-feeder',
        name: 'CNC Bar Feeder Turning Setup',
        category: 'Bar & Automats',
        axisType: 'CNC Bar-Fed Turning',
        capabilitySummary: 'Continuous bar-fed production of sleeves, bushes, adapters, and cylindrical turned components.',
        materialsSupported: 'Mild Steel, Stainless Steel, Copper',
        published: true,
        specificationNote: 'Confirm supported bar diameter range directly with our engineering desk.',
        imageKey: 'bar_feeder',
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 'mac-traub',
        name: 'Traub Automatic Turning Machines',
        category: 'Bar & Automats',
        axisType: 'Automat Turning',
        capabilitySummary: 'Dedicated turning of compact repetitive components, spacers, pins, and bushes.',
        materialsSupported: 'Mild Steel, Copper, Stainless Steel',
        published: true,
        specificationNote: 'Detailed tooling setup and batch capacity shared upon RFQ inquiry.',
        imageKey: 'bar_feeder',
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: 'mac-inspection',
        name: 'Quality Inspection & Metrology Setup',
        category: 'Inspection',
        axisType: 'Dimensional Inspection',
        capabilitySummary: 'In-process and final dimensional verification aligned with ISO 9001:2015 quality management practices.',
        materialsSupported: 'All machined automotive & industrial components',
        published: true,
        specificationNote: 'Individual gauge lists and calibration certificates are shared directly with customers upon request.',
        imageKey: 'quality',
        createdAt: ts,
        updatedAt: ts,
      },
    ],
    cadFiles: [],
    rfqs: [],
    quotations: [],
    orders: [],
    careers: [
      {
        id: 'job-cnc-operator',
        title: 'CNC Turning Operator / Setter',
        department: 'Production',
        location: 'Bhosari MIDC, Pune',
        employmentType: 'Full-Time',
        summary: 'Support daily CNC turning setup, in-process dimensional checks, and component production at our Pune unit.',
        published: true,
        createdAt: ts,
      },
      {
        id: 'job-vmc-operator',
        title: 'VMC Machine Operator',
        department: 'Production',
        location: 'Bhosari MIDC, Pune',
        employmentType: 'Full-Time',
        summary: 'Operate vertical machining centers for job work across cast iron, mild steel, copper, and galvanized iron.',
        published: true,
        createdAt: ts,
      },
      {
        id: 'job-quality-inspector',
        title: 'Quality Inspection Technician',
        department: 'Quality Assurance',
        location: 'Bhosari MIDC, Pune',
        employmentType: 'Full-Time',
        summary: 'Perform incoming, in-process, and final dimensional inspection in accordance with ISO 9001:2015 procedures.',
        published: true,
        createdAt: ts,
      },
    ],
    applications: [],
    contactInquiries: [],
    emailNotifications: [],
    reviews: [],
    siteContent: {
      heroHeadline: 'Precision Automotive Components & CNC / VMC Machining',
      heroSubheadline: 'ISO 9001:2015 certified manufacturing unit in MIDC Bhosari, Pune. Established in 1997, supplying precision turned parts, automotive components, and VMC job work to engineering drawings.',
      aboutSummary: 'Established in 1997 in MIDC Bhosari, Pune, Desai Engineering Works is a sole proprietorship led by Mr. Rajesh Desai. We operate as a manufacturer, supplier, and exporter of CNC precision turned components, automotive assemblies, and VMC machine job works.',
      qualityStatement: 'Desai Engineering Works operates under an ISO 9001:2015 certified quality management system. Every batch is manufactured against approved customer drawings, with inspection protocols and documentation tailored to order requirements.',
      careersNote: 'We welcome experienced machinists, setters, and quality inspectors in Pune who take pride in accurate workmanship and disciplined shop-floor practice.',
      contactNote: 'Reach our Bhosari MIDC plant directly for drawing reviews, job work enquiries, and sample development discussions.',
      certificationBanner: {
        published: false,
        authorizedByBody: false,
        bodyName: 'TÜV NORD',
        label: 'ISO CERTIFIED',
        standard: 'ISO 9001:2015',
        certificateNumber: '',
        validUntil: '',
        verifyUrl: '',
      },
      updatedAt: ts,
    },
    brochureDownloads: 0,
  };
}

let cachedStore: StoreSchema | null = null;

export async function initStore(): Promise<{ mysqlConnected: boolean; error: string | null }> {
  const localData = readStoreFromFile();
  const mysqlResult = await initMysql();
  if (mysqlResult.connected) {
    const empty = await isMysqlEmpty();
    if (empty) {
      cachedStore = localData;
      queueMysqlSync(localData);
      await flushDbWrites();
      console.log('[MySQL] Migrated existing local data into desai_engineering database.');
    } else {
      cachedStore = await loadStoreFromMysql(createInitialStore());
      console.log('[MySQL] Hydrated application state from MySQL.');
    }
  } else {
    cachedStore = localData;
    console.warn('[MySQL] Falling back to local store.json until DB_PASSWORD/MySQL connection is configured.');
  }
  return { mysqlConnected: mysqlResult.connected, error: mysqlResult.error };
}

function readStoreFromFile(): StoreSchema {
  ensureDataDirs();
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialStore();
    writeStoreFile(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as StoreSchema;
    const initial = createInitialStore();
    return {
      ...initial,
      ...parsed,
      passwordResets: Array.isArray(parsed.passwordResets) ? parsed.passwordResets : [],
      adminCredential: parsed.adminCredential || null,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
      siteContent: {
        ...initial.siteContent,
        ...(parsed.siteContent || {}),
        certificationBanner: {
          ...initial.siteContent.certificationBanner,
          ...(parsed.siteContent?.certificationBanner || {}),
        },
      },
    };
  } catch {
    const fallback = createInitialStore();
    writeStoreFile(fallback);
    return fallback;
  }
}

function writeStoreFile(next: StoreSchema): void {
  ensureDataDirs();
  const tmpPath = `${STORE_PATH}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(next, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpPath, STORE_PATH);
}

export function readStore(): StoreSchema {
  if (cachedStore) return cachedStore;
  cachedStore = readStoreFromFile();
  return cachedStore;
}

export function writeStore(next: StoreSchema): void {
  ensureDataDirs();
  cachedStore = next;
  if (isDbConnected()) {
    queueMysqlSync(next);
  } else {
    writeStoreFile(next);
  }
}

export function generateId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 12)}`;
}
