import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Star,
  ChevronLeft,
  ChevronRight,
  Quote,
  MessageSquarePlus,
  CheckCircle2,
  X,
  Award,
  ShieldCheck,
  Lock,
} from 'lucide-react';
import { useCatalog } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { apiRequest } from '../../lib/api';
import type { PageId } from '../../lib/types';

const SERVICE_OPTIONS = [
  'CNC Turning Job Work',
  '4-Axis VMC Machining',
  'Standard VMC Job Work',
  'Automotive Turned Components',
  'Traub & Bar Feeder Components',
  'Precision Machining Components Production',
] as const;

const RATING_LABELS: Record<number, string> = {
  1: 'Needs Improvement',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

function StarRow({
  rating,
  size = 'sm',
}: {
  rating: number;
  size?: 'sm' | 'md';
}) {
  const cls = size === 'md' ? 'w-5 h-5' : 'w-4 h-4';
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= Math.round(rating);
        return (
          <Star
            key={n}
            className={`${cls} transition-colors ${
              filled
                ? 'fill-sky-400 text-sky-400'
                : 'fill-transparent text-slate-600'
            }`}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}

export default function CustomerReviewsSection({
  onNavigate,
}: {
  onNavigate?: (page: PageId) => void;
}) {
  const { reviews, reviewAnalytics } = useCatalog();
  const { user } = useAuth();
  const prefersReducedMotion = useReducedMotion();

  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);
  const [form, setForm] = useState({
    customerName: '',
    companyName: '',
    email: '',
    serviceReceived: SERVICE_OPTIONS[0] as string,
    rating: 5,
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitErr, setSubmitErr] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<{
    customerName: string;
    emailStatus: string;
  } | null>(null);

  const total = reviews.length;

  const openReviewOrLogin = () => {
    if (!user) {
      if (onNavigate) {
        onNavigate('portal');
      } else {
        window.location.hash = '#/portal';
      }
      return;
    }
    setSubmittedRef(null);
    setSubmitErr(null);
    setForm({
      customerName: user.name || '',
      companyName: user.company || '',
      email: user.email || '',
      serviceReceived: SERVICE_OPTIONS[0],
      rating: 5,
      message: '',
    });
    setModalOpen(true);
  };

  useEffect(() => {
    if (activeIdx >= total && total > 0) {
      setActiveIdx(0);
    }
  }, [activeIdx, total]);

  useEffect(() => {
    if (total <= 1 || paused || modalOpen || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIdx((prev) => (prev + 1) % total);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [total, paused, modalOpen, prefersReducedMotion]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  const goPrev = () => {
    if (total <= 1) return;
    setDirection(-1);
    setActiveIdx((prev) => (prev - 1 + total) % total);
  };

  const goNext = () => {
    if (total <= 1) return;
    setDirection(1);
    setActiveIdx((prev) => (prev + 1) % total);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitErr(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{
        status: string;
        emailStatus: string;
      }>('/api/reviews', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setSubmittedRef({
        customerName: form.customerName.trim(),
        emailStatus: res.emailStatus,
      });
      setForm({
        customerName: '',
        companyName: '',
        email: '',
        serviceReceived: SERVICE_OPTIONS[0],
        rating: 5,
        message: '',
      });
    } catch (err) {
      setSubmitErr(err instanceof Error ? err.message : 'Unable to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  const current = total > 0 ? reviews[activeIdx] || reviews[0] : null;
  const maxDist = Math.max(
    1,
    reviewAnalytics.distribution[5],
    reviewAnalytics.distribution[4],
    reviewAnalytics.distribution[3],
    reviewAnalytics.distribution[2],
    reviewAnalytics.distribution[1]
  );

  return (
    <section
      id="reviews"
      className="py-20 sm:py-24 bg-[#060b16] border-b border-slate-800/80 relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-blueprint-fine opacity-25 pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400 mb-3">
              Verified Customer Feedback
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Customer Reviews &amp; Ratings
            </h2>
            <p className="mt-3 text-slate-300 text-sm sm:text-base leading-relaxed">
              Ratings are calculated exclusively from genuine customer reviews verified and approved by our administration team prior to publication.
            </p>
          </div>
          <button
            onClick={openReviewOrLogin}
            className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-5 py-3 transition-colors cursor-pointer shrink-0"
          >
            {user ? (
              <MessageSquarePlus className="w-4 h-4" />
            ) : (
              <Lock className="w-4 h-4" />
            )}
            {user ? 'Write a Review' : 'Sign In to Write a Review'}
          </button>
        </div>

        {/* Main Split Layout: Rating Summary + Distribution | Animated Carousel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Overall Score & 5->1 Rating Distribution Chart */}
          <div className="lg:col-span-5 glass-card rounded-xl p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-6">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-slate-400 mb-2">
                    Overall Rating
                  </p>
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-display font-tech text-5xl font-bold bg-gradient-to-b from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                      {reviewAnalytics.totalApproved > 0
                        ? reviewAnalytics.averageRating.toFixed(1)
                        : '—'}
                    </span>
                    <span className="text-sm font-tech text-slate-400">/ 5.0</span>
                  </div>
                  <div className="mt-2.5">
                    <StarRow rating={reviewAnalytics.averageRating} size="md" />
                  </div>
                </div>

                <div className="text-right">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-300 border border-slate-700 bg-[#0d1930] px-2.5 py-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified
                  </span>
                  <p className="font-tech text-2xl font-bold text-white mt-3">
                    {reviewAnalytics.totalApproved}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {reviewAnalytics.totalApproved === 1
                      ? 'Published review'
                      : 'Published reviews'}
                  </p>
                </div>
              </div>

              {/* Distribution Bars */}
              <div className="mt-6 space-y-3" aria-label="Rating distribution chart">
                {([5, 4, 3, 2, 1] as const).map((star) => {
                  const count = reviewAnalytics.distribution[star] || 0;
                  const pct =
                    reviewAnalytics.totalApproved > 0
                      ? Math.round((count / reviewAnalytics.totalApproved) * 100)
                      : 0;
                  const barWidth =
                    reviewAnalytics.totalApproved > 0
                      ? (count / maxDist) * 100
                      : 0;

                  return (
                    <div key={star} className="flex items-center gap-3 text-xs">
                      <span className="w-10 shrink-0 font-tech text-slate-300 inline-flex items-center gap-1">
                        {star}
                        <Star className="w-3 h-3 fill-slate-400 text-slate-400" aria-hidden="true" />
                      </span>
                      <div className="flex-1 h-2 bg-slate-800/90 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${barWidth}%` }}
                          viewport={{ once: true, amount: 0.4 }}
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.65,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="h-full bg-gradient-to-r from-blue-600 via-sky-400 to-slate-200"
                        />
                      </div>
                      <span className="w-16 shrink-0 text-right font-tech text-slate-400">
                        {count} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="mt-6 pt-4 border-t border-slate-800/80 text-[11px] text-slate-400 leading-relaxed">
              No synthetic or seeded testimonials are displayed. Every published entry goes through manual verification against genuine client engagements.
            </p>
          </div>

          {/* Right: Animated Review Carousel / Honest Empty State */}
          <div
            className="lg:col-span-7 glass-card rounded-xl p-7 sm:p-9 flex flex-col justify-between relative"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {!current ? (
              <div className="my-auto py-8 text-center space-y-4">
                <div className="w-12 h-12 mx-auto border border-slate-700 bg-[#0d182d] flex items-center justify-center text-sky-400">
                  <Quote className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                  Be the First to Review Our Work
                </h3>
                <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
                  We publish only genuine, admin-verified feedback from companies who have received CNC turning, VMC machining, or precision component production from Desai Engineering Works.
                </p>
                <div className="pt-2">
                  <button
                    onClick={openReviewOrLogin}
                    className="inline-flex items-center gap-2 border border-blue-500/80 bg-blue-600/15 hover:bg-blue-600 text-white text-xs sm:text-sm font-semibold px-6 py-2.5 transition-colors cursor-pointer"
                  >
                    {user ? (
                      <MessageSquarePlus className="w-4 h-4" />
                    ) : (
                      <Lock className="w-4 h-4" />
                    )}
                    {user ? 'Submit a Customer Review' : 'Sign In to Submit a Review'}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div className="flex items-center gap-2.5">
                    <StarRow rating={current.rating} size="md" />
                    <span className="font-tech text-xs text-slate-300">
                      {current.rating}.0 / 5.0
                    </span>
                  </div>
                  {current.featured && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-300 border border-amber-400/40 bg-amber-950/35 px-2.5 py-1">
                      <Award className="w-3 h-3" />
                      Featured
                    </span>
                  )}
                </div>

                <div className="min-h-[168px] flex flex-col justify-between overflow-hidden">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={current.id}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, x: direction * 28 }
                      }
                      animate={{ opacity: 1, x: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, x: direction * -28 }
                      }
                      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-5"
                    >
                      <Quote className="w-7 h-7 text-blue-500/50" aria-hidden="true" />
                      <p className="text-base sm:text-lg text-slate-100 leading-relaxed font-normal">
                        “{current.message}”
                      </p>

                      <div className="pt-4 border-t border-slate-800/90 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                        <div>
                          <p className="font-display text-base font-bold text-white">
                            {current.customerName}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {current.companyName}
                          </p>
                        </div>
                        <div className="sm:text-right">
                          <p className="text-xs font-semibold text-blue-300">
                            {current.serviceReceived}
                          </p>
                          <p className="text-[11px] font-tech text-slate-500 mt-0.5">
                            {formatDate(current.approvedAt || current.createdAt)}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Carousel Controls */}
                <div className="mt-7 pt-4 border-t border-slate-800/70 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-1.5">
                    {reviews.map((rev, idx) => (
                      <button
                        key={rev.id}
                        onClick={() => {
                          setDirection(idx >= activeIdx ? 1 : -1);
                          setActiveIdx(idx);
                        }}
                        aria-label={`View review ${idx + 1} from ${rev.companyName}`}
                        className={`h-1.5 transition-all cursor-pointer ${
                          idx === activeIdx
                            ? 'w-7 bg-blue-500'
                            : 'w-2 bg-slate-700 hover:bg-slate-500'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-tech text-slate-500 mr-1">
                      {activeIdx + 1} / {total}
                    </span>
                    <button
                      onClick={goPrev}
                      disabled={total <= 1}
                      aria-label="Previous review"
                      className="p-2 border border-slate-700 hover:border-blue-500 text-slate-200 disabled:opacity-35 transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={goNext}
                      disabled={total <= 1}
                      aria-label="Next review"
                      className="p-2 border border-slate-700 hover:border-blue-500 text-slate-200 disabled:opacity-35 transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Write a Review Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-[#030712]/85 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setModalOpen(false);
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="review-modal-title"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              className="w-full max-w-xl glass-panel rounded-xl max-h-[90vh] overflow-y-auto"
            >
              <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-400">
                    Desai Engineering Works
                  </p>
                  <h3 id="review-modal-title" className="font-display text-xl font-bold text-white mt-0.5">
                    Write a Customer Review
                  </h3>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  aria-label="Close review form"
                  className="p-2 text-slate-400 hover:text-white border border-slate-800 hover:border-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {submittedRef ? (
                <div className="p-8 text-center space-y-4">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                  <h4 className="font-display text-xl font-bold text-white">
                    Thank You, {submittedRef.customerName}
                  </h4>
                  <p className="text-sm text-slate-300 leading-relaxed max-w-md mx-auto">
                    Your review has been saved and sent to our team for verification. It will appear publicly once approved in our Admin Dashboard.
                  </p>
                  <p className="text-[11px] font-tech text-slate-500">
                    Notification status: {submittedRef.emailStatus}
                  </p>
                  <button
                    onClick={() => setModalOpen(false)}
                    className="mt-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-6 py-2.5 cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">
                        Customer Name *
                      </label>
                      <input
                        required
                        maxLength={100}
                        value={form.customerName}
                        onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                        placeholder="Your full name"
                        className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">
                        Company Name *
                      </label>
                      <input
                        required
                        maxLength={120}
                        value={form.companyName}
                        onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                        placeholder="Organization / Plant"
                        className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">
                        Email Address <span className="text-slate-500">(verified account · private)</span>
                      </label>
                      <input
                        required
                        readOnly
                        type="email"
                        maxLength={160}
                        value={form.email}
                        className="w-full bg-[#0b1221] border border-slate-800 outline-none px-3.5 py-2.5 text-sm text-slate-400 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1.5">
                        CNC / VMC Service Received *
                      </label>
                      <select
                        value={form.serviceReceived}
                        onChange={(e) => setForm({ ...form, serviceReceived: e.target.value })}
                        className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none px-3.5 py-2.5 text-sm text-white"
                      >
                        {SERVICE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Interactive Star Rating Picker */}
                  <div>
                    <label className="block text-xs text-slate-300 mb-2">
                      Star Rating *
                    </label>
                    <div className="flex items-center gap-3">
                      <div
                        className="flex items-center gap-1.5"
                        onMouseLeave={() => setHoverRating(0)}
                      >
                        {[1, 2, 3, 4, 5].map((star) => {
                          const active = star <= (hoverRating || form.rating);
                          return (
                            <motion.button
                              key={star}
                              type="button"
                              whileHover={prefersReducedMotion ? undefined : { scale: 1.18 }}
                              whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                              onMouseEnter={() => setHoverRating(star)}
                              onClick={() => setForm({ ...form, rating: star })}
                              aria-label={`Rate ${star} out of 5 stars`}
                              className="p-1 cursor-pointer"
                            >
                              <Star
                                className={`w-7 h-7 transition-colors ${
                                  active
                                    ? 'fill-sky-400 text-sky-400'
                                    : 'fill-transparent text-slate-600'
                                }`}
                              />
                            </motion.button>
                          );
                        })}
                      </div>
                      <span className="text-xs font-tech text-slate-300">
                        {hoverRating || form.rating} / 5 — {RATING_LABELS[hoverRating || form.rating]}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">
                      Review Message *
                    </label>
                    <textarea
                      required
                      minLength={10}
                      maxLength={1200}
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Share your experience with part quality, drawing adherence, communication, or delivery."
                      className="w-full bg-[#060b16] border border-slate-700 focus:border-blue-500 outline-none px-3.5 py-2.5 text-sm text-white"
                    />
                    <p className="text-[11px] text-slate-500 mt-1 text-right font-tech">
                      {form.message.length} / 1200
                    </p>
                  </div>

                  {submitErr && (
                    <p className="text-xs text-red-300 bg-red-950/50 border border-red-800 p-2.5">
                      {submitErr}
                    </p>
                  )}

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[11px] text-slate-400">
                      Published only after admin approval. Email stays private.
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold px-6 py-2.5 transition-colors cursor-pointer"
                    >
                      {submitting ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
