import mysql, { type Pool, type PoolConnection, type RowDataPacket } from 'mysql2/promise';
import type {
  StoreSchema,
  UserRecord,
  PasswordResetRecord,
  AdminCredentialRecord,
  ProductRecord,
  MachineRecord,
  CadFileRecord,
  RfqRecord,
  QuotationRecord,
  OrderRecord,
  CareerRecord,
  JobApplicationRecord,
  ContactInquiryRecord,
  EmailNotificationRecord,
  ReviewRecord,
  SiteContentRecord,
} from './store.js';

export interface DbConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
}

export function getDbConfig(): DbConfig {
  // Support explicit DB_* variables first, then Railway's standard MYSQL* / URL variables
  const urlRaw = (process.env.MYSQL_PUBLIC_URL || process.env.MYSQL_URL || process.env.DATABASE_URL || '').trim();
  let urlCfg: Partial<DbConfig> = {};
  if (urlRaw) {
    try {
      const u = new URL(urlRaw);
      if (u.protocol === 'mysql:' || u.protocol === 'mysql2:') {
        urlCfg = {
          host: u.hostname,
          port: u.port ? Number(u.port) : 3306,
          user: decodeURIComponent(u.username || ''),
          password: decodeURIComponent(u.password || ''),
          database: u.pathname.replace(/^\/+/, ''),
        };
      }
    } catch {
      // Ignore invalid URL and fall back to discrete env vars
    }
  }

  const rawDbName = (
    process.env.DB_NAME ||
    process.env.MYSQLDATABASE ||
    urlCfg.database ||
    'desai_engineering'
  ).trim();
  // Restrict database identifier to safe characters for CREATE DATABASE / USE
  const database = /^[A-Za-z0-9_]+$/.test(rawDbName) ? rawDbName : 'desai_engineering';

  return {
    host: (process.env.DB_HOST || process.env.MYSQLHOST || urlCfg.host || 'localhost').trim(),
    port: Number(process.env.DB_PORT || process.env.MYSQLPORT || urlCfg.port || 3306),
    user: (process.env.DB_USER || process.env.MYSQLUSER || urlCfg.user || 'root').trim(),
    password: process.env.DB_PASSWORD ?? process.env.MYSQLPASSWORD ?? urlCfg.password ?? '',
    database,
  };
}

let pool: Pool | null = null;
let dbConnected = false;
let lastDbError: string | null = null;
let persistChain: Promise<void> = Promise.resolve();

export function isDbConnected(): boolean {
  return dbConnected;
}

export function getLastDbError(): string | null {
  return lastDbError;
}

export function getDbPool(): Pool | null {
  return pool;
}

function getMysqlAuthOptions(cfg: DbConfig) {
  const useSsl = process.env.DB_SSL?.trim().toLowerCase() === 'true';
  const allowKey = process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL?.trim().toLowerCase();
  const isLocal = cfg.host === 'localhost' || cfg.host === '127.0.0.1' || cfg.host === '::1';
  const allowPublicKeyRetrieval = allowKey === 'true' || (!useSsl && (isLocal || allowKey !== 'false'));
  return {
    ...(useSsl ? { ssl: { rejectUnauthorized: true } } : {}),
    ...(allowPublicKeyRetrieval ? { allowPublicKeyRetrieval: true } : {}),
  };
}

