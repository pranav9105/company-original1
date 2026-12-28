import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  FileText,
  Package,
  Users,
  Star,
  FileCode,
  Mail,
  Bell,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Search,
  Download,
  Trash2,
  Plus,
  CheckCircle2,
  Award,
  RefreshCw,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import CertificationBanner from '../components/layout/CertificationBanner';
import CinematicAuthView from '../components/auth/CinematicAuthView';
import { useAuth } from '../contexts/AuthContext';
import { useCatalog } from '../contexts/DataContext';
import { apiRequest, downloadProtectedCadFile, downloadProtectedQuotation } from '../lib/api';
import type {
  AdminReviewItem,
  CadFileSummaryItem,
  CertificationBannerConfig,
  ContactInquiryItem,
  CustomerSummaryItem,
  EmailNotificationItem,
  JobApplicationItem,
  MachineItem,
  MonthlyAnalyticsPoint,
  OrderItem,
  OrderStage,
  PageId,
  ProductItem,
  QuotationItem,
  RecentActivityItem,
  ReviewAnalytics,
  ReviewStatus,
  RfqItem,
  RfqStatus,
  SiteContent,
} from '../lib/types';

interface AdminOverview {
  products: ProductItem[];
  machines: MachineItem[];
  rfqs: RfqItem[];
  quotations: QuotationItem[];
  orders: OrderItem[];
  applications: JobApplicationItem[];
  contactInquiries: ContactInquiryItem[];
  emailNotifications: EmailNotificationItem[];
  adminNotifications?: EmailNotificationItem[];
  unreadNotifications?: number;
  unreadEnquiries?: number;
  monthlyAnalytics?: MonthlyAnalyticsPoint[];
  recentActivity?: RecentActivityItem[];
  siteContent: SiteContent;
  reviews: AdminReviewItem[];
  reviewAnalytics: ReviewAnalytics;
  customers?: CustomerSummaryItem[];
  cadFiles?: CadFileSummaryItem[];
  brochureDownloads: number;
  smtpConfigured: boolean;
  userCount: number;
}

type AdminSection =
  | 'dashboard'
  | 'rfqs'
  | 'quotations'
  | 'orders'
  | 'customers'
  | 'reviews'
  | 'drawings'
  | 'enquiries'
  | 'notifications'
  | 'analytics'
  | 'settings';

const RFQ_STATUS_OPTIONS: Array<{ value: RfqStatus; label: string }> = [
  { value: 'received', label: 'New' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'quoted', label: 'Quotation Sent' },
  { value: 'approved', label: 'Accepted' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'in_production', label: 'In Production' },
  { value: 'dispatched', label: 'Dispatched' },
  { value: 'closed', label: 'Completed' },
];

const RFQ_STATUS_STYLE: Record<RfqStatus, string> = {
  received: 'border-amber-500/50 bg-amber-950/40 text-amber-300',
  under_review: 'border-blue-500/50 bg-blue-950/40 text-blue-300',
  quoted: 'border-cyan-500/50 bg-cyan-950/40 text-cyan-300',
  approved: 'border-emerald-500/50 bg-emerald-950/40 text-emerald-300',
  rejected: 'border-red-500/50 bg-red-950/40 text-red-300',
  in_production: 'border-indigo-500/50 bg-indigo-950/40 text-indigo-300',
  dispatched: 'border-sky-500/50 bg-sky-950/40 text-sky-300',
  closed: 'border-emerald-500/60 bg-emerald-950/60 text-emerald-200',
};

const RFQ_STATUS_LABEL: Record<RfqStatus, string> = {
  received: 'New',
  under_review: 'Under Review',
  quoted: 'Quotation Sent',
  approved: 'Accepted',
  rejected: 'Rejected',
  in_production: 'In Production',
  dispatched: 'Dispatched',
  closed: 'Completed',
};

const ORDER_STAGE_OPTIONS: Array<{ value: OrderStage; label: string }> = [
  { value: 'order_confirmed', label: 'Order Confirmed' },
  { value: 'material_procurement', label: 'Material Procurement' },
  { value: 'machining', label: 'Machining' },
  { value: 'quality_inspection', label: 'Quality Inspection' },
  { value: 'ready_for_dispatch', label: 'Ready for Dispatch' },
  { value: 'dispatched', label: 'Dispatched' },
];

const QUOTE_STATUS_STYLE: Record<QuotationItem['status'], string> = {
  draft: 'border-slate-600 bg-slate-900 text-slate-300',
  issued: 'border-blue-500/50 bg-blue-950/40 text-blue-300',
  accepted: 'border-emerald-500/50 bg-emerald-950/40 text-emerald-300',
  revised: 'border-cyan-500/50 bg-cyan-950/40 text-cyan-300',
  rejected: 'border-red-500/50 bg-red-950/40 text-red-300',
  revision_requested: 'border-amber-500/50 bg-amber-950/40 text-amber-300',
};

const QUOTE_STATUS_LABEL: Record<QuotationItem['status'], string> = {
  draft: 'Draft',
  issued: 'Sent',
  accepted: 'Accepted',
  revised: 'Revised',
  rejected: 'Rejected',
  revision_requested: 'Changes Requested',
};

const PIE_COLORS = ['#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#6366f1', '#ef4444', '#64748b'];

const defaultBanner: CertificationBannerConfig = {
  published: false,
  authorizedByBody: false,
  bodyName: 'TÜV NORD',
  label: 'ISO CERTIFIED',
  standard: 'ISO 9001:2015',
  certificateNumber: '',
  validUntil: '',
  verifyUrl: '',
};

const PAGE_SIZE = 8;

