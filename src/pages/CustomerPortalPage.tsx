import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  LayoutDashboard,
  Plus,
  ClipboardList,
  FileText,
  Package,
  FolderOpen,
  Star,
  Bell,
  User,
  LifeBuoy,
  LogOut,
  Menu,
  X,
  Download,
  Upload,
  FileCode,
  CheckCircle2,
  Pencil,
  Trash2,
  MessageSquare,
  RefreshCw,
  Clock,
  Lock,
} from 'lucide-react';
import CinematicAuthView from '../components/auth/CinematicAuthView';
import { useAuth } from '../contexts/AuthContext';
import { useCatalog } from '../contexts/DataContext';
import { apiRequest, downloadProtectedCadFile, downloadProtectedQuotation } from '../lib/api';
import type {
  CadFileSummaryItem,
  CustomerReviewItem,
  EmailNotificationItem,
  OrderItem,
  PageId,
  QuotationItem,
  RfqItem,
  RfqStatus,
} from '../lib/types';

type CustomerSection =
  | 'overview'
  | 'request'
  | 'requests'
  | 'quotations'
  | 'orders'
  | 'documents'
  | 'reviews'
  | 'notifications'
  | 'profile'
  | 'support';

const RFQ_TRACKER_STEPS = [
  { key: 'pending', label: 'Pending' },
  { key: 'under_review', label: 'Under Review' },
  { key: 'quoted', label: 'Quoted' },
  { key: 'approved', label: 'Approved' },
  { key: 'completed', label: 'Completed' },
] as const;

function mapRfqStatus(status: RfqStatus): { label: string; stepIdx: number; tone: string } {
  switch (status) {
    case 'received':
      return { label: 'New', stepIdx: 0, tone: 'border-amber-500/50 bg-amber-950/40 text-amber-300' };
    case 'under_review':
      return { label: 'Under Review', stepIdx: 1, tone: 'border-blue-500/50 bg-blue-950/40 text-blue-300' };
    case 'quoted':
      return { label: 'Quotation Sent', stepIdx: 2, tone: 'border-cyan-500/50 bg-cyan-950/40 text-cyan-300' };
    case 'approved':
      return { label: 'Accepted', stepIdx: 3, tone: 'border-emerald-500/50 bg-emerald-950/40 text-emerald-300' };
    case 'rejected':
      return { label: 'Rejected', stepIdx: 2, tone: 'border-red-500/50 bg-red-950/40 text-red-300' };
    case 'in_production':
      return { label: 'In Production', stepIdx: 4, tone: 'border-indigo-500/50 bg-indigo-950/40 text-indigo-300' };
    case 'dispatched':
    case 'closed':
      return { label: 'Completed', stepIdx: 4, tone: 'border-emerald-500/60 bg-emerald-950/60 text-emerald-200' };
    default:
      return { label: 'Pending', stepIdx: 0, tone: 'border-slate-700 bg-slate-900/50 text-slate-300' };
  }
}

const ORDER_STAGE_SEQUENCE = [
  { key: 'order_confirmed', label: 'Confirmed' },
  { key: 'material_procurement', label: 'Material' },
  { key: 'machining', label: 'Machining' },
  { key: 'quality_inspection', label: 'Inspection' },
  { key: 'ready_for_dispatch', label: 'Ready' },
  { key: 'dispatched', label: 'Dispatched' },
] as const;

const ORDER_STAGE_LABEL: Record<string, string> = {
  order_confirmed: 'Order Confirmed',
  material_procurement: 'Material Procurement',
  machining: 'Machining',
  quality_inspection: 'Quality Inspection',
  ready_for_dispatch: 'Ready for Dispatch',
  dispatched: 'Dispatched',
};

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
  issued: 'Received',
  accepted: 'Accepted',
  revised: 'Revised',
  rejected: 'Rejected',
  revision_requested: 'Changes Requested',
};

const SERVICE_OPTIONS = [
  'CNC Turning Job Work',
  '4-Axis VMC Machining',
  'Standard VMC Job Work',
  'Automotive Turned Components',
  'Traub & Bar Feeder Components',
  'Precision Machining Components Production',
];

const MATERIAL_OPTIONS = [
  'Mild Steel (MS)',
  'Stainless Steel (SS)',
  'Cast Iron',
  'Copper',
  'Galvanized Iron (GI)',
  'Custom Grade per Drawing',
];

function StarPicker({
  label,
  value,
  onChange,
  compact = false,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  compact?: boolean;
}) {
  return (
    <div className={compact ? 'space-y-1' : 'space-y-1.5'}>
      <label className="block text-[11px] text-slate-400">{label}</label>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className="p-0.5 cursor-pointer bg-transparent border-0"
            aria-label={`${label} ${n} stars`}
          >
            <Star
              className={`${compact ? 'w-4 h-4' : 'w-5 h-5'} transition-colors ${
                n <= value ? 'text-amber-400 fill-amber-400' : 'text-slate-600'
              }`}
            />
          </button>
        ))}
        <span className="ml-1.5 text-[11px] font-tech text-slate-400">{value}/5</span>
      </div>
    </div>
  );
}