async function ensureDatabaseExists(cfg: DbConfig): Promise<void> {
  let bootstrap: mysql.Connection | null = null;
  try {
    bootstrap = await mysql.createConnection({
      host: cfg.host,
      port: cfg.port,
      user: cfg.user,
      password: cfg.password,
      connectTimeout: 10000,
      ...getMysqlAuthOptions(cfg),
    });
    await bootstrap.query(
      `CREATE DATABASE IF NOT EXISTS \`${cfg.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } catch (err) {
    const code = (err as { code?: string })?.code;
    // Managed MySQL providers (e.g. Railway) pre-create the database and may restrict CREATE DATABASE
    if (code === 'ER_DBACCESS_DENIED_ERROR' || code === 'ER_SPECIFIC_ACCESS_DENIED_ERROR') {
      console.warn(`[MySQL] Skipping CREATE DATABASE (restricted on host); connecting directly to '${cfg.database}'.`);
    } else {
      throw err;
    }
  } finally {
    if (bootstrap) await bootstrap.end().catch(() => {});
  }
}

const MIGRATION_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(160) NOT NULL,
    company VARCHAR(180) NOT NULL DEFAULT '',
    email VARCHAR(190) NOT NULL UNIQUE,
    phone VARCHAR(40) NOT NULL DEFAULT '',
    role VARCHAR(20) NOT NULL DEFAULT 'customer',
    password_hash TEXT NOT NULL,
    created_at VARCHAR(40) NOT NULL,
    INDEX idx_users_role (role)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS admin_credentials (
    id TINYINT PRIMARY KEY,
    email VARCHAR(190) NOT NULL,
    password_hash TEXT NOT NULL,
    claimed_at VARCHAR(40) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS password_resets (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    email VARCHAR(190) NOT NULL,
    code_hash VARCHAR(128) NOT NULL,
    expires_at BIGINT NOT NULL,
    used TINYINT(1) NOT NULL DEFAULT 0,
    created_at VARCHAR(40) NOT NULL,
    INDEX idx_resets_user (user_id),
    INDEX idx_resets_email (email)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    category VARCHAR(80) NOT NULL,
    material_summary VARCHAR(255) NOT NULL DEFAULT '',
    process VARCHAR(255) NOT NULL DEFAULT '',
    description TEXT NOT NULL,
    model_key VARCHAR(40) NOT NULL,
    image_key VARCHAR(40) NOT NULL,
    published TINYINT(1) NOT NULL DEFAULT 1,
    technical_note TEXT NOT NULL,
    created_at VARCHAR(40) NOT NULL,
    updated_at VARCHAR(40) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS machines (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    category VARCHAR(80) NOT NULL,
    axis_type VARCHAR(120) NOT NULL DEFAULT '',
    capability_summary TEXT NOT NULL,
    materials_supported VARCHAR(255) NOT NULL DEFAULT '',
    published TINYINT(1) NOT NULL DEFAULT 1,
    specification_note TEXT NOT NULL,
    image_key VARCHAR(40) NOT NULL,
    created_at VARCHAR(40) NOT NULL,
    updated_at VARCHAR(40) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS cad_files (
    id VARCHAR(64) PRIMARY KEY,
    original_name VARCHAR(255) NOT NULL,
    stored_name VARCHAR(255) NOT NULL,
    mime_type VARCHAR(120) NOT NULL DEFAULT 'application/octet-stream',
    size_bytes BIGINT NOT NULL DEFAULT 0,
    uploaded_by_user_id VARCHAR(64) NULL,
    uploaded_by_email VARCHAR(190) NOT NULL,
    rfq_id VARCHAR(64) NULL,
    created_at VARCHAR(40) NOT NULL,
    INDEX idx_cad_user (uploaded_by_user_id),
    INDEX idx_cad_rfq (rfq_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS rfqs (
    id VARCHAR(64) PRIMARY KEY,
    reference_code VARCHAR(80) NOT NULL UNIQUE,
    user_id VARCHAR(64) NULL,
    contact_name VARCHAR(160) NOT NULL,
    company VARCHAR(180) NOT NULL DEFAULT '',
    email VARCHAR(190) NOT NULL,
    phone VARCHAR(40) NOT NULL DEFAULT '',
    component_name VARCHAR(200) NOT NULL,
    material VARCHAR(160) NOT NULL DEFAULT '',
    process_type VARCHAR(160) NOT NULL DEFAULT '',
    quantity VARCHAR(100) NOT NULL DEFAULT '',
    delivery_date VARCHAR(60) NULL,
    notes TEXT NOT NULL,
    cad_file_id VARCHAR(64) NULL,
    cad_original_name VARCHAR(255) NULL,
    status VARCHAR(40) NOT NULL DEFAULT 'received',
    admin_response TEXT NULL,
    client_request_id VARCHAR(100) NULL,
    owner_notification_status VARCHAR(40) NULL,
    owner_notification_sent_at VARCHAR(40) NULL,
    owner_notification_error TEXT NULL,
    created_at VARCHAR(40) NOT NULL,
    updated_at VARCHAR(40) NOT NULL,
    INDEX idx_rfqs_user (user_id),
    INDEX idx_rfqs_email (email),
    INDEX idx_rfqs_status (status),
    INDEX idx_rfqs_client_req (client_request_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS quotations (
    id VARCHAR(64) PRIMARY KEY,
    quote_number VARCHAR(80) NOT NULL UNIQUE,
    rfq_id VARCHAR(64) NOT NULL,
    user_id VARCHAR(64) NULL,
    customer_email VARCHAR(190) NOT NULL,
    component_name VARCHAR(200) NOT NULL,
    amount_inr VARCHAR(80) NOT NULL,
    lead_time_note VARCHAR(180) NOT NULL DEFAULT '',
    validity_date VARCHAR(120) NOT NULL DEFAULT '',
    remarks TEXT NOT NULL,
    status VARCHAR(40) NOT NULL DEFAULT 'issued',
    customer_note TEXT NULL,
    created_at VARCHAR(40) NOT NULL,
    updated_at VARCHAR(40) NOT NULL,
    INDEX idx_quotes_rfq (rfq_id),
    INDEX idx_quotes_user (user_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(64) PRIMARY KEY,
    order_number VARCHAR(80) NOT NULL UNIQUE,
    quotation_id VARCHAR(64) NULL,
    rfq_id VARCHAR(64) NULL,
    user_id VARCHAR(64) NULL,
    customer_email VARCHAR(190) NOT NULL,
    component_name VARCHAR(200) NOT NULL,
    quantity VARCHAR(100) NOT NULL DEFAULT '',
    stage VARCHAR(50) NOT NULL DEFAULT 'order_confirmed',
    expected_dispatch VARCHAR(100) NOT NULL DEFAULT '',
    remarks TEXT NOT NULL,
    created_at VARCHAR(40) NOT NULL,
    updated_at VARCHAR(40) NOT NULL,
    INDEX idx_orders_user (user_id),
    INDEX idx_orders_email (customer_email)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS careers (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    department VARCHAR(120) NOT NULL DEFAULT '',
    location VARCHAR(160) NOT NULL DEFAULT '',
    employment_type VARCHAR(100) NOT NULL DEFAULT '',
    summary TEXT NOT NULL,
    published TINYINT(1) NOT NULL DEFAULT 1,
    created_at VARCHAR(40) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS job_applications (
    id VARCHAR(64) PRIMARY KEY,
    career_id VARCHAR(64) NULL,
    role_title VARCHAR(200) NOT NULL,
    applicant_name VARCHAR(160) NOT NULL,
    email VARCHAR(190) NOT NULL,
    phone VARCHAR(40) NOT NULL DEFAULT '',
    experience VARCHAR(120) NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    created_at VARCHAR(40) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS contact_inquiries (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(160) NOT NULL,
    company VARCHAR(180) NOT NULL DEFAULT '',
    email VARCHAR(190) NOT NULL,
    phone VARCHAR(40) NOT NULL DEFAULT '',
    subject VARCHAR(200) NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    created_at VARCHAR(40) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS email_notifications (
    id VARCHAR(64) PRIMARY KEY,
    recipient VARCHAR(190) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL,
    status VARCHAR(40) NOT NULL,
    detail TEXT NOT NULL,
    rfq_id VARCHAR(64) NULL,
    dedupe_key VARCHAR(160) NULL,
    attempts INT NOT NULL DEFAULT 1,
    last_attempt_at VARCHAR(40) NULL,
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    created_at VARCHAR(40) NOT NULL,
    INDEX idx_mail_rfq (rfq_id),
    INDEX idx_mail_dedupe (dedupe_key),
    INDEX idx_mail_status (status)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS reviews (
    id VARCHAR(64) PRIMARY KEY,
    customer_name VARCHAR(160) NOT NULL,
    company_name VARCHAR(180) NOT NULL DEFAULT '',
    email VARCHAR(190) NOT NULL,
    service_received VARCHAR(200) NOT NULL DEFAULT '',
    rating TINYINT NOT NULL,
    quality_rating TINYINT NULL,
    accuracy_rating TINYINT NULL,
    delivery_rating TINYINT NULL,
    service_rating TINYINT NULL,
    message TEXT NOT NULL,
    admin_response TEXT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'pending',
    featured TINYINT(1) NOT NULL DEFAULT 0,
    created_at VARCHAR(40) NOT NULL,
    updated_at VARCHAR(40) NOT NULL,
    approved_at VARCHAR(40) NULL,
    INDEX idx_reviews_status (status)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS activity_logs (
    id VARCHAR(64) PRIMARY KEY,
    actor_user_id VARCHAR(64) NULL,
    actor_email VARCHAR(190) NULL,
    actor_role VARCHAR(20) NOT NULL DEFAULT 'system',
    action VARCHAR(120) NOT NULL,
    entity_type VARCHAR(60) NOT NULL DEFAULT '',
    entity_id VARCHAR(64) NULL,
    detail TEXT NOT NULL,
    created_at VARCHAR(40) NOT NULL,
    INDEX idx_activity_created (created_at),
    INDEX idx_activity_actor (actor_user_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS site_settings (
    setting_key VARCHAR(80) PRIMARY KEY,
    setting_value LONGTEXT NOT NULL,
    updated_at VARCHAR(40) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

export async function initMysql(): Promise<{ connected: boolean; error: string | null }> {
  const cfg = getDbConfig();
  try {
    await ensureDatabaseExists(cfg);
    pool = mysql.createPool({
      host: cfg.host,
      port: cfg.port,
      user: cfg.user,
      password: cfg.password,
      database: cfg.database,
      waitForConnections: true,
      connectionLimit: 5,
      maxIdle: 2,
      idleTimeout: 60000,
      queueLimit: 0,
      charset: 'utf8mb4',
      ...getMysqlAuthOptions(cfg),
    });

    const conn = await pool.getConnection();
    try {
      for (const stmt of MIGRATION_STATEMENTS) {
        await conn.query(stmt);
      }
    } finally {
      conn.release();
    }

    dbConnected = true;
    lastDbError = null;
    console.log(`[MySQL] Connected to ${cfg.host}:${cfg.port}/${cfg.database} (migrations applied)`);
    return { connected: true, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    dbConnected = false;
    lastDbError = msg;
    if (pool) {
      await pool.end().catch(() => {});
      pool = null;
    }
    console.error(`[MySQL] Connection failed (${cfg.host}:${cfg.port}/${cfg.database}): ${msg}`);
    return { connected: false, error: msg };
  }
}

export async function isMysqlEmpty(): Promise<boolean> {
  if (!pool || !dbConnected) return true;
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT
      (SELECT COUNT(*) FROM users) AS users_cnt,
      (SELECT COUNT(*) FROM products) AS products_cnt,
      (SELECT COUNT(*) FROM rfqs) AS rfqs_cnt,
      (SELECT COUNT(*) FROM site_settings) AS settings_cnt`
  );
  const r = (rows[0] || {}) as Record<string, unknown>;
  return (
    Number(r.users_cnt || 0) === 0 &&
    Number(r.products_cnt || 0) === 0 &&
    Number(r.rfqs_cnt || 0) === 0 &&
    Number(r.settings_cnt || 0) === 0
  );
}

export async function loadStoreFromMysql(fallback: StoreSchema): Promise<StoreSchema> {
  if (!pool || !dbConnected) return fallback;

  const [
    usersRows,
    adminRows,
    resetRows,
    productRows,
    machineRows,
    cadRows,
    rfqRows,
    quoteRows,
    orderRows,
    careerRows,
    appRows,
    inquiryRows,
    mailRows,
    reviewRows,
    settingRows,
  ] = await Promise.all([
    pool.query<RowDataPacket[]>('SELECT * FROM users ORDER BY created_at ASC'),
    pool.query<RowDataPacket[]>('SELECT * FROM admin_credentials WHERE id = 1'),
    pool.query<RowDataPacket[]>('SELECT * FROM password_resets ORDER BY created_at DESC'),
    pool.query<RowDataPacket[]>('SELECT * FROM products ORDER BY created_at ASC'),
    pool.query<RowDataPacket[]>('SELECT * FROM machines ORDER BY created_at ASC'),
    pool.query<RowDataPacket[]>('SELECT * FROM cad_files ORDER BY created_at DESC'),
    pool.query<RowDataPacket[]>('SELECT * FROM rfqs ORDER BY created_at DESC'),
    pool.query<RowDataPacket[]>('SELECT * FROM quotations ORDER BY created_at DESC'),
    pool.query<RowDataPacket[]>('SELECT * FROM orders ORDER BY created_at DESC'),
    pool.query<RowDataPacket[]>('SELECT * FROM careers ORDER BY created_at DESC'),
    pool.query<RowDataPacket[]>('SELECT * FROM job_applications ORDER BY created_at DESC'),
    pool.query<RowDataPacket[]>('SELECT * FROM contact_inquiries ORDER BY created_at DESC'),
    pool.query<RowDataPacket[]>('SELECT * FROM email_notifications ORDER BY created_at DESC LIMIT 200'),
    pool.query<RowDataPacket[]>('SELECT * FROM reviews ORDER BY created_at DESC'),
    pool.query<RowDataPacket[]>('SELECT setting_key, setting_value FROM site_settings'),
  ]);

  const users: UserRecord[] = usersRows[0].map((r) => ({
    id: r.id,
    name: r.name,
    company: r.company,
    email: r.email,
    phone: r.phone,
    role: r.role as UserRecord['role'],
    passwordHash: r.password_hash,
    createdAt: r.created_at,
  }));

  const adminCredential: AdminCredentialRecord | null = adminRows[0][0]
    ? {
        email: adminRows[0][0].email,
        passwordHash: adminRows[0][0].password_hash,
        claimedAt: adminRows[0][0].claimed_at,
      }
    : null;

  const passwordResets: PasswordResetRecord[] = resetRows[0].map((r) => ({
    id: r.id,
    userId: r.user_id,
    email: r.email,
    codeHash: r.code_hash,
    expiresAt: Number(r.expires_at),
    used: Boolean(r.used),
    createdAt: r.created_at,
  }));

  const products: ProductRecord[] = productRows[0].map((r) => ({
    id: r.id,
    name: r.name,
    category: r.category,
    materialSummary: r.material_summary,
    process: r.process,
    description: r.description,
    modelKey: r.model_key,
    imageKey: r.image_key,
    published: Boolean(r.published),
    technicalNote: r.technical_note,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));

  const machines: MachineRecord[] = machineRows[0].map((r) => ({
    id: r.id,
    name: r.name,
    category: r.category,
    axisType: r.axis_type,
    capabilitySummary: r.capability_summary,
    materialsSupported: r.materials_supported,
    published: Boolean(r.published),
    specificationNote: r.specification_note,
    imageKey: r.image_key,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));

  const cadFiles: CadFileRecord[] = cadRows[0].map((r) => ({
    id: r.id,
    originalName: r.original_name,
    storedName: r.stored_name,
    mimeType: r.mime_type,
    sizeBytes: Number(r.size_bytes),
    uploadedByUserId: r.uploaded_by_user_id || null,
    uploadedByEmail: r.uploaded_by_email,
    rfqId: r.rfq_id || null,
    createdAt: r.created_at,
  }));

  const rfqs: RfqRecord[] = rfqRows[0].map((r) => ({
    id: r.id,
    referenceCode: r.reference_code,
    userId: r.user_id || null,
    contactName: r.contact_name,
    company: r.company,
    email: r.email,
    phone: r.phone,
    componentName: r.component_name,
    material: r.material,
    processType: r.process_type,
    quantity: r.quantity,
    deliveryDate: r.delivery_date || undefined,
    notes: r.notes,
    cadFileId: r.cad_file_id || null,
    cadOriginalName: r.cad_original_name || null,
    status: r.status,
    adminResponse: r.admin_response || undefined,
    clientRequestId: r.client_request_id || undefined,
    ownerNotificationStatus: r.owner_notification_status || undefined,
    ownerNotificationSentAt: r.owner_notification_sent_at || undefined,
    ownerNotificationError: r.owner_notification_error || undefined,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));

  const quotations: QuotationRecord[] = quoteRows[0].map((r) => ({
    id: r.id,
    quoteNumber: r.quote_number,
    rfqId: r.rfq_id,
    userId: r.user_id || null,
    customerEmail: r.customer_email,
    componentName: r.component_name,
    amountInr: r.amount_inr,
    leadTimeNote: r.lead_time_note,
    validityDate: r.validity_date,
    remarks: r.remarks,
    status: r.status,
    customerNote: r.customer_note || undefined,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));

  const orders: OrderRecord[] = orderRows[0].map((r) => ({
    id: r.id,
    orderNumber: r.order_number,
    quotationId: r.quotation_id || null,
    rfqId: r.rfq_id || null,
    userId: r.user_id || null,
    customerEmail: r.customer_email,
    componentName: r.component_name,
    quantity: r.quantity,
    stage: r.stage,
    expectedDispatch: r.expected_dispatch,
    remarks: r.remarks,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));

  const careers: CareerRecord[] = careerRows[0].map((r) => ({
    id: r.id,
    title: r.title,
    department: r.department,
    location: r.location,
    employmentType: r.employment_type,
    summary: r.summary,
    published: Boolean(r.published),
    createdAt: r.created_at,
  }));

  const applications: JobApplicationRecord[] = appRows[0].map((r) => ({
    id: r.id,
    careerId: r.career_id || null,
    roleTitle: r.role_title,
    applicantName: r.applicant_name,
    email: r.email,
    phone: r.phone,
    experience: r.experience,
    message: r.message,
    createdAt: r.created_at,
  }));

  const contactInquiries: ContactInquiryRecord[] = inquiryRows[0].map((r) => ({
    id: r.id,
    name: r.name,
    company: r.company,
    email: r.email,
    phone: r.phone,
    subject: r.subject,
    message: r.message,
    read: Boolean(r.is_read),
    createdAt: r.created_at,
  }));

  const emailNotifications: EmailNotificationRecord[] = mailRows[0].map((r) => ({
    id: r.id,
    recipient: r.recipient,
    subject: r.subject,
    category: r.category,
    status: r.status,
    detail: r.detail,
    rfqId: r.rfq_id || undefined,
    dedupeKey: r.dedupe_key || undefined,
    attempts: Number(r.attempts || 1),
    lastAttemptAt: r.last_attempt_at || undefined,
    read: Boolean(r.is_read),
    createdAt: r.created_at,
  }));

  const reviews: ReviewRecord[] = reviewRows[0].map((r) => ({
    id: r.id,
    customerName: r.customer_name,
    companyName: r.company_name,
    email: r.email,
    serviceReceived: r.service_received,
    rating: Number(r.rating),
    qualityRating: r.quality_rating !== null && r.quality_rating !== undefined ? Number(r.quality_rating) : undefined,
    accuracyRating: r.accuracy_rating !== null && r.accuracy_rating !== undefined ? Number(r.accuracy_rating) : undefined,
    deliveryRating: r.delivery_rating !== null && r.delivery_rating !== undefined ? Number(r.delivery_rating) : undefined,
    serviceRating: r.service_rating !== null && r.service_rating !== undefined ? Number(r.service_rating) : undefined,
    message: r.message,
    adminResponse: r.admin_response || undefined,
    status: r.status,
    featured: Boolean(r.featured),
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    approvedAt: r.approved_at || null,
  }));

  let siteContent: SiteContentRecord = fallback.siteContent;
  let brochureDownloads = 0;
  for (const row of settingRows[0]) {
    if (row.setting_key === 'site_content') {
      try {
        const parsed = JSON.parse(row.setting_value) as Partial<SiteContentRecord>;
        siteContent = {
          ...fallback.siteContent,
          ...parsed,
          certificationBanner: {
            ...fallback.siteContent.certificationBanner,
            ...(parsed.certificationBanner || {}),
          },
        };
      } catch {
        // Keep fallback
      }
    } else if (row.setting_key === 'brochure_downloads') {
      brochureDownloads = Number(row.setting_value || 0);
    }
  }

  return {
    users,
    passwordResets,
    adminCredential,
    products,
    machines,
    cadFiles,
    rfqs,
    quotations,
    orders,
    careers,
    applications,
    contactInquiries,
    emailNotifications,
    reviews,
    siteContent,
    brochureDownloads,
  };
}

async function deleteRemovedIds(conn: PoolConnection, table: string, keepIds: string[]): Promise<void> {
  if (keepIds.length === 0) {
    await conn.query(`DELETE FROM \`${table}\``);
    return;
  }
  const placeholders = keepIds.map(() => '?').join(',');
  await conn.query(`DELETE FROM \`${table}\` WHERE id NOT IN (${placeholders})`, keepIds);
}

async function writeSnapshotToMysql(snapshot: StoreSchema): Promise<void> {
  if (!pool || !dbConnected) return;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    await deleteRemovedIds(conn, 'users', snapshot.users.map((x) => x.id));
    for (const u of snapshot.users) {
      await conn.query(
        `INSERT INTO users (id, name, company, email, phone, role, password_hash, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name=VALUES(name), company=VALUES(company), email=VALUES(email),
         phone=VALUES(phone), role=VALUES(role), password_hash=VALUES(password_hash)`,
        [u.id, u.name, u.company, u.email, u.phone, u.role, u.passwordHash, u.createdAt]
      );
    }

    if (snapshot.adminCredential) {
      const a = snapshot.adminCredential;
      await conn.query(
        `INSERT INTO admin_credentials (id, email, password_hash, claimed_at)
         VALUES (1, ?, ?, ?)
         ON DUPLICATE KEY UPDATE email=VALUES(email), password_hash=VALUES(password_hash), claimed_at=VALUES(claimed_at)`,
        [a.email, a.passwordHash, a.claimedAt]
      );
    } else {
      await conn.query('DELETE FROM admin_credentials');
    }

    await deleteRemovedIds(conn, 'password_resets', snapshot.passwordResets.map((x) => x.id));
    for (const r of snapshot.passwordResets) {
      await conn.query(
        `INSERT INTO password_resets (id, user_id, email, code_hash, expires_at, used, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE used=VALUES(used), code_hash=VALUES(code_hash), expires_at=VALUES(expires_at)`,
        [r.id, r.userId, r.email, r.codeHash, r.expiresAt, r.used ? 1 : 0, r.createdAt]
      );
    }

    await deleteRemovedIds(conn, 'products', snapshot.products.map((x) => x.id));
    for (const p of snapshot.products) {
      await conn.query(
        `INSERT INTO products (id, name, category, material_summary, process, description, model_key, image_key, published, technical_note, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name=VALUES(name), category=VALUES(category), material_summary=VALUES(material_summary),
         process=VALUES(process), description=VALUES(description), model_key=VALUES(model_key), image_key=VALUES(image_key),
         published=VALUES(published), technical_note=VALUES(technical_note), updated_at=VALUES(updated_at)`,
        [
          p.id, p.name, p.category, p.materialSummary, p.process, p.description,
          p.modelKey, p.imageKey, p.published ? 1 : 0, p.technicalNote, p.createdAt, p.updatedAt,
        ]
      );
    }

    await deleteRemovedIds(conn, 'machines', snapshot.machines.map((x) => x.id));
    for (const m of snapshot.machines) {
      await conn.query(
        `INSERT INTO machines (id, name, category, axis_type, capability_summary, materials_supported, published, specification_note, image_key, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name=VALUES(name), category=VALUES(category), axis_type=VALUES(axis_type),
         capability_summary=VALUES(capability_summary), materials_supported=VALUES(materials_supported),
         published=VALUES(published), specification_note=VALUES(specification_note), image_key=VALUES(image_key),
         updated_at=VALUES(updated_at)`,
        [
          m.id, m.name, m.category, m.axisType, m.capabilitySummary, m.materialsSupported,
          m.published ? 1 : 0, m.specificationNote, m.imageKey, m.createdAt, m.updatedAt,
        ]
      );
    }

    await deleteRemovedIds(conn, 'cad_files', snapshot.cadFiles.map((x) => x.id));
    for (const f of snapshot.cadFiles) {
      await conn.query(
        `INSERT INTO cad_files (id, original_name, stored_name, mime_type, size_bytes, uploaded_by_user_id, uploaded_by_email, rfq_id, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE uploaded_by_user_id=VALUES(uploaded_by_user_id), uploaded_by_email=VALUES(uploaded_by_email), rfq_id=VALUES(rfq_id)`,
        [f.id, f.originalName, f.storedName, f.mimeType, f.sizeBytes, f.uploadedByUserId, f.uploadedByEmail, f.rfqId, f.createdAt]
      );
    }

    await deleteRemovedIds(conn, 'rfqs', snapshot.rfqs.map((x) => x.id));
    for (const r of snapshot.rfqs) {
      await conn.query(
        `INSERT INTO rfqs (id, reference_code, user_id, contact_name, company, email, phone, component_name, material, process_type, quantity, delivery_date, notes, cad_file_id, cad_original_name, status, admin_response, client_request_id, owner_notification_status, owner_notification_sent_at, owner_notification_error, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE status=VALUES(status), admin_response=VALUES(admin_response),
         owner_notification_status=VALUES(owner_notification_status), owner_notification_sent_at=VALUES(owner_notification_sent_at),
         owner_notification_error=VALUES(owner_notification_error), updated_at=VALUES(updated_at)`,
        [
          r.id, r.referenceCode, r.userId, r.contactName, r.company, r.email, r.phone,
          r.componentName, r.material, r.processType, r.quantity, r.deliveryDate || null,
          r.notes, r.cadFileId, r.cadOriginalName, r.status, r.adminResponse || null,
          r.clientRequestId || null, r.ownerNotificationStatus || null,
          r.ownerNotificationSentAt || null, r.ownerNotificationError || null,
          r.createdAt, r.updatedAt,
        ]
      );
    }

    await deleteRemovedIds(conn, 'quotations', snapshot.quotations.map((x) => x.id));
    for (const q of snapshot.quotations) {
      await conn.query(
        `INSERT INTO quotations (id, quote_number, rfq_id, user_id, customer_email, component_name, amount_inr, lead_time_note, validity_date, remarks, status, customer_note, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE amount_inr=VALUES(amount_inr), lead_time_note=VALUES(lead_time_note),
         validity_date=VALUES(validity_date), remarks=VALUES(remarks), status=VALUES(status),
         customer_note=VALUES(customer_note), updated_at=VALUES(updated_at)`,
        [
          q.id, q.quoteNumber, q.rfqId, q.userId, q.customerEmail, q.componentName,
          q.amountInr, q.leadTimeNote, q.validityDate, q.remarks, q.status,
          q.customerNote || null, q.createdAt, q.updatedAt,
        ]
      );
    }

    await deleteRemovedIds(conn, 'orders', snapshot.orders.map((x) => x.id));
    for (const o of snapshot.orders) {
      await conn.query(
        `INSERT INTO orders (id, order_number, quotation_id, rfq_id, user_id, customer_email, component_name, quantity, stage, expected_dispatch, remarks, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE stage=VALUES(stage), expected_dispatch=VALUES(expected_dispatch),
         remarks=VALUES(remarks), updated_at=VALUES(updated_at)`,
        [
          o.id, o.orderNumber, o.quotationId, o.rfqId, o.userId, o.customerEmail,
          o.componentName, o.quantity, o.stage, o.expectedDispatch, o.remarks,
          o.createdAt, o.updatedAt,
        ]
      );
    }

    await deleteRemovedIds(conn, 'careers', snapshot.careers.map((x) => x.id));
    for (const c of snapshot.careers) {
      await conn.query(
        `INSERT INTO careers (id, title, department, location, employment_type, summary, published, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE title=VALUES(title), department=VALUES(department),
         location=VALUES(location), employment_type=VALUES(employment_type), summary=VALUES(summary),
         published=VALUES(published)`,
        [c.id, c.title, c.department, c.location, c.employmentType, c.summary, c.published ? 1 : 0, c.createdAt]
      );
    }

    await deleteRemovedIds(conn, 'job_applications', snapshot.applications.map((x) => x.id));
    for (const a of snapshot.applications) {
      await conn.query(
        `INSERT INTO job_applications (id, career_id, role_title, applicant_name, email, phone, experience, message, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE message=VALUES(message)`,
        [a.id, a.careerId, a.roleTitle, a.applicantName, a.email, a.phone, a.experience, a.message, a.createdAt]
      );
    }

    await deleteRemovedIds(conn, 'contact_inquiries', snapshot.contactInquiries.map((x) => x.id));
    for (const i of snapshot.contactInquiries) {
      await conn.query(
        `INSERT INTO contact_inquiries (id, name, company, email, phone, subject, message, is_read, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE is_read=VALUES(is_read)`,
        [i.id, i.name, i.company, i.email, i.phone, i.subject, i.message, i.read ? 1 : 0, i.createdAt]
      );
    }

    await deleteRemovedIds(conn, 'email_notifications', snapshot.emailNotifications.map((x) => x.id));
    for (const n of snapshot.emailNotifications) {
      await conn.query(
        `INSERT INTO email_notifications (id, recipient, subject, category, status, detail, rfq_id, dedupe_key, attempts, last_attempt_at, is_read, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE status=VALUES(status), detail=VALUES(detail), attempts=VALUES(attempts),
         last_attempt_at=VALUES(last_attempt_at), is_read=VALUES(is_read)`,
        [
          n.id, n.recipient, n.subject, n.category, n.status, n.detail,
          n.rfqId || null, n.dedupeKey || null, n.attempts || 1, n.lastAttemptAt || null,
          n.read ? 1 : 0, n.createdAt,
        ]
      );
    }

    await deleteRemovedIds(conn, 'reviews', snapshot.reviews.map((x) => x.id));
    for (const rv of snapshot.reviews) {
      await conn.query(
        `INSERT INTO reviews (id, customer_name, company_name, email, service_received, rating, quality_rating, accuracy_rating, delivery_rating, service_rating, message, admin_response, status, featured, created_at, updated_at, approved_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE status=VALUES(status), admin_response=VALUES(admin_response),
         featured=VALUES(featured), approved_at=VALUES(approved_at), updated_at=VALUES(updated_at)`,
        [
          rv.id, rv.customerName, rv.companyName, rv.email, rv.serviceReceived,
          rv.rating, rv.qualityRating ?? null, rv.accuracyRating ?? null,
          rv.deliveryRating ?? null, rv.serviceRating ?? null,
          rv.message, rv.adminResponse || null, rv.status, rv.featured ? 1 : 0,
          rv.createdAt, rv.updatedAt, rv.approvedAt || null,
        ]
      );
    }

    const updatedAt = snapshot.siteContent.updatedAt || new Date().toISOString();
    await conn.query(
      `INSERT INTO site_settings (setting_key, setting_value, updated_at)
       VALUES ('site_content', ?, ?)
       ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value), updated_at=VALUES(updated_at)`,
      [JSON.stringify(snapshot.siteContent), updatedAt]
    );
    await conn.query(
      `INSERT INTO site_settings (setting_key, setting_value, updated_at)
       VALUES ('brochure_downloads', ?, ?)
       ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value), updated_at=VALUES(updated_at)`,
      [String(snapshot.brochureDownloads || 0), updatedAt]
    );

    await conn.commit();
  } catch (err) {
    await conn.rollback().catch(() => {});
    lastDbError = err instanceof Error ? err.message : String(err);
    console.error(`[MySQL] Failed to persist store snapshot: ${lastDbError}`);
  } finally {
    conn.release();
  }
}

export function queueMysqlSync(snapshot: StoreSchema): void {
  if (!pool || !dbConnected) return;
  const cloned = structuredClone(snapshot);
  persistChain = persistChain.then(() => writeSnapshotToMysql(cloned)).catch(() => {});
}

export async function flushDbWrites(): Promise<void> {
  await persistChain;
}

export async function closeDbPool(): Promise<void> {
  await flushDbWrites();
  if (pool) {
    await pool.end().catch(() => {});
    pool = null;
    dbConnected = false;
  }
}

export async function recordActivityLog(entry: {
  id: string;
  actorUserId?: string | null;
  actorEmail?: string | null;
  actorRole: 'customer' | 'admin' | 'system';
  action: string;
  entityType: string;
  entityId?: string | null;
  detail: string;
}): Promise<void> {
  if (!pool || !dbConnected) return;
  try {
    await pool.query(
      `INSERT INTO activity_logs (id, actor_user_id, actor_email, actor_role, action, entity_type, entity_id, detail, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        entry.id,
        entry.actorUserId || null,
        entry.actorEmail || null,
        entry.actorRole,
        entry.action,
        entry.entityType,
        entry.entityId || null,
        entry.detail,
        new Date().toISOString(),
      ]
    );
  } catch (err) {
    console.error('[MySQL] Failed to write activity log:', err instanceof Error ? err.message : err);
  }
}

export async function getMysqlStatus(): Promise<{
  connected: boolean;
  host: string;
  port: number;
  database: string;
  error: string | null;
  counts?: Record<string, number>;
}> {
  const cfg = getDbConfig();
  if (!pool || !dbConnected) {
    return {
      connected: false,
      host: cfg.host,
      port: cfg.port,
      database: cfg.database,
      error: lastDbError || 'Not connected',
    };
  }
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT
        (SELECT COUNT(*) FROM users) AS users,
        (SELECT COUNT(*) FROM rfqs) AS rfqs,
        (SELECT COUNT(*) FROM cad_files) AS cadFiles,
        (SELECT COUNT(*) FROM quotations) AS quotations,
        (SELECT COUNT(*) FROM orders) AS orders,
        (SELECT COUNT(*) FROM reviews) AS reviews,
        (SELECT COUNT(*) FROM contact_inquiries) AS enquiries,
        (SELECT COUNT(*) FROM email_notifications) AS emailNotifications,
        (SELECT COUNT(*) FROM activity_logs) AS activityLogs`
    );
    return {
      connected: true,
      host: cfg.host,
      port: cfg.port,
      database: cfg.database,
      error: null,
      counts: rows[0] as Record<string, number>,
    };
  } catch (err) {
    return {
      connected: false,
      host: cfg.host,
      port: cfg.port,
      database: cfg.database,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