export default function AdminDashboardPage({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const { user, loading: authLoading, logout } = useAuth();
  const { refreshCatalog } = useCatalog();

  const [section, setSection] = useState<AdminSection>('dashboard');
  const [settingsTab, setSettingsTab] = useState<'content' | 'products' | 'machines' | 'system'>('content');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; tone?: 'ok' | 'err' } | null>(null);

  // Filters & Pagination
  const [rfqSearch, setRfqSearch] = useState('');
  const [rfqStatusFilter, setRfqStatusFilter] = useState<'all' | RfqStatus>('all');
  const [rfqPage, setRfqPage] = useState(1);

  const [quoteSearch, setQuoteSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');

  const [reviewStatusFilter, setReviewStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'featured'>('all');
  const [reviewRatingFilter, setReviewRatingFilter] = useState<'all' | 5 | 4 | 3 | 2 | 1>('all');

  // Forms / Drafts
  const [contentDraft, setContentDraft] = useState<SiteContent | null>(null);
  const [quoteTarget, setQuoteTarget] = useState<RfqItem | null>(null);
  const [quoteForm, setQuoteForm] = useState({
    amountInr: '',
    leadTimeNote: '',
    validityDate: '15 days from issue',
    remarks: '',
  });
  const [rfqResponseDrafts, setRfqResponseDrafts] = useState<Record<string, string>>({});
  const [savingRfqRespId, setSavingRfqRespId] = useState<string | null>(null);
  const [reviewReplyDrafts, setReviewReplyDrafts] = useState<Record<string, string>>({});
  const [savingReviewReplyId, setSavingReviewReplyId] = useState<string | null>(null);

  const [orderForm, setOrderForm] = useState({
    customerEmail: '',
    componentName: '',
    quantity: '',
    expectedDispatch: '',
    remarks: '',
    rfqId: '',
    quotationId: '',
  });

  const [newProd, setNewProd] = useState({
    name: '',
    category: 'Turned Assemblies' as ProductItem['category'],
    materialSummary: '',
    process: 'CNC Turning',
    description: '',
    modelKey: 'hub_sleeve' as ProductItem['modelKey'],
    imageKey: 'parts_studio' as ProductItem['imageKey'],
  });

  const [newMac, setNewMac] = useState({
    name: '',
    category: 'CNC Turning' as MachineItem['category'],
    axisType: '',
    capabilitySummary: '',
    materialsSupported: 'MS, SS, Cast Iron',
    imageKey: 'turning' as MachineItem['imageKey'],
  });

  const isAdmin = user?.role === 'admin';

  const notify = (msg: string, tone: 'ok' | 'err' = 'ok') => {
    setToast({ msg, tone });
    setTimeout(() => setToast(null), 4000);
  };

  const loadAdmin = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const res = await apiRequest<AdminOverview>('/api/admin/overview');
      setData(res);
      setContentDraft(res.siteContent);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to load admin dashboard.', 'err');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  // Derived metrics
  const stats = useMemo(() => {
    const rfqs = data?.rfqs || [];
    const quotes = data?.quotations || [];
    const orders = data?.orders || [];
    const reviews = data?.reviews || [];
    return {
      totalCustomers: data?.userCount || 0,
      totalRfqs: rfqs.length,
      pendingRfqs: rfqs.filter((r) => r.status === 'received' || r.status === 'under_review').length,
      approvedQuotes: quotes.filter((q) => q.status === 'accepted').length,
      completedOrders: orders.filter((o) => o.stage === 'dispatched').length,
      totalReviews: reviews.length,
      pendingReviews: reviews.filter((r) => r.status === 'pending').length,
      avgRating: data?.reviewAnalytics?.averageRating || 0,
      unreadEnquiries: data?.unreadEnquiries ?? (data?.contactInquiries.filter((c) => !c.read).length || 0),
      unreadNotifications: data?.unreadNotifications || 0,
    };
  }, [data]);

  const filteredRfqs = useMemo(() => {
    const list = data?.rfqs || [];
    const q = rfqSearch.trim().toLowerCase();
    return list.filter((r) => {
      if (rfqStatusFilter !== 'all' && r.status !== rfqStatusFilter) return false;
      if (!q) return true;
      return (
        r.referenceCode.toLowerCase().includes(q) ||
        r.componentName.toLowerCase().includes(q) ||
        r.company.toLowerCase().includes(q) ||
        r.contactName.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.material.toLowerCase().includes(q)
      );
    });
  }, [data, rfqSearch, rfqStatusFilter]);

  const paginatedRfqs = useMemo(() => {
    const start = (rfqPage - 1) * PAGE_SIZE;
    return filteredRfqs.slice(start, start + PAGE_SIZE);
  }, [filteredRfqs, rfqPage]);

  const totalRfqPages = Math.max(1, Math.ceil(filteredRfqs.length / PAGE_SIZE));

  const filteredQuotes = useMemo(() => {
    const list = data?.quotations || [];
    const q = quoteSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) =>
        item.quoteNumber.toLowerCase().includes(q) ||
        item.componentName.toLowerCase().includes(q) ||
        item.customerEmail.toLowerCase().includes(q)
    );
  }, [data, quoteSearch]);

  const filteredCustomers = useMemo(() => {
    const list = data?.customers || [];
    const q = customerSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [data, customerSearch]);

  const filteredReviews = useMemo(() => {
    const list = data?.reviews || [];
    return list.filter((r) => {
      if (reviewStatusFilter === 'featured' && !r.featured) return false;
      if (
        reviewStatusFilter !== 'all' &&
        reviewStatusFilter !== 'featured' &&
        r.status !== reviewStatusFilter
      ) {
        return false;
      }
      if (reviewRatingFilter !== 'all' && r.rating !== reviewRatingFilter) return false;
      return true;
    });
  }, [data, reviewStatusFilter, reviewRatingFilter]);

  const rfqStatusChartData = useMemo(() => {
    const counts = new Map<RfqStatus, number>();
    for (const r of data?.rfqs || []) {
      counts.set(r.status, (counts.get(r.status) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([status, value]) => ({
      name: RFQ_STATUS_LABEL[status] || status,
      value,
    }));
  }, [data]);

  const ratingChartData = useMemo(() => {
    const dist = data?.reviewAnalytics?.distribution || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    return ([5, 4, 3, 2, 1] as const).map((star) => ({
      label: `${star} Star`,
      count: dist[star] || 0,
    }));
  }, [data]);

  // Actions
  const updateRfq = async (rfqId: string, payload: { status?: RfqStatus; adminResponse?: string }) => {
    try {
      if (payload.adminResponse !== undefined) setSavingRfqRespId(rfqId);
      await apiRequest(`/api/admin/rfqs/${rfqId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      await loadAdmin();
      notify(payload.adminResponse !== undefined ? 'Admin response saved & customer notified.' : 'RFQ status updated.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'err');
    } finally {
      setSavingRfqRespId(null);
    }
  };

  const issueQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteTarget) return;
    try {
      await apiRequest('/api/admin/quotations', {
        method: 'POST',
        body: JSON.stringify({ rfqId: quoteTarget.id, ...quoteForm }),
      });
      setQuoteTarget(null);
      setQuoteForm({ amountInr: '', leadTimeNote: '', validityDate: '15 days from issue', remarks: '' });
      await loadAdmin();
      notify('Quotation PDF issued & customer notified.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not issue quotation.', 'err');
    }
  };

  const createOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/orders', {
        method: 'POST',
        body: JSON.stringify(orderForm),
      });
      setOrderForm({
        customerEmail: '',
        componentName: '',
        quantity: '',
        expectedDispatch: '',
        remarks: '',
        rfqId: '',
        quotationId: '',
      });
      await loadAdmin();
      notify('Manufacturing order created.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not create order.', 'err');
    }
  };

  const updateOrderStage = async (orderId: string, stage: OrderStage) => {
    try {
      await apiRequest(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify({ stage }),
      });
      await loadAdmin();
      notify('Order production stage updated.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Order update failed.', 'err');
    }
  };

  const moderateReview = async (
    id: string,
    patch: { status?: ReviewStatus; featured?: boolean; adminResponse?: string }
  ) => {
    try {
      if (patch.adminResponse !== undefined) setSavingReviewReplyId(id);
      await apiRequest(`/api/admin/reviews/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      await Promise.all([loadAdmin(), refreshCatalog()]);
      notify(
        patch.adminResponse !== undefined
          ? 'Review response saved.'
          : patch.status === 'approved'
            ? 'Review approved & published.'
            : 'Review updated.'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Review update failed.', 'err');
    } finally {
      setSavingReviewReplyId(null);
    }
  };

  const deleteReview = async (id: string) => {
    try {
      await apiRequest(`/api/admin/reviews/${id}`, { method: 'DELETE' });
      await Promise.all([loadAdmin(), refreshCatalog()]);
      notify('Review removed.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'err');
    }
  };

  const markInquiryRead = async (id: string, read: boolean) => {
    try {
      await apiRequest(`/api/admin/inquiries/${id}/read`, {
        method: 'PATCH',
        body: JSON.stringify({ read }),
      });
      await loadAdmin();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'err');
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      await apiRequest('/api/admin/notifications/read-all', { method: 'POST' });
      await loadAdmin();
      notify('All notifications marked read.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed.', 'err');
    }
  };

  const addProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/products', { method: 'POST', body: JSON.stringify(newProd) });
      setNewProd({
        name: '',
        category: 'Turned Assemblies',
        materialSummary: '',
        process: 'CNC Turning',
        description: '',
        modelKey: 'hub_sleeve',
        imageKey: 'parts_studio',
      });
      await Promise.all([loadAdmin(), refreshCatalog()]);
      notify('Product added.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Add failed.', 'err');
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      await apiRequest(`/api/admin/products/${id}`, { method: 'DELETE' });
      await Promise.all([loadAdmin(), refreshCatalog()]);
      notify('Product removed.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'err');
    }
  };

  const addMachine = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/machines', { method: 'POST', body: JSON.stringify(newMac) });
      setNewMac({
        name: '',
        category: 'CNC Turning',
        axisType: '',
        capabilitySummary: '',
        materialsSupported: 'MS, SS, Cast Iron',
        imageKey: 'turning',
      });
      await Promise.all([loadAdmin(), refreshCatalog()]);
      notify('Machine capability added.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Add failed.', 'err');
    }
  };

  const deleteMachine = async (id: string) => {
    try {
      await apiRequest(`/api/admin/machines/${id}`, { method: 'DELETE' });
      await Promise.all([loadAdmin(), refreshCatalog()]);
      notify('Machine removed.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'err');
    }
  };

  const saveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contentDraft) return;
    try {
      await apiRequest('/api/admin/content', { method: 'PATCH', body: JSON.stringify(contentDraft) });
      await Promise.all([loadAdmin(), refreshCatalog()]);
      notify('Site content saved.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'err');
    }
  };

  const updateBanner = (patch: Partial<CertificationBannerConfig>) => {
    if (!contentDraft) return;
    setContentDraft({
      ...contentDraft,
      certificationBanner: {
        ...(contentDraft.certificationBanner || defaultBanner),
        ...patch,
      },
    });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#060b16] flex items-center justify-center text-slate-400 text-sm">
        Checking administrator session...
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <CinematicAuthView
        variant="admin"
        onNavigate={onNavigate}
        onSuccess={() => loadAdmin()}
      />
    );
  }

  const navItems: Array<{ id: AdminSection; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'rfqs', label: 'Quotation Requests', icon: ClipboardList, badge: stats.pendingRfqs || undefined },
    { id: 'quotations', label: 'Quotations', icon: FileText },
    { id: 'orders', label: 'Orders', icon: Package },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'reviews', label: 'Reviews & Ratings', icon: Star, badge: stats.pendingReviews || undefined },
    { id: 'drawings', label: 'Technical Drawings', icon: FileCode },
    { id: 'enquiries', label: 'Enquiries', icon: Mail, badge: stats.unreadEnquiries || undefined },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: stats.unreadNotifications || undefined },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNavClick = (id: AdminSection) => {
    setSection(id);
    setMobileMenuOpen(false);
  };

  const adminNotifications = data?.adminNotifications || data?.emailNotifications || [];

  return (
    <div className="min-h-screen bg-[#060b16] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-[#070d1b] border-r border-slate-800/90 sticky top-0 h-screen shrink-0">
        <div className="px-5 py-5 border-b border-slate-800/90 flex items-center gap-3">
          <img src="/dew-logo.svg" alt="Desai Engineering Works" className="h-8 w-auto" />
          <div className="min-w-0">
            <p className="font-display text-sm font-bold text-white truncate">DEW Admin</p>
            <p className="font-tech text-[10px] uppercase tracking-[0.14em] text-blue-400">
              Operations Console
            </p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-600/20 text-white border-l-2 border-blue-500'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50 border-l-2 border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-blue-400' : 'text-slate-500'}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge ? (
                  <span className="px-1.5 py-0.5 text-[10px] font-tech rounded-full bg-blue-600 text-white">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800/90 space-y-2">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="w-full text-left px-3 py-2 text-xs text-slate-400 hover:text-white hover:bg-slate-800/40 rounded-sm cursor-pointer"
          >
            ← View Public Website
          </button>
          <button
            type="button"
            onClick={() => {
              logout();
              onNavigate('home');
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium text-red-300 hover:bg-red-950/40 border border-transparent hover:border-red-900/60 rounded-sm cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-[#070d1b] border-r border-slate-800 flex flex-col h-full z-10">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img src="/dew-logo.svg" alt="DEW" className="h-7 w-auto" />
                <span className="font-display text-sm font-bold text-white">Admin Console</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-medium rounded-sm cursor-pointer ${
                      active ? 'bg-blue-600/20 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </span>
                    {item.badge ? (
                      <span className="px-1.5 py-0.5 text-[10px] font-tech rounded-full bg-blue-600 text-white">
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  logout();
                  onNavigate('home');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-red-300 hover:bg-red-950/40 rounded-sm cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-[#070d1b]/95 backdrop-blur-md border-b border-slate-800/90 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 border border-slate-700 text-slate-200 cursor-pointer"
              aria-label="Open admin menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-bold text-white truncate">
                {navItems.find((n) => n.id === section)?.label || 'Admin Dashboard'}
              </h1>
              <p className="hidden sm:block text-[11px] text-slate-400 truncate">
                Desai Engineering Works · Signed in as {user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadAdmin}
              className="p-2 border border-slate-700 hover:border-blue-500 text-slate-300 hover:text-white rounded-sm cursor-pointer"
              title="Refresh live data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('notifications')}
              className="relative p-2 border border-slate-700 hover:border-blue-500 text-slate-300 hover:text-white rounded-sm cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {stats.unreadNotifications > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-blue-600 text-white text-[10px] font-tech flex items-center justify-center">
                  {stats.unreadNotifications}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto space-y-6">
          {toast && (
            <div
              className={`border px-4 py-3 text-sm flex items-center justify-between gap-3 ${
                toast.tone === 'err'
                  ? 'border-red-700/70 bg-red-950/60 text-red-200'
                  : 'border-emerald-700/60 bg-emerald-950/50 text-emerald-200'
              }`}
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {toast.msg}
              </span>
              <button onClick={() => setToast(null)} className="text-xs opacity-75 hover:opacity-100 cursor-pointer">
                Dismiss
              </button>
            </div>
          )}

          {/* ---------- DASHBOARD OVERVIEW ---------- */}
          {section === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Registered Customers', val: stats.totalCustomers, accent: 'text-white' },
                  { label: 'Total Quotation Requests', val: stats.totalRfqs, accent: 'text-blue-400' },
                  { label: 'Pending Requests', val: stats.pendingRfqs, accent: 'text-amber-300' },
                  { label: 'Approved Quotations', val: stats.approvedQuotes, accent: 'text-emerald-300' },
                  { label: 'Completed Orders', val: stats.completedOrders, accent: 'text-emerald-200' },
                  { label: 'Customer Reviews', val: stats.totalReviews, accent: 'text-cyan-300' },
                  {
                    label: 'Average Rating',
                    val: stats.avgRating > 0 ? `${stats.avgRating.toFixed(1)} / 5` : 'No reviews',
                    accent: 'text-amber-300',
                  },
                  { label: 'Unread Enquiries', val: stats.unreadEnquiries, accent: 'text-sky-300' },
                ].map((kpi) => (
                  <div key={kpi.label} className="surface-navy border border-slate-800 p-4 sm:p-5">
                    <p className="font-tech text-[10px] uppercase tracking-[0.14em] text-slate-400">
                      {kpi.label}
                    </p>
                    <p className={`font-display text-2xl sm:text-3xl font-bold mt-2 ${kpi.accent}`}>
                      {kpi.val}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 surface-navy border border-slate-800 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="font-display text-base font-bold text-white">
                        Monthly Quotation &amp; Order Activity
                      </h2>
                      <p className="text-xs text-slate-400">Live counts from the past 6 months</p>
                    </div>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data?.monthlyAnalytics || []}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                        <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={11} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#070d1b',
                            border: '1px solid #334155',
                            color: '#f1f5f9',
                            fontSize: 12,
                          }}
                        />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="rfqs" name="RFQs" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                        <Bar dataKey="quotations" name="Quotations" fill="#06b6d4" radius={[2, 2, 0, 0]} />
                        <Bar dataKey="orders" name="Orders" fill="#10b981" radius={[2, 2, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="surface-navy border border-slate-800 p-5 flex flex-col">
                  <h2 className="font-display text-base font-bold text-white mb-1">
                    Recent Customer Activity
                  </h2>
                  <p className="text-xs text-slate-400 mb-4">Latest RFQs, quotes, orders &amp; reviews</p>
                  <div className="flex-1 space-y-3 overflow-y-auto max-h-64 pr-1">
                    {!data?.recentActivity || data.recentActivity.length === 0 ? (
                      <p className="text-xs text-slate-500 py-8 text-center">
                        No activity recorded yet. Customer actions appear here live.
                      </p>
                    ) : (
                      data.recentActivity.map((act) => (
                        <div key={act.id} className="border-l-2 border-blue-500/60 pl-3 py-0.5">
                          <p className="text-xs font-medium text-white truncate">{act.title}</p>
                          <p className="text-[11px] text-slate-400 flex items-center justify-between gap-2">
                            <span className="truncate capitalize">{act.subtitle}</span>
                            <span className="shrink-0 font-tech text-[10px]">
                              {new Date(act.timestamp).toLocaleDateString()}
                            </span>
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ---------- QUOTATION REQUESTS ---------- */}
          {section === 'rfqs' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={rfqSearch}
                    onChange={(e) => {
                      setRfqSearch(e.target.value);
                      setRfqPage(1);
                    }}
                    placeholder="Search reference, part, company, material..."
                    className="w-full bg-[#0b1221] border border-slate-700 pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <select
                  value={rfqStatusFilter}
                  onChange={(e) => {
                    setRfqStatusFilter(e.target.value as 'all' | RfqStatus);
                    setRfqPage(1);
                  }}
                  className="bg-[#0b1221] border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="all">All Statuses ({data?.rfqs.length || 0})</option>
                  {RFQ_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Issue Quotation Modal / Panel */}
              {quoteTarget && (
                <form
                  onSubmit={issueQuotation}
                  className="surface-navy border border-blue-500/60 p-5 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-tech text-[10px] uppercase tracking-[0.14em] text-blue-400">
                        Generate &amp; Send Branded Quotation PDF
                      </p>
                      <h3 className="font-display text-base font-bold text-white">
                        {quoteTarget.referenceCode} — {quoteTarget.componentName}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setQuoteTarget(null)}
                      className="p-1 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Quoted Amount (INR) *</label>
                      <input
                        required
                        placeholder="e.g. ₹ 48,500 + GST"
                        value={quoteForm.amountInr}
                        onChange={(e) => setQuoteForm({ ...quoteForm, amountInr: e.target.value })}
                        className="w-full bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Lead Time *</label>
                      <input
                        required
                        placeholder="e.g. 2–3 weeks from PO"
                        value={quoteForm.leadTimeNote}
                        onChange={(e) => setQuoteForm({ ...quoteForm, leadTimeNote: e.target.value })}
                        className="w-full bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Validity Date / Period</label>
                      <input
                        value={quoteForm.validityDate}
                        onChange={(e) => setQuoteForm({ ...quoteForm, validityDate: e.target.value })}
                        className="w-full bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Remarks / Terms</label>
                    <textarea
                      rows={2}
                      placeholder="Tolerance notes, material certification, payment terms..."
                      value={quoteForm.remarks}
                      onChange={(e) => setQuoteForm({ ...quoteForm, remarks: e.target.value })}
                      className="w-full bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-5 py-2.5 cursor-pointer"
                    >
                      Issue Quotation PDF &amp; Notify Customer
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuoteTarget(null)}
                      className="text-xs text-slate-400 hover:text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {paginatedRfqs.length === 0 ? (
                <div className="surface-navy border border-slate-800 p-10 text-center text-sm text-slate-400">
                  No quotation requests match your filter.
                </div>
              ) : (
                <div className="space-y-4">
                  {paginatedRfqs.map((r) => (
                    <div key={r.id} className="surface-navy border border-slate-800 p-5 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-tech text-xs text-blue-400">{r.referenceCode}</span>
                            <span
                              className={`text-[10px] font-tech uppercase tracking-[0.12em] px-2 py-0.5 border ${RFQ_STATUS_STYLE[r.status]}`}
                            >
                              {RFQ_STATUS_LABEL[r.status]}
                            </span>
                          </div>
                          <h3 className="font-display text-base font-bold text-white">{r.componentName}</h3>
                          <p className="text-xs text-slate-400">
                            {r.contactName} · <strong className="text-slate-200">{r.company}</strong> · {r.email}
                            {r.phone ? ` · ${r.phone}` : ''}
                          </p>
                          <p className="text-xs text-slate-300">
                            Material: <span className="text-white">{r.material}</span> · Process:{' '}
                            <span className="text-white">{r.processType}</span> · Qty:{' '}
                            <span className="text-white">{r.quantity}</span>
                            {r.deliveryDate ? (
                              <>
                                {' '}
                                · Req. Delivery:{' '}
                                <span className="text-amber-300">{r.deliveryDate}</span>
                              </>
                            ) : null}
                          </p>
                          {r.notes && (
                            <p className="text-xs text-slate-400 pt-1 italic">&ldquo;{r.notes}&rdquo;</p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={r.status}
                            onChange={(e) => updateRfq(r.id, { status: e.target.value as RfqStatus })}
                            className="bg-[#060b16] border border-slate-700 px-2.5 py-1.5 text-xs text-white"
                          >
                            {RFQ_STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          {r.cadFileId && r.cadOriginalName && (
                            <button
                              type="button"
                              onClick={() =>
                                downloadProtectedCadFile(r.cadFileId!, r.cadOriginalName!).catch((err) =>
                                  notify(err instanceof Error ? err.message : 'Download failed.', 'err')
                                )
                              }
                              className="inline-flex items-center gap-1.5 border border-slate-700 hover:border-blue-500 text-xs text-slate-200 px-3 py-1.5 cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5 text-blue-400" />
                              Drawing
                            </button>
                          )}
                          {r.ownerNotificationStatus && (
                            <span
                              title={r.ownerNotificationError || 'Owner email delivery status'}
                              className={`inline-flex items-center px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider border ${
                                r.ownerNotificationStatus === 'sent'
                                  ? 'border-emerald-500/50 text-emerald-300 bg-emerald-950/40'
                                  : r.ownerNotificationStatus === 'failed'
                                    ? 'border-rose-500/50 text-rose-300 bg-rose-950/40'
                                    : r.ownerNotificationStatus === 'retry'
                                      ? 'border-blue-500/50 text-blue-300 bg-blue-950/40'
                                      : 'border-amber-500/50 text-amber-300 bg-amber-950/40'
                              }`}
                            >
                              {r.ownerNotificationStatus === 'sent'
                                ? 'Email Sent'
                                : r.ownerNotificationStatus === 'failed'
                                  ? 'Email Failed'
                                  : r.ownerNotificationStatus === 'retry'
                                    ? 'Retrying Email'
                                    : r.ownerNotificationStatus === 'pending'
                                      ? 'Email Pending'
                                      : 'SMTP Not Configured'}
                            </span>
                          )}
                          {r.ownerNotificationStatus && r.ownerNotificationStatus !== 'sent' && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  const res = await apiRequest<{
                                    rfq: RfqItem;
                                    skippedDuplicate?: boolean;
                                    notification: { status: string; detail: string };
                                  }>(`/api/admin/rfqs/${r.id}/retry-notification`, {
                                    method: 'POST',
                                  });
                                  await loadAdmin();
                                  notify(
                                    res.skippedDuplicate
                                      ? `Owner email was already sent for ${r.referenceCode}.`
                                      : res.notification.status === 'sent'
                                        ? `Owner email sent for ${r.referenceCode}.`
                                        : `Owner email ${res.notification.status}: ${res.notification.detail}`,
                                    res.notification.status === 'sent' ? 'ok' : 'err'
                                  );
                                } catch (err) {
                                  notify(
                                    err instanceof Error ? err.message : 'Retry failed.',
                                    'err'
                                  );
                                }
                              }}
                              title={r.ownerNotificationError || 'Retry sending owner email notification'}
                              className="inline-flex items-center gap-1.5 border border-amber-500/60 hover:border-amber-400 text-xs text-amber-300 px-3 py-1.5 cursor-pointer"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              Retry Owner Email
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setQuoteTarget(r);
                              setQuoteForm({
                                amountInr: '',
                                leadTimeNote: '',
                                validityDate: '15 days from issue',
                                remarks: '',
                              });
                            }}
                            className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-3 py-1.5 cursor-pointer"
                          >
                            Issue Quotation PDF
                          </button>
                        </div>
                      </div>

                      {/* Admin Response Box */}
                      <div className="pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row gap-2">
                        <input
                          value={rfqResponseDrafts[r.id] ?? r.adminResponse ?? ''}
                          onChange={(e) =>
                            setRfqResponseDrafts((prev) => ({ ...prev, [r.id]: e.target.value }))
                          }
                          placeholder="Add admin response visible to customer..."
                          className="flex-1 bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                        />
                        <button
                          type="button"
                          disabled={savingRfqRespId === r.id}
                          onClick={() =>
                            updateRfq(r.id, {
                              adminResponse: rfqResponseDrafts[r.id] ?? r.adminResponse ?? '',
                            })
                          }
                          className="border border-slate-700 hover:border-blue-500 text-xs text-blue-300 px-4 py-2 cursor-pointer disabled:opacity-50"
                        >
                          {savingRfqRespId === r.id ? 'Saving...' : 'Send Response'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {totalRfqPages > 1 && (
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>
                    Page {rfqPage} of {totalRfqPages} ({filteredRfqs.length} requests)
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={rfqPage <= 1}
                      onClick={() => setRfqPage((p) => p - 1)}
                      className="p-1.5 border border-slate-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={rfqPage >= totalRfqPages}
                      onClick={() => setRfqPage((p) => p + 1)}
                      className="p-1.5 border border-slate-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ---------- QUOTATIONS ---------- */}
          {section === 'quotations' && (
            <div className="space-y-5">
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={quoteSearch}
                  onChange={(e) => setQuoteSearch(e.target.value)}
                  placeholder="Search quotation number, component, customer..."
                  className="w-full bg-[#0b1221] border border-slate-700 pl-9 pr-3 py-2 text-xs text-white"
                />
              </div>

              {filteredQuotes.length === 0 ? (
                <div className="surface-navy border border-slate-800 p-10 text-center text-sm text-slate-400">
                  No quotations issued yet. Open Quotation Requests to generate a branded PDF quotation.
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#0b1221] text-slate-400 uppercase tracking-[0.12em] font-tech border-b border-slate-800">
                      <tr>
                        <th className="px-4 py-3">Quote No.</th>
                        <th className="px-4 py-3">Component</th>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Customer Note</th>
                        <th className="px-4 py-3 text-right">PDF</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-slate-200">
                      {filteredQuotes.map((q) => (
                        <tr key={q.id} className="hover:bg-[#0b1221]/60">
                          <td className="px-4 py-3 font-tech text-blue-300">{q.quoteNumber}</td>
                          <td className="px-4 py-3 font-semibold text-white">{q.componentName}</td>
                          <td className="px-4 py-3 text-slate-300">{q.customerEmail}</td>
                          <td className="px-4 py-3 text-white">{q.amountInr}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`text-[10px] font-tech uppercase px-2 py-0.5 border ${QUOTE_STATUS_STYLE[q.status]}`}
                            >
                              {QUOTE_STATUS_LABEL[q.status]}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-slate-400 max-w-xs truncate">
                            {q.customerNote || '—'}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                downloadProtectedQuotation(q.id, q.quoteNumber).catch((err) =>
                                  notify(err instanceof Error ? err.message : 'PDF failed.', 'err')
                                )
                              }
                              className="inline-flex items-center gap-1 border border-slate-700 hover:border-blue-500 px-2.5 py-1.5 text-slate-200 cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5 text-blue-400" />
                              PDF
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ---------- ORDERS ---------- */}
          {section === 'orders' && (
            <div className="space-y-6">
              <form onSubmit={createOrder} className="surface-navy border border-slate-800 p-5 space-y-4">
                <h3 className="font-display text-sm font-bold text-white flex items-center gap-2">
                  <Plus className="w-4 h-4 text-blue-400" />
                  Create Manufacturing Order
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <input
                    required
                    type="email"
                    placeholder="Customer email *"
                    value={orderForm.customerEmail}
                    onChange={(e) => setOrderForm({ ...orderForm, customerEmail: e.target.value })}
                    className="bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                  />
                  <input
                    required
                    placeholder="Component name *"
                    value={orderForm.componentName}
                    onChange={(e) => setOrderForm({ ...orderForm, componentName: e.target.value })}
                    className="bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                  />
                  <input
                    placeholder="Quantity (e.g. 500 pcs)"
                    value={orderForm.quantity}
                    onChange={(e) => setOrderForm({ ...orderForm, quantity: e.target.value })}
                    className="bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                  />
                  <input
                    placeholder="Expected dispatch"
                    value={orderForm.expectedDispatch}
                    onChange={(e) => setOrderForm({ ...orderForm, expectedDispatch: e.target.value })}
                    className="bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-2 cursor-pointer"
                >
                  Log Production Order
                </button>
              </form>

              {!data?.orders || data.orders.length === 0 ? (
                <div className="surface-navy border border-slate-800 p-10 text-center text-sm text-slate-400">
                  No production orders logged yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {data.orders.map((o) => (
                    <div
                      key={o.id}
                      className="surface-navy border border-slate-800 p-4 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div>
                        <p className="font-tech text-xs text-blue-400">{o.orderNumber}</p>
                        <p className="font-display text-sm font-bold text-white mt-0.5">
                          {o.componentName} · <span className="text-slate-300 font-normal">{o.quantity}</span>
                        </p>
                        <p className="text-xs text-slate-400">
                          {o.customerEmail} · Expected Dispatch: {o.expectedDispatch}
                        </p>
                      </div>
                      <select
                        value={o.stage}
                        onChange={(e) => updateOrderStage(o.id, e.target.value as OrderStage)}
                        className="bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                      >
                        {ORDER_STAGE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ---------- CUSTOMERS ---------- */}
          {section === 'customers' && (
            <div className="space-y-4">
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Search customer name, company, email..."
                  className="w-full bg-[#0b1221] border border-slate-700 pl-9 pr-3 py-2 text-xs text-white"
                />
              </div>
              {filteredCustomers.length === 0 ? (
                <div className="surface-navy border border-slate-800 p-10 text-center text-sm text-slate-400">
                  No registered customers found.
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#0b1221] text-slate-400 uppercase tracking-[0.12em] font-tech border-b border-slate-800">
                      <tr>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Company</th>
                        <th className="px-4 py-3">Email</th>
                        <th className="px-4 py-3">Phone</th>
                        <th className="px-4 py-3 text-right">RFQs</th>
                        <th className="px-4 py-3 text-right">Orders</th>
                        <th className="px-4 py-3">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-slate-200">
                      {filteredCustomers.map((c) => (
                        <tr key={c.id} className="hover:bg-[#0b1221]/60">
                          <td className="px-4 py-3 font-semibold text-white">{c.name}</td>
                          <td className="px-4 py-3 text-slate-300">{c.company || '—'}</td>
                          <td className="px-4 py-3 font-tech text-blue-300">{c.email}</td>
                          <td className="px-4 py-3 text-slate-300">{c.phone || '—'}</td>
                          <td className="px-4 py-3 text-right font-tech">{c.rfqCount}</td>
                          <td className="px-4 py-3 text-right font-tech">{c.orderCount}</td>
                          <td className="px-4 py-3 text-slate-400">
                            {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ---------- REVIEWS & RATINGS ---------- */}
          {section === 'reviews' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="surface-navy border border-slate-800 p-4">
                  <p className="font-tech text-[10px] uppercase tracking-[0.14em] text-slate-400">
                    Average Approved Rating
                  </p>
                  <p className="font-display text-3xl font-bold text-amber-300 mt-1">
                    {stats.avgRating > 0 ? `${stats.avgRating.toFixed(1)} / 5` : '—'}
                  </p>
                </div>
                <div className="surface-navy border border-slate-800 p-4">
                  <p className="font-tech text-[10px] uppercase tracking-[0.14em] text-slate-400">
                    Pending Moderation
                  </p>
                  <p className="font-display text-3xl font-bold text-blue-400 mt-1">
                    {stats.pendingReviews}
                  </p>
                </div>
                <div className="surface-navy border border-slate-800 p-4">
                  <p className="font-tech text-[10px] uppercase tracking-[0.14em] text-slate-400">
                    Published Publicly
                  </p>
                  <p className="font-display text-3xl font-bold text-emerald-300 mt-1">
                    {data?.reviewAnalytics.totalApproved || 0}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 items-center justify-between">
                <div className="flex flex-wrap gap-2">
                  {(['all', 'pending', 'approved', 'rejected', 'featured'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setReviewStatusFilter(st)}
                      className={`px-3 py-1.5 text-xs uppercase font-tech border cursor-pointer ${
                        reviewStatusFilter === st
                          ? 'border-blue-500 bg-blue-950/40 text-white'
                          : 'border-slate-700 text-slate-400 hover:text-white'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <select
                  value={reviewRatingFilter}
                  onChange={(e) =>
                    setReviewRatingFilter(
                      e.target.value === 'all' ? 'all' : (Number(e.target.value) as 1 | 2 | 3 | 4 | 5)
                    )
                  }
                  className="bg-[#0b1221] border border-slate-700 px-3 py-1.5 text-xs text-white"
                >
                  <option value="all">All Star Ratings</option>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Stars Only
                    </option>
                  ))}
                </select>
              </div>

              {filteredReviews.length === 0 ? (
                <div className="surface-navy border border-slate-800 p-10 text-center text-sm text-slate-400">
                  No reviews match the selected filters. Only verified, approved reviews appear publicly.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredReviews.map((r) => (
                    <div key={r.id} className="surface-navy border border-slate-800 p-5 space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1.5 max-w-2xl">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="flex items-center gap-0.5 text-amber-400">
                              {[1, 2, 3, 4, 5].map((i) => (
                                <Star
                                  key={i}
                                  className={`w-3.5 h-3.5 ${i <= r.rating ? 'fill-amber-400' : 'text-slate-700'}`}
                                />
                              ))}
                            </span>
                            <span className="font-tech text-[10px] uppercase px-2 py-0.5 border border-slate-700 text-slate-200">
                              {r.status}
                            </span>
                            {r.featured && (
                              <span className="font-tech text-[10px] uppercase px-2 py-0.5 border border-amber-500/60 bg-amber-950/40 text-amber-300">
                                Featured
                              </span>
                            )}
                          </div>
                          <p className="font-display text-sm font-bold text-white">
                            {r.customerName} — <span className="text-blue-300">{r.companyName}</span>
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {r.serviceReceived} · {r.email} · {new Date(r.createdAt).toLocaleDateString()}
                          </p>
                          <p className="text-sm text-slate-200 pt-1">{r.message}</p>
                          {(r.qualityRating || r.accuracyRating || r.deliveryRating || r.serviceRating) && (
                            <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-slate-400 font-tech">
                              {r.qualityRating ? <span>Quality: {r.qualityRating}/5</span> : null}
                              {r.accuracyRating ? <span>Accuracy: {r.accuracyRating}/5</span> : null}
                              {r.deliveryRating ? <span>Delivery: {r.deliveryRating}/5</span> : null}
                              {r.serviceRating ? <span>Service: {r.serviceRating}/5</span> : null}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {r.status !== 'approved' && (
                            <button
                              type="button"
                              onClick={() => moderateReview(r.id, { status: 'approved' })}
                              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-3 py-1.5 cursor-pointer"
                            >
                              Approve
                            </button>
                          )}
                          {r.status !== 'rejected' && (
                            <button
                              type="button"
                              onClick={() => moderateReview(r.id, { status: 'rejected' })}
                              className="border border-red-700/70 hover:bg-red-950/50 text-red-300 text-xs px-3 py-1.5 cursor-pointer"
                            >
                              Reject
                            </button>
                          )}
                          {r.status === 'approved' && (
                            <button
                              type="button"
                              onClick={() => moderateReview(r.id, { featured: !r.featured })}
                              className="inline-flex items-center gap-1 border border-slate-700 hover:border-amber-400/60 text-xs text-slate-200 px-3 py-1.5 cursor-pointer"
                            >
                              <Award className="w-3.5 h-3.5 text-amber-300" />
                              {r.featured ? 'Unfeature' : 'Feature'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteReview(r.id)}
                            className="p-1.5 border border-slate-800 hover:border-red-700 text-slate-400 hover:text-red-300 cursor-pointer"
                            aria-label="Delete review"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row gap-2">
                        <input
                          value={reviewReplyDrafts[r.id] ?? r.adminResponse ?? ''}
                          onChange={(e) =>
                            setReviewReplyDrafts((prev) => ({ ...prev, [r.id]: e.target.value }))
                          }
                          placeholder="Write an official company response to this review..."
                          className="flex-1 bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                        />
                        <button
                          type="button"
                          disabled={savingReviewReplyId === r.id}
                          onClick={() =>
                            moderateReview(r.id, {
                              adminResponse: reviewReplyDrafts[r.id] ?? r.adminResponse ?? '',
                            })
                          }
                          className="inline-flex items-center justify-center gap-1.5 border border-slate-700 hover:border-blue-500 text-xs text-blue-300 px-4 py-2 cursor-pointer disabled:opacity-50"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          {savingReviewReplyId === r.id ? 'Saving...' : 'Save Reply'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ---------- TECHNICAL DRAWINGS ---------- */}
          {section === 'drawings' && (
            <div className="space-y-4">
              {!data?.cadFiles || data.cadFiles.length === 0 ? (
                <div className="surface-navy border border-slate-800 p-10 text-center text-sm text-slate-400">
                  No technical CAD drawings uploaded yet.
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#0b1221] text-slate-400 uppercase tracking-[0.12em] font-tech border-b border-slate-800">
                      <tr>
                        <th className="px-4 py-3">File Name</th>
                        <th className="px-4 py-3">RFQ Reference</th>
                        <th className="px-4 py-3">Uploaded By</th>
                        <th className="px-4 py-3 text-right">Size</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-slate-200">
                      {data.cadFiles.map((f) => (
                        <tr key={f.id} className="hover:bg-[#0b1221]/60">
                          <td className="px-4 py-3 font-tech text-white">{f.originalName}</td>
                          <td className="px-4 py-3 font-tech text-blue-300">
                            {f.rfqReference || 'Unlinked'}
                          </td>
                          <td className="px-4 py-3 text-slate-300">{f.uploadedByEmail}</td>
                          <td className="px-4 py-3 text-right font-tech text-slate-300">
                            {(f.sizeBytes / 1024).toFixed(1)} KB
                          </td>
                          <td className="px-4 py-3 text-slate-400">
                            {new Date(f.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                downloadProtectedCadFile(f.id, f.originalName).catch((err) =>
                                  notify(err instanceof Error ? err.message : 'Download failed.', 'err')
                                )
                              }
                              className="inline-flex items-center gap-1.5 border border-slate-700 hover:border-blue-500 text-slate-200 px-3 py-1.5 cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5 text-blue-400" />
                              Download
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ---------- ENQUIRIES ---------- */}
          {section === 'enquiries' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="font-display text-base font-bold text-white">
                  Contact &amp; Support Enquiries ({data?.contactInquiries.length || 0})
                </h3>
                {!data?.contactInquiries.length ? (
                  <p className="text-sm text-slate-400 py-6">No enquiries submitted yet.</p>
                ) : (
                  <div className="space-y-3">
                    {data.contactInquiries.map((c) => (
                      <div
                        key={c.id}
                        className={`surface-navy border p-4 space-y-1.5 ${
                          c.read ? 'border-slate-800' : 'border-blue-500/60'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-white">{c.subject}</p>
                            <p className="text-xs text-slate-400">
                              {c.name} {c.company ? `(${c.company})` : ''} · {c.email}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => markInquiryRead(c.id, !c.read)}
                            className="text-[11px] font-tech border border-slate-700 px-2.5 py-1 text-slate-300 hover:text-white cursor-pointer"
                          >
                            {c.read ? 'Mark Unread' : 'Mark Read'}
                          </button>
                        </div>
                        <p className="text-xs text-slate-200 pt-1">{c.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <h3 className="font-display text-base font-bold text-white">
                  Career Applications ({data?.applications.length || 0})
                </h3>
                {!data?.applications.length ? (
                  <p className="text-sm text-slate-400 py-6">No career applications yet.</p>
                ) : (
                  <div className="space-y-3">
                    {data.applications.map((a) => (
                      <div key={a.id} className="surface-navy border border-slate-800 p-4 space-y-1">
                        <p className="text-sm font-semibold text-blue-300">
                          {a.roleTitle} — {a.applicantName}
                        </p>
                        <p className="text-xs text-slate-400">
                          {a.email} · {a.phone} · {a.experience}
                        </p>
                        {a.message && <p className="text-xs text-slate-300 pt-1">{a.message}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ---------- NOTIFICATIONS ---------- */}
          {section === 'notifications' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-white">
                  Admin Alerts &amp; Email Dispatch Log ({adminNotifications.length})
                </h3>
                {stats.unreadNotifications > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="border border-blue-500/60 bg-blue-950/30 hover:bg-blue-950/60 text-blue-200 text-xs px-3 py-1.5 cursor-pointer"
                  >
                    Mark All Read
                  </button>
                )}
              </div>
              {adminNotifications.length === 0 ? (
                <div className="surface-navy border border-slate-800 p-10 text-center text-sm text-slate-400">
                  No notifications recorded yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {adminNotifications.map((n) => (
                    <div
                      key={n.id}
                      className={`surface-navy border p-4 flex flex-wrap items-start justify-between gap-2 ${
                        n.read ? 'border-slate-800' : 'border-blue-500/60'
                      }`}
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-white flex items-center gap-2">
                          {!n.read && <span className="w-2 h-2 rounded-full bg-blue-400 shrink-0" />}
                          {n.subject}
                        </p>
                        <p className="text-xs text-slate-400">
                          To: {n.recipient} ·{' '}
                          <span className="font-tech text-blue-300">{n.status}</span>
                        </p>
                      </div>
                      <span className="text-[11px] font-tech text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(n.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ---------- ANALYTICS ---------- */}
          {section === 'analytics' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="surface-navy border border-slate-800 p-5">
                <h3 className="font-display text-base font-bold text-white mb-1">
                  RFQ Status Breakdown
                </h3>
                <p className="text-xs text-slate-400 mb-4">Distribution across all live quotation requests</p>
                {rfqStatusChartData.length === 0 ? (
                  <p className="text-xs text-slate-500 py-16 text-center">No RFQ data yet.</p>
                ) : (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={rfqStatusChartData}
                          dataKey="value"
                          nameKey="name"
                          outerRadius={90}
                          label
                        >
                          {rfqStatusChartData.map((_, idx) => (
                            <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#070d1b',
                            border: '1px solid #334155',
                            color: '#f1f5f9',
                            fontSize: 12,
                          }}
                        />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="surface-navy border border-slate-800 p-5">
                <h3 className="font-display text-base font-bold text-white mb-1">
                  Approved Review Rating Distribution
                </h3>
                <p className="text-xs text-slate-400 mb-4">Only verified customer reviews are counted</p>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ratingChartData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis type="number" allowDecimals={false} stroke="#94a3b8" fontSize={11} />
                      <YAxis type="category" dataKey="label" stroke="#94a3b8" fontSize={11} width={60} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#070d1b',
                          border: '1px solid #334155',
                          color: '#f1f5f9',
                          fontSize: 12,
                        }}
                      />
                      <Bar dataKey="count" name="Reviews" fill="#f59e0b" radius={[0, 2, 2, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-2 surface-navy border border-slate-800 p-5">
                <h3 className="font-display text-base font-bold text-white mb-4">
                  6-Month Pipeline Volume
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data?.monthlyAnalytics || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                      <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={11} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#070d1b',
                          border: '1px solid #334155',
                          color: '#f1f5f9',
                          fontSize: 12,
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="rfqs" name="RFQs" fill="#3b82f6" />
                      <Bar dataKey="quotations" name="Quotations" fill="#06b6d4" />
                      <Bar dataKey="orders" name="Orders" fill="#10b981" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* ---------- SETTINGS (Site Content, Certification Draft, Products, Machines, System) ---------- */}
          {section === 'settings' && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
                {(
                  [
                    ['content', 'Site Content & Banner'],
                    ['products', `Products (${data?.products.length || 0})`],
                    ['machines', `Machines (${data?.machines.length || 0})`],
                    ['system', 'System Status'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSettingsTab(id)}
                    className={`px-3.5 py-2 text-xs font-medium cursor-pointer border ${
                      settingsTab === id
                        ? 'border-blue-500 bg-blue-950/40 text-white'
                        : 'border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {settingsTab === 'content' && contentDraft && (
                <form onSubmit={saveContent} className="surface-navy border border-slate-800 p-6 space-y-5 max-w-3xl">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">Hero Headline</label>
                    <input
                      value={contentDraft.heroHeadline}
                      onChange={(e) => setContentDraft({ ...contentDraft, heroHeadline: e.target.value })}
                      className="w-full bg-[#060b16] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">Hero Subheadline</label>
                    <textarea
                      rows={3}
                      value={contentDraft.heroSubheadline}
                      onChange={(e) => setContentDraft({ ...contentDraft, heroSubheadline: e.target.value })}
                      className="w-full bg-[#060b16] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">About Summary</label>
                    <textarea
                      rows={3}
                      value={contentDraft.aboutSummary}
                      onChange={(e) => setContentDraft({ ...contentDraft, aboutSummary: e.target.value })}
                      className="w-full bg-[#060b16] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">Quality Statement</label>
                    <textarea
                      rows={3}
                      value={contentDraft.qualityStatement}
                      onChange={(e) => setContentDraft({ ...contentDraft, qualityStatement: e.target.value })}
                      className="w-full bg-[#060b16] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>

                  {/* Certification Banner Draft Controls */}
                  <div className="border-t border-slate-800 pt-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-display text-base font-bold text-white">
                          Top Certification Banner
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Remains hidden publicly until certificate authorization and a valid certificate number are confirmed.
                        </p>
                      </div>
                      <span
                        className={`text-[10px] font-tech uppercase tracking-[0.14em] px-2.5 py-1 border ${
                          contentDraft.certificationBanner?.published &&
                          contentDraft.certificationBanner?.authorizedByBody &&
                          contentDraft.certificationBanner?.certificateNumber
                            ? 'border-emerald-500/50 bg-emerald-950/50 text-emerald-300'
                            : 'border-amber-500/50 bg-amber-950/50 text-amber-300'
                        }`}
                      >
                        {contentDraft.certificationBanner?.published &&
                        contentDraft.certificationBanner?.authorizedByBody &&
                        contentDraft.certificationBanner?.certificateNumber
                          ? 'Published'
                          : 'Unpublished Draft'}
                      </span>
                    </div>

                    <div className="border border-slate-700/80 overflow-hidden">
                      <CertificationBanner
                        config={contentDraft.certificationBanner || defaultBanner}
                        previewMode
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        value={(contentDraft.certificationBanner || defaultBanner).bodyName}
                        onChange={(e) => updateBanner({ bodyName: e.target.value })}
                        placeholder="Certification Body"
                        className="bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                      />
                      <input
                        value={(contentDraft.certificationBanner || defaultBanner).label}
                        onChange={(e) => updateBanner({ label: e.target.value })}
                        placeholder="Badge Label"
                        className="bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                      />
                      <input
                        value={(contentDraft.certificationBanner || defaultBanner).standard}
                        onChange={(e) => updateBanner({ standard: e.target.value })}
                        placeholder="ISO Standard"
                        className="bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        value={(contentDraft.certificationBanner || defaultBanner).certificateNumber}
                        onChange={(e) => updateBanner({ certificateNumber: e.target.value })}
                        placeholder="Certificate Number *"
                        className="bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                      />
                      <input
                        value={(contentDraft.certificationBanner || defaultBanner).validUntil}
                        onChange={(e) => updateBanner({ validUntil: e.target.value })}
                        placeholder="Valid Until"
                        className="bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                      />
                      <input
                        value={(contentDraft.certificationBanner || defaultBanner).verifyUrl}
                        onChange={(e) => updateBanner({ verifyUrl: e.target.value })}
                        placeholder="Verification URL"
                        className="bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div className="space-y-2 text-xs text-slate-300">
                      <label className="flex items-start gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean((contentDraft.certificationBanner || defaultBanner).authorizedByBody)}
                          onChange={(e) =>
                            updateBanner({
                              authorizedByBody: e.target.checked,
                              published: e.target.checked
                                ? Boolean((contentDraft.certificationBanner || defaultBanner).published)
                                : false,
                            })
                          }
                          className="mt-0.5 accent-blue-600"
                        />
                        <span>
                          I confirm Desai Engineering Works holds a valid certificate and authorization to display it publicly.
                        </span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean((contentDraft.certificationBanner || defaultBanner).published)}
                          disabled={
                            !(contentDraft.certificationBanner || defaultBanner).authorizedByBody ||
                            !(contentDraft.certificationBanner || defaultBanner).certificateNumber.trim()
                          }
                          onChange={(e) => updateBanner({ published: e.target.checked })}
                          className="accent-blue-600 disabled:opacity-40"
                        />
                        <span>Publish banner above main navigation</span>
                      </label>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-6 py-2.5 cursor-pointer"
                  >
                    Save Site Content
                  </button>
                </form>
              )}

              {settingsTab === 'products' && (
                <div className="space-y-6">
                  <form onSubmit={addProduct} className="surface-navy border border-slate-800 p-5 space-y-3">
                    <h4 className="font-display text-sm font-bold text-white">Add Component / Product</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        required
                        placeholder="Component Name"
                        value={newProd.name}
                        onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                        className="bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                      />
                      <input
                        placeholder="Material Summary"
                        value={newProd.materialSummary}
                        onChange={(e) => setNewProd({ ...newProd, materialSummary: e.target.value })}
                        className="bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                      />
                      <input
                        placeholder="Process"
                        value={newProd.process}
                        onChange={(e) => setNewProd({ ...newProd, process: e.target.value })}
                        className="bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white text-xs px-4 py-2 cursor-pointer">
                      Add Product
                    </button>
                  </form>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {data?.products.map((p) => (
                      <div key={p.id} className="surface-navy border border-slate-800 p-4 flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-white">{p.name}</p>
                          <p className="text-xs text-slate-400">{p.category} · {p.process}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteProduct(p.id)}
                          className="p-1.5 text-slate-400 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {settingsTab === 'machines' && (
                <div className="space-y-6">
                  <form onSubmit={addMachine} className="surface-navy border border-slate-800 p-5 space-y-3">
                    <h4 className="font-display text-sm font-bold text-white">Add Machine Capability</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        required
                        placeholder="Machine / Setup Name"
                        value={newMac.name}
                        onChange={(e) => setNewMac({ ...newMac, name: e.target.value })}
                        className="bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                      />
                      <input
                        placeholder="Axis / Type"
                        value={newMac.axisType}
                        onChange={(e) => setNewMac({ ...newMac, axisType: e.target.value })}
                        className="bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                      />
                      <input
                        placeholder="Materials Supported"
                        value={newMac.materialsSupported}
                        onChange={(e) => setNewMac({ ...newMac, materialsSupported: e.target.value })}
                        className="bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white text-xs px-4 py-2 cursor-pointer">
                      Add Machine
                    </button>
                  </form>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {data?.machines.map((m) => (
                      <div key={m.id} className="surface-navy border border-slate-800 p-4 flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-white">{m.name}</p>
                          <p className="text-xs text-slate-400">{m.axisType} · {m.materialsSupported}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteMachine(m.id)}
                          className="p-1.5 text-slate-400 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {settingsTab === 'system' && (
                <div className="surface-navy border border-slate-800 p-6 space-y-4 max-w-2xl">
                  <div className="flex items-center gap-2 text-emerald-300 text-sm font-semibold">
                    <ShieldCheck className="w-4 h-4" />
                    Production Environment Checklist
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="border border-slate-800 p-3">
                      <p className="text-slate-400">SMTP Email Dispatch</p>
                      <p className="font-tech text-white mt-1">
                        {data?.smtpConfigured ? 'Configured (Live)' : 'Unconfigured (Logged Locally)'}
                      </p>
                    </div>
                    <div className="border border-slate-800 p-3">
                      <p className="text-slate-400">Brochure Downloads</p>
                      <p className="font-tech text-white mt-1">{data?.brochureDownloads || 0}</p>
                    </div>
                    <div className="border border-slate-800 p-3">
                      <p className="text-slate-400">Preview Data Store</p>
                      <p className="font-tech text-amber-300 mt-1">./data/store.json (Local JSON)</p>
                    </div>
                    <div className="border border-slate-800 p-3">
                      <p className="text-slate-400">Private Drawing Vault</p>
                      <p className="font-tech text-white mt-1">./data/uploads (Role-Protected)</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    For production deployment, migrate persistence to MySQL/PostgreSQL, mount persistent storage for uploaded CAD drawings, and configure <span className="font-tech text-slate-200">SMTP_*</span>, <span className="font-tech text-slate-200">ADMIN_EMAIL</span>, <span className="font-tech text-slate-200">ADMIN_PASSWORD</span>, and <span className="font-tech text-slate-200">SESSION_SECRET</span>.
                  </p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