export default function CustomerPortalPage({
  onNavigate,
  onCustomerLogin,
}: {
  onNavigate: (page: PageId) => void;
  onCustomerLogin?: () => void;
}) {
  const { user, loading: authLoading, logout, updateProfile } = useAuth();
  const { refreshCatalog } = useCatalog();

  const [section, setSection] = useState<CustomerSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [rfqs, setRfqs] = useState<RfqItem[]>([]);
  const [quotations, setQuotations] = useState<QuotationItem[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [notifications, setNotifications] = useState<EmailNotificationItem[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [documents, setDocuments] = useState<CadFileSummaryItem[]>([]);
  const [myReviews, setMyReviews] = useState<CustomerReviewItem[]>([]);

  const [fetching, setFetching] = useState(false);
  const [toast, setToast] = useState<{ msg: string; tone?: 'ok' | 'err' } | null>(null);

  // RFQ Form
  const [rfqForm, setRfqForm] = useState({
    componentName: '',
    processType: SERVICE_OPTIONS[0],
    material: MATERIAL_OPTIONS[0],
    quantity: '',
    deliveryDate: '',
    notes: '',
  });
  const [uploadedCad, setUploadedCad] = useState<{ id: string; originalName: string; sizeBytes: number } | null>(null);
  const [uploadingCad, setUploadingCad] = useState(false);
  const [submittingRfq, setSubmittingRfq] = useState(false);

  // Quotation response drafts
  const [quoteNotes, setQuoteNotes] = useState<Record<string, string>>({});
  const [respondingQuoteId, setRespondingQuoteId] = useState<string | null>(null);

  // Review Form
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [reviewForm, setReviewForm] = useState({
    serviceReceived: SERVICE_OPTIONS[0],
    rating: 5,
    qualityRating: 5,
    accuracyRating: 5,
    deliveryRating: 5,
    serviceRating: 5,
    message: '',
  });
  const [savingReview, setSavingReview] = useState(false);

  // Profile Form
  const [profileForm, setProfileForm] = useState({
    name: '',
    company: '',
    phone: '',
    currentPassword: '',
    newPassword: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Support Form
  const [supportForm, setSupportForm] = useState({ subject: '', message: '' });
  const [sendingSupport, setSendingSupport] = useState(false);

  const notify = (msg: string, tone: 'ok' | 'err' = 'ok') => {
    setToast({ msg, tone });
    setTimeout(() => setToast(null), 4000);
  };

  const loadOverview = useCallback(async () => {
    if (!user) return;
    setFetching(true);
    try {
      const res = await apiRequest<{
        rfqs: RfqItem[];
        quotations: QuotationItem[];
        orders: OrderItem[];
        notifications: EmailNotificationItem[];
        unreadNotifications?: number;
        documents?: CadFileSummaryItem[];
        myReviews: CustomerReviewItem[];
      }>('/api/customer/overview');
      setRfqs(res.rfqs || []);
      setQuotations(res.quotations || []);
      setOrders(res.orders || []);
      setNotifications(res.notifications || []);
      setUnreadNotifications(
        res.unreadNotifications ?? (res.notifications || []).filter((n) => !n.read).length
      );
      setDocuments(res.documents || []);
      setMyReviews(res.myReviews || []);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to load portal data.', 'err');
    } finally {
      setFetching(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadOverview();
      setProfileForm((prev) => ({
        ...prev,
        name: user.name || '',
        company: user.company || '',
        phone: user.phone || '',
      }));
    }
  }, [user, loadOverview]);

  const stats = useMemo(
    () => ({
      totalRfqs: rfqs.length,
      activeQuotes: quotations.filter((q) => q.status === 'issued' || q.status === 'revised').length,
      acceptedQuotes: quotations.filter((q) => q.status === 'accepted').length,
      activeOrders: orders.filter((o) => o.stage !== 'dispatched').length,
      completedOrders: orders.filter((o) => o.stage === 'dispatched').length,
      documentsCount: documents.length,
      reviewsCount: myReviews.length,
    }),
    [rfqs, quotations, orders, documents, myReviews]
  );

  // Handlers
  const handleCadUpload = async (file: File) => {
    setUploadingCad(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiRequest<{ file: { id: string; originalName: string; sizeBytes: number } }>(
        '/api/uploads/cad',
        { method: 'POST', body: fd }
      );
      setUploadedCad(res.file);
      notify(`Drawing uploaded: ${res.file.originalName}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Drawing upload failed.', 'err');
    } finally {
      setUploadingCad(false);
    }
  };

  const handleRfqSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmittingRfq(true);
    try {
      const res = await apiRequest<{ rfq: RfqItem }>('/api/rfqs', {
        method: 'POST',
        body: JSON.stringify({
          contactName: user.name,
          company: user.company || 'Customer',
          email: user.email,
          phone: user.phone || '',
          componentName: rfqForm.componentName,
          processType: rfqForm.processType,
          material: rfqForm.material,
          quantity: rfqForm.quantity,
          deliveryDate: rfqForm.deliveryDate,
          notes: rfqForm.notes,
          cadFileId: uploadedCad?.id || null,
        }),
      });
      setRfqForm({
        componentName: '',
        processType: SERVICE_OPTIONS[0],
        material: MATERIAL_OPTIONS[0],
        quantity: '',
        deliveryDate: '',
        notes: '',
      });
      setUploadedCad(null);
      await loadOverview();
      setSection('requests');
      notify(`Quotation request submitted! Reference ID: ${res.rfq.referenceCode}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not submit RFQ.', 'err');
    } finally {
      setSubmittingRfq(false);
    }
  };

  const respondToQuotation = async (
    quoteId: string,
    action: 'accept' | 'reject' | 'request_changes'
  ) => {
    setRespondingQuoteId(quoteId);
    try {
      await apiRequest(`/api/customer/quotations/${quoteId}/respond`, {
        method: 'PATCH',
        body: JSON.stringify({ action, note: quoteNotes[quoteId] || '' }),
      });
      await loadOverview();
      const label =
        action === 'accept'
          ? 'Quotation accepted — admin notified.'
          : action === 'reject'
            ? 'Quotation rejected — admin notified.'
            : 'Revision request sent to admin.';
      notify(label);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Action failed.', 'err');
    } finally {
      setRespondingQuoteId(null);
    }
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingReview(true);
    try {
      if (editingReviewId) {
        await apiRequest(`/api/customer/reviews/${editingReviewId}`, {
          method: 'PATCH',
          body: JSON.stringify(reviewForm),
        });
        notify('Review updated and resubmitted for admin approval.');
      } else {
        await apiRequest('/api/reviews', {
          method: 'POST',
          body: JSON.stringify({
            customerName: user.name,
            companyName: user.company || 'Customer',
            ...reviewForm,
          }),
        });
        notify('Thank you! Your review is pending admin approval.');
      }
      setEditingReviewId(null);
      setReviewForm({
        serviceReceived: SERVICE_OPTIONS[0],
        rating: 5,
        qualityRating: 5,
        accuracyRating: 5,
        deliveryRating: 5,
        serviceRating: 5,
        message: '',
      });
      await Promise.all([loadOverview(), refreshCatalog()]);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save review.', 'err');
    } finally {
      setSavingReview(false);
    }
  };

  const handleDeleteReview = async (id: string) => {
    try {
      await apiRequest(`/api/customer/reviews/${id}`, { method: 'DELETE' });
      await Promise.all([loadOverview(), refreshCatalog()]);
      notify('Review deleted.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not delete review.', 'err');
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      await apiRequest('/api/customer/notifications/read-all', { method: 'POST' });
      await loadOverview();
      notify('All notifications marked read.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed.', 'err');
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile({
        name: profileForm.name,
        company: profileForm.company,
        phone: profileForm.phone,
        ...(profileForm.newPassword
          ? { currentPassword: profileForm.currentPassword, newPassword: profileForm.newPassword }
          : {}),
      });
      setProfileForm((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
      notify('Profile updated successfully.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Profile update failed.', 'err');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingSupport(true);
    try {
      await apiRequest('/api/customer/support', {
        method: 'POST',
        body: JSON.stringify(supportForm),
      });
      setSupportForm({ subject: '', message: '' });
      notify('Support message sent to Desai Engineering Works.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to send support ticket.', 'err');
    } finally {
      setSendingSupport(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#060b16] flex items-center justify-center text-slate-400 text-sm">
        Checking customer session...
      </div>
    );
  }

  if (!user) {
    return (
      <CinematicAuthView
        variant="customer"
        onNavigate={onNavigate}
        onSuccess={() => {
          onCustomerLogin?.();
          loadOverview();
        }}
      />
    );
  }

  const navItems: Array<{
    id: CustomerSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'request', label: 'Request a Quotation', icon: Plus },
    { id: 'requests', label: 'My Requests', icon: ClipboardList, badge: stats.totalRfqs || undefined },
    { id: 'quotations', label: 'My Quotations', icon: FileText, badge: stats.activeQuotes || undefined },
    { id: 'orders', label: 'Order Tracking', icon: Package, badge: stats.activeOrders || undefined },
    { id: 'documents', label: 'My Documents', icon: FolderOpen },
    { id: 'reviews', label: 'Reviews & Ratings', icon: Star },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifications || undefined },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'support', label: 'Support', icon: LifeBuoy },
  ];

  const handleNavClick = (id: CustomerSection) => {
    setSection(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#060b16] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-[#070d1b] border-r border-slate-800/90 sticky top-0 h-screen shrink-0">
        <div className="px-5 py-5 border-b border-slate-800/90 flex items-center gap-3">
          <img src="/dew-logo.svg" alt="Desai Engineering Works" className="h-8 w-auto" />
          <div className="min-w-0">
            <p className="font-display text-sm font-bold text-white truncate">Customer Portal</p>
            <p className="font-tech text-[10px] uppercase tracking-[0.14em] text-blue-400 truncate">
              {user.company || 'Desai Engineering'}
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
          {user.role === 'admin' && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="w-full text-left px-3 py-2 text-xs text-amber-300 hover:bg-amber-950/30 rounded-sm cursor-pointer"
            >
              Switch to Admin Console →
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="w-full text-left px-3 py-2 text-xs text-slate-400 hover:text-white hover:bg-slate-800/40 rounded-sm cursor-pointer"
          >
            ← Back to Website
          </button>
          <button
            type="button"
            onClick={() => {
              logout();
              onNavigate('home');
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium text-red-300 hover:bg-red-950/40 rounded-sm cursor-pointer"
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
                <span className="font-display text-sm font-bold text-white">Customer Portal</span>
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

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-[#070d1b]/95 backdrop-blur-md border-b border-slate-800/90 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 border border-slate-700 text-slate-200 cursor-pointer"
              aria-label="Open customer menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-bold text-white truncate">
                {navItems.find((n) => n.id === section)?.label || 'Customer Portal'}
              </h1>
              <p className="hidden sm:block text-[11px] text-slate-400 truncate">
                Welcome, {user.name} · {user.company || user.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadOverview}
              className="p-2 border border-slate-700 hover:border-blue-500 text-slate-300 hover:text-white rounded-sm cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${fetching ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('notifications')}
              className="relative p-2 border border-slate-700 hover:border-blue-500 text-slate-300 hover:text-white rounded-sm cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-blue-600 text-white text-[10px] font-tech flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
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
          {section === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'My Quotation Requests', val: stats.totalRfqs, accent: 'text-blue-400' },
                  { label: 'Quotations Received', val: quotations.length, accent: 'text-cyan-300' },
                  { label: 'Active Orders', val: stats.activeOrders, accent: 'text-indigo-300' },
                  { label: 'Completed Orders', val: stats.completedOrders, accent: 'text-emerald-300' },
                ].map((kpi) => (
                  <div key={kpi.label} className="surface-navy border border-slate-800 p-5">
                    <p className="font-tech text-[10px] uppercase tracking-[0.14em] text-slate-400">
                      {kpi.label}
                    </p>
                    <p className={`font-display text-3xl font-bold mt-2 ${kpi.accent}`}>{kpi.val}</p>
                  </div>
                ))}
              </div>

              <div className="surface-navy border border-slate-800 p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    Start a New CNC / VMC Quotation Request
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Upload STEP, IGES, DXF, DWG, or PDF drawings securely and receive a branded quotation PDF.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSection('request')}
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-5 py-3 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Request a Quotation
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="surface-navy border border-slate-800 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-white">Latest Requests</h3>
                    <button
                      type="button"
                      onClick={() => setSection('requests')}
                      className="text-xs text-blue-400 hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  </div>
                  {rfqs.length === 0 ? (
                    <p className="text-xs text-slate-500 py-6">No quotation requests yet.</p>
                  ) : (
                    rfqs.slice(0, 4).map((r) => {
                      const info = mapRfqStatus(r.status);
                      return (
                        <div key={r.id} className="border-t border-slate-800 pt-3 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white truncate">{r.componentName}</p>
                            <p className="text-[11px] font-tech text-slate-400">{r.referenceCode}</p>
                          </div>
                          <span className={`text-[10px] font-tech uppercase px-2 py-0.5 border shrink-0 ${info.tone}`}>
                            {info.label}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="surface-navy border border-slate-800 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-white">Recent Notifications</h3>
                    <button
                      type="button"
                      onClick={() => setSection('notifications')}
                      className="text-xs text-blue-400 hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-500 py-6">No notifications yet.</p>
                  ) : (
                    notifications.slice(0, 4).map((n) => (
                      <div key={n.id} className="border-t border-slate-800 pt-3">
                        <p className="text-xs font-medium text-white">{n.subject}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {new Date(n.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ---------- REQUEST A QUOTATION ---------- */}
          {section === 'request' && (
            <form onSubmit={handleRfqSubmit} className="surface-navy border border-slate-800 p-6 sm:p-8 space-y-5 max-w-3xl">
              <div>
                <h2 className="font-display text-lg font-bold text-white">Request a Quotation (RFQ)</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Company and contact details are auto-filled from your account profile.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#060b16] border border-slate-800 p-4 text-xs">
                <div>
                  <span className="text-slate-500 block">Contact</span>
                  <span className="text-white font-semibold">{user.name}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Company</span>
                  <span className="text-white font-semibold">{user.company || 'Not specified'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Email</span>
                  <span className="text-blue-300 font-tech">{user.email}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Component / Part Name *</label>
                  <input
                    required
                    value={rfqForm.componentName}
                    onChange={(e) => setRfqForm({ ...rfqForm, componentName: e.target.value })}
                    placeholder="e.g. Hub Sleeve / Damper Piston"
                    className="w-full bg-[#060b16] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">CNC / VMC Process *</label>
                  <select
                    value={rfqForm.processType}
                    onChange={(e) => setRfqForm({ ...rfqForm, processType: e.target.value })}
                    className="w-full bg-[#060b16] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                  >
                    {SERVICE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Material Type *</label>
                  <select
                    value={rfqForm.material}
                    onChange={(e) => setRfqForm({ ...rfqForm, material: e.target.value })}
                    className="w-full bg-[#060b16] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                  >
                    {MATERIAL_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Quantity *</label>
                  <input
                    required
                    value={rfqForm.quantity}
                    onChange={(e) => setRfqForm({ ...rfqForm, quantity: e.target.value })}
                    placeholder="e.g. 500 pcs / month"
                    className="w-full bg-[#060b16] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Required Delivery Date</label>
                  <input
                    type="date"
                    value={rfqForm.deliveryDate}
                    onChange={(e) => setRfqForm({ ...rfqForm, deliveryDate: e.target.value })}
                    className="w-full bg-[#060b16] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              {/* Technical Drawing Upload */}
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">
                  Technical Drawing Upload (STEP, STP, IGES, DXF, DWG, PDF, PNG, JPG · max 10 MB)
                </label>
                {uploadedCad ? (
                  <div className="flex items-center justify-between border border-emerald-600/50 bg-emerald-950/30 px-4 py-3 text-xs">
                    <span className="flex items-center gap-2 text-emerald-200 font-tech">
                      <FileCode className="w-4 h-4" />
                      {uploadedCad.originalName} ({(uploadedCad.sizeBytes / 1024).toFixed(1)} KB)
                    </span>
                    <button
                      type="button"
                      onClick={() => setUploadedCad(null)}
                      className="text-slate-300 hover:text-white cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center gap-2 border border-dashed border-slate-700 hover:border-blue-500 bg-[#060b16] px-4 py-6 cursor-pointer transition-colors">
                    <Upload className="w-5 h-5 text-blue-400" />
                    <span className="text-xs text-slate-300">
                      {uploadingCad ? 'Uploading drawing securely...' : 'Click to attach engineering drawing'}
                    </span>
                    <input
                      type="file"
                      accept=".step,.stp,.iges,.igs,.dxf,.dwg,.pdf,.png,.jpg,.jpeg"
                      className="sr-only"
                      disabled={uploadingCad}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleCadUpload(file);
                      }}
                    />
                  </label>
                )}
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Additional Instructions / Tolerances</label>
                <textarea
                  rows={4}
                  value={rfqForm.notes}
                  onChange={(e) => setRfqForm({ ...rfqForm, notes: e.target.value })}
                  placeholder="Share critical tolerances, surface finish, heat treatment, or packaging requirements..."
                  className="w-full bg-[#060b16] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <button
                type="submit"
                disabled={submittingRfq || uploadingCad}
                className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold px-6 py-3 cursor-pointer"
              >
                {submittingRfq ? 'Submitting Request...' : 'Submit Quotation Request'}
              </button>
            </form>
          )}

          {/* ---------- MY REQUESTS ---------- */}
          {section === 'requests' && (
            <div className="space-y-4">
              {rfqs.length === 0 ? (
                <div className="surface-navy border border-slate-800 p-10 text-center space-y-3">
                  <p className="text-sm text-slate-400">You have not submitted any quotation requests yet.</p>
                  <button
                    type="button"
                    onClick={() => setSection('request')}
                    className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-2 cursor-pointer"
                  >
                    Create Your First Request
                  </button>
                </div>
              ) : (
                rfqs.map((r) => {
                  const info = mapRfqStatus(r.status);
                  const linkedQuote = quotations.find((q) => q.rfqId === r.id);
                  return (
                    <div key={r.id} className="surface-navy border border-slate-800 p-5 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-tech text-xs text-blue-400">{r.referenceCode}</span>
                            <span className={`text-[10px] font-tech uppercase px-2 py-0.5 border ${info.tone}`}>
                              {info.label}
                            </span>
                          </div>
                          <h3 className="font-display text-base font-bold text-white">{r.componentName}</h3>
                          <p className="text-xs text-slate-400">
                            {r.processType} · {r.material} · Qty: {r.quantity}
                            {r.deliveryDate ? ` · Req. Delivery: ${r.deliveryDate}` : ''}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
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
                          {linkedQuote && (
                            <button
                              type="button"
                              onClick={() =>
                                downloadProtectedQuotation(linkedQuote.id, linkedQuote.quoteNumber).catch((err) =>
                                  notify(err instanceof Error ? err.message : 'Download failed.', 'err')
                                )
                              }
                              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-3 py-1.5 cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Quotation PDF
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Step tracker */}
                      <div className="grid grid-cols-5 gap-1.5">
                        {RFQ_TRACKER_STEPS.map((st, idx) => (
                          <div key={st.key} className="space-y-1">
                            <div
                              className={`h-1.5 ${
                                r.status === 'rejected' && idx >= 2
                                  ? 'bg-red-600/70'
                                  : idx <= info.stepIdx
                                    ? 'bg-blue-500'
                                    : 'bg-slate-800'
                              }`}
                            />
                            <p className="text-[10px] font-tech uppercase tracking-[0.06em] text-slate-400 truncate">
                              {st.label}
                            </p>
                          </div>
                        ))}
                      </div>

                      {r.adminResponse && (
                        <div className="border-l-2 border-blue-500 bg-blue-950/25 px-4 py-3 text-xs">
                          <p className="font-tech text-[10px] uppercase tracking-[0.12em] text-blue-300 mb-1">
                            Admin Response
                          </p>
                          <p className="text-slate-200">{r.adminResponse}</p>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* ---------- MY QUOTATIONS ---------- */}
          {section === 'quotations' && (
            <div className="space-y-4">
              {quotations.length === 0 ? (
                <div className="surface-navy border border-slate-800 p-10 text-center text-sm text-slate-400">
                  No quotations received yet. Once our engineering desk reviews your RFQ, your branded quotation PDF will appear here.
                </div>
              ) : (
                quotations.map((q) => (
                  <div key={q.id} className="surface-navy border border-slate-800 p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-tech text-xs text-blue-400">{q.quoteNumber}</span>
                          <span className={`text-[10px] font-tech uppercase px-2 py-0.5 border ${QUOTE_STATUS_STYLE[q.status]}`}>
                            {QUOTE_STATUS_LABEL[q.status]}
                          </span>
                        </div>
                        <h3 className="font-display text-base font-bold text-white">{q.componentName}</h3>
                        <p className="text-xs text-slate-300">
                          Quoted Value: <strong className="text-white">{q.amountInr}</strong> · Lead Time:{' '}
                          <span className="text-slate-200">{q.leadTimeNote}</span> · Valid: {q.validityDate}
                        </p>
                        {q.remarks && <p className="text-xs text-slate-400 pt-1">{q.remarks}</p>}
                        {q.customerNote && (
                          <p className="text-xs text-amber-300 pt-1">Your note: &ldquo;{q.customerNote}&rdquo;</p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          downloadProtectedQuotation(q.id, q.quoteNumber).catch((err) =>
                            notify(err instanceof Error ? err.message : 'PDF download failed.', 'err')
                          )
                        }
                        className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-2 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download PDF
                      </button>
                    </div>

                    {/* Accept / Reject / Request Changes */}
                    {q.status !== 'accepted' && q.status !== 'rejected' && (
                      <div className="pt-3 border-t border-slate-800/80 space-y-2.5">
                        <input
                          value={quoteNotes[q.id] || ''}
                          onChange={(e) => setQuoteNotes((prev) => ({ ...prev, [q.id]: e.target.value }))}
                          placeholder="Optional note (PO reference, target price, or requested changes)..."
                          className="w-full bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                        />
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={respondingQuoteId === q.id}
                            onClick={() => respondToQuotation(q.id, 'accept')}
                            className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 cursor-pointer"
                          >
                            Accept Quotation
                          </button>
                          <button
                            type="button"
                            disabled={respondingQuoteId === q.id}
                            onClick={() => respondToQuotation(q.id, 'request_changes')}
                            className="border border-amber-500/60 bg-amber-950/30 hover:bg-amber-950/60 text-amber-200 text-xs font-semibold px-4 py-2 cursor-pointer"
                          >
                            Request Changes
                          </button>
                          <button
                            type="button"
                            disabled={respondingQuoteId === q.id}
                            onClick={() => respondToQuotation(q.id, 'reject')}
                            className="border border-red-700/70 hover:bg-red-950/50 text-red-300 text-xs font-semibold px-4 py-2 cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* ---------- ORDER TRACKING ---------- */}
          {section === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="surface-navy border border-slate-800 p-10 text-center text-sm text-slate-400">
                  No production orders logged under your account yet.
                </div>
              ) : (
                orders.map((o) => {
                  const stageIdx = ORDER_STAGE_SEQUENCE.findIndex((s) => s.key === o.stage);
                  return (
                    <div key={o.id} className="surface-navy border border-slate-800 p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-tech text-xs text-blue-400">{o.orderNumber}</p>
                          <h3 className="font-display text-base font-bold text-white">{o.componentName}</h3>
                          <p className="text-xs text-slate-400">
                            Qty: {o.quantity} · Expected Dispatch: {o.expectedDispatch}
                          </p>
                        </div>
                        <span className="font-tech text-[11px] uppercase px-2.5 py-1 border border-blue-500/50 bg-blue-950/40 text-blue-200">
                          {ORDER_STAGE_LABEL[o.stage] || o.stage}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {ORDER_STAGE_SEQUENCE.map((st, idx) => (
                          <div key={st.key} className="space-y-1">
                            <div className={`h-1.5 ${idx <= stageIdx ? 'bg-blue-500' : 'bg-slate-800'}`} />
                            <p className="text-[10px] font-tech uppercase text-slate-400 truncate">{st.label}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* ---------- MY DOCUMENTS ---------- */}
          {section === 'documents' && (
            <div className="space-y-4">
              {documents.length === 0 ? (
                <div className="surface-navy border border-slate-800 p-10 text-center text-sm text-slate-400">
                  No technical drawings uploaded yet. Drawings attached to RFQs are stored privately here.
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#0b1221] text-slate-400 uppercase tracking-[0.12em] font-tech border-b border-slate-800">
                      <tr>
                        <th className="px-4 py-3">File Name</th>
                        <th className="px-4 py-3">RFQ Ref</th>
                        <th className="px-4 py-3 text-right">Size</th>
                        <th className="px-4 py-3">Uploaded</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-slate-200">
                      {documents.map((doc) => (
                        <tr key={doc.id} className="hover:bg-[#0b1221]/60">
                          <td className="px-4 py-3 font-tech text-white">{doc.originalName}</td>
                          <td className="px-4 py-3 font-tech text-blue-300">{doc.rfqReference || 'Draft'}</td>
                          <td className="px-4 py-3 text-right font-tech">{(doc.sizeBytes / 1024).toFixed(1)} KB</td>
                          <td className="px-4 py-3 text-slate-400">{new Date(doc.createdAt).toLocaleDateString()}</td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                downloadProtectedCadFile(doc.id, doc.originalName).catch((err) =>
                                  notify(err instanceof Error ? err.message : 'Download failed.', 'err')
                                )
                              }
                              className="inline-flex items-center gap-1 border border-slate-700 hover:border-blue-500 px-3 py-1.5 cursor-pointer"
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

          {/* ---------- REVIEWS & RATINGS ---------- */}
          {section === 'reviews' && (
            <div className="space-y-6">
              <form onSubmit={handleSaveReview} className="surface-navy border border-slate-800 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-base font-bold text-white">
                      {editingReviewId ? 'Edit Your Review' : 'Submit a Customer Review'}
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Reviews are displayed publicly after admin approval. Editing resets approval status to pending.
                    </p>
                  </div>
                  {editingReviewId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingReviewId(null);
                        setReviewForm({
                          serviceReceived: SERVICE_OPTIONS[0],
                          rating: 5,
                          qualityRating: 5,
                          accuracyRating: 5,
                          deliveryRating: 5,
                          serviceRating: 5,
                          message: '',
                        });
                      }}
                      className="text-xs text-slate-400 hover:text-white cursor-pointer"
                    >
                      Cancel edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">Service Received</label>
                    <select
                      value={reviewForm.serviceReceived}
                      onChange={(e) => setReviewForm({ ...reviewForm, serviceReceived: e.target.value })}
                      className="w-full bg-[#060b16] border border-slate-700 px-3 py-2 text-xs text-white"
                    >
                      {SERVICE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                  <StarPicker
                    label="Overall Rating *"
                    value={reviewForm.rating}
                    onChange={(n) => setReviewForm({ ...reviewForm, rating: n })}
                  />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-1 border-t border-slate-800/80">
                  <StarPicker
                    compact
                    label="Product Quality"
                    value={reviewForm.qualityRating}
                    onChange={(n) => setReviewForm({ ...reviewForm, qualityRating: n })}
                  />
                  <StarPicker
                    compact
                    label="Machining Accuracy"
                    value={reviewForm.accuracyRating}
                    onChange={(n) => setReviewForm({ ...reviewForm, accuracyRating: n })}
                  />
                  <StarPicker
                    compact
                    label="Delivery Experience"
                    value={reviewForm.deliveryRating}
                    onChange={(n) => setReviewForm({ ...reviewForm, deliveryRating: n })}
                  />
                  <StarPicker
                    compact
                    label="Customer Service"
                    value={reviewForm.serviceRating}
                    onChange={(n) => setReviewForm({ ...reviewForm, serviceRating: n })}
                  />
                </div>

                <textarea
                  required
                  rows={3}
                  minLength={10}
                  value={reviewForm.message}
                  onChange={(e) => setReviewForm({ ...reviewForm, message: e.target.value })}
                  placeholder="Share honest feedback on component quality, drawing adherence, communication, and delivery..."
                  className="w-full bg-[#060b16] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                />

                <button
                  type="submit"
                  disabled={savingReview}
                  className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold px-5 py-2.5 cursor-pointer"
                >
                  {savingReview ? 'Submitting...' : editingReviewId ? 'Update Review' : 'Submit Review'}
                </button>
              </form>

              <div className="space-y-3">
                <h3 className="font-display text-sm font-bold text-white">
                  My Previous Reviews ({myReviews.length})
                </h3>
                {myReviews.length === 0 ? (
                  <p className="text-xs text-slate-500">You haven&apos;t submitted any reviews yet.</p>
                ) : (
                  myReviews.map((r) => (
                    <div key={r.id} className="surface-navy border border-slate-800 p-4 space-y-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="flex items-center gap-0.5 text-amber-400">
                              {[1, 2, 3, 4, 5].map((i) => (
                                <Star
                                  key={i}
                                  className={`w-3.5 h-3.5 ${i <= r.rating ? 'fill-amber-400' : 'text-slate-700'}`}
                                />
                              ))}
                            </span>
                            <span className="font-tech text-[10px] uppercase px-2 py-0.5 border border-slate-700 text-slate-300">
                              {r.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400">{r.serviceReceived}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingReviewId(r.id);
                              setReviewForm({
                                serviceReceived: r.serviceReceived,
                                rating: r.rating,
                                qualityRating: r.qualityRating || r.rating,
                                accuracyRating: r.accuracyRating || r.rating,
                                deliveryRating: r.deliveryRating || r.rating,
                                serviceRating: r.serviceRating || r.rating,
                                message: r.message,
                              });
                            }}
                            className="p-1.5 border border-slate-700 hover:border-blue-500 text-slate-300 cursor-pointer"
                            aria-label="Edit review"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(r.id)}
                            className="p-1.5 border border-slate-700 hover:border-red-700 text-slate-300 hover:text-red-300 cursor-pointer"
                            aria-label="Delete review"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-slate-200">{r.message}</p>
                      {r.adminResponse && (
                        <div className="border-l-2 border-blue-500 bg-blue-950/25 px-3 py-2 text-xs text-slate-200">
                          <span className="font-tech text-[10px] uppercase text-blue-300 flex items-center gap-1 mb-0.5">
                            <MessageSquare className="w-3 h-3" /> Desai Engineering Works Response
                          </span>
                          {r.adminResponse}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ---------- NOTIFICATIONS ---------- */}
          {section === 'notifications' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-white">
                  Account Updates &amp; Notifications ({notifications.length})
                </h3>
                {unreadNotifications > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="border border-blue-500/60 bg-blue-950/30 hover:bg-blue-950/60 text-blue-200 text-xs px-3 py-1.5 cursor-pointer"
                  >
                    Mark All Read
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <div className="surface-navy border border-slate-800 p-10 text-center text-sm text-slate-400">
                  No notifications yet. Quotation updates, order stages, and admin replies appear here.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`surface-navy border p-4 flex flex-wrap items-start justify-between gap-2 ${
                        n.read ? 'border-slate-800' : 'border-blue-500/60'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-medium text-white flex items-center gap-2">
                          {!n.read && <span className="w-2 h-2 rounded-full bg-blue-400 shrink-0" />}
                          {n.subject}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">{n.detail || n.status}</p>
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

          {/* ---------- MY PROFILE ---------- */}
          {section === 'profile' && (
            <form onSubmit={handleProfileSave} className="surface-navy border border-slate-800 p-6 space-y-4 max-w-2xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Full Name</label>
                  <input
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="w-full bg-[#060b16] border border-slate-700 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Company Name</label>
                  <input
                    value={profileForm.company}
                    onChange={(e) => setProfileForm({ ...profileForm, company: e.target.value })}
                    className="w-full bg-[#060b16] border border-slate-700 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Email (locked)</label>
                  <input
                    disabled
                    value={user.email}
                    className="w-full bg-[#060b16]/60 border border-slate-800 px-3 py-2 text-sm text-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">Phone Number</label>
                  <input
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full bg-[#060b16] border border-slate-700 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>
              <div className="pt-4 border-t border-slate-800 space-y-3">
                <p className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-blue-400" />
                  Change Password (optional)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="password"
                    placeholder="Current password"
                    value={profileForm.currentPassword}
                    onChange={(e) => setProfileForm({ ...profileForm, currentPassword: e.target.value })}
                    className="bg-[#060b16] border border-slate-700 px-3 py-2 text-sm text-white"
                  />
                  <input
                    type="password"
                    placeholder="New password (min 8 chars)"
                    value={profileForm.newPassword}
                    onChange={(e) => setProfileForm({ ...profileForm, newPassword: e.target.value })}
                    className="bg-[#060b16] border border-slate-700 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold px-5 py-2.5 cursor-pointer"
                >
                  {savingProfile ? 'Saving...' : 'Save Profile'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    onNavigate('home');
                  }}
                  className="border border-red-800/70 text-red-300 hover:bg-red-950/40 text-xs px-4 py-2.5 cursor-pointer"
                >
                  Logout
                </button>
              </div>
            </form>
          )}

          {/* ---------- SUPPORT ---------- */}
          {section === 'support' && (
            <form onSubmit={handleSupportSubmit} className="surface-navy border border-slate-800 p-6 space-y-4 max-w-2xl">
              <div>
                <h2 className="font-display text-base font-bold text-white">Engineering &amp; Portal Support</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Send a direct message to Desai Engineering Works (MIDC Bhosari, Pune · +91 9422028029).
                </p>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Subject</label>
                <input
                  value={supportForm.subject}
                  onChange={(e) => setSupportForm({ ...supportForm, subject: e.target.value })}
                  placeholder="e.g. Question about quotation revision"
                  className="w-full bg-[#060b16] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Message *</label>
                <textarea
                  required
                  rows={5}
                  value={supportForm.message}
                  onChange={(e) => setSupportForm({ ...supportForm, message: e.target.value })}
                  placeholder="How can our engineering desk assist you?"
                  className="w-full bg-[#060b16] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <button
                type="submit"
                disabled={sendingSupport}
                className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold px-6 py-2.5 cursor-pointer"
              >
                {sendingSupport ? 'Sending...' : 'Send Support Message'}
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
