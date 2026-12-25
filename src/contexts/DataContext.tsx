import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest } from '../lib/api';
import type {
  CareerItem,
  MachineItem,
  ProductItem,
  PublicReviewItem,
  ReviewAnalytics,
  SiteContent,
} from '../lib/types';

const EMPTY_ANALYTICS: ReviewAnalytics = {
  averageRating: 0,
  totalApproved: 0,
  distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
};

interface DataContextValue {
  products: ProductItem[];
  machines: MachineItem[];
  careers: CareerItem[];
  siteContent: SiteContent | null;
  reviews: PublicReviewItem[];
  reviewAnalytics: ReviewAnalytics;
  loading: boolean;
  error: string | null;
  refreshCatalog: () => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [machines, setMachines] = useState<MachineItem[]>([]);
  const [careers, setCareers] = useState<CareerItem[]>([]);
  const [siteContent, setSiteContent] = useState<SiteContent | null>(null);
  const [reviews, setReviews] = useState<PublicReviewItem[]>([]);
  const [reviewAnalytics, setReviewAnalytics] = useState<ReviewAnalytics>(EMPTY_ANALYTICS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshCatalog = useCallback(async () => {
    try {
      setError(null);
      const data = await apiRequest<{
        products: ProductItem[];
        machines: MachineItem[];
        careers: CareerItem[];
        siteContent: SiteContent;
        reviews?: PublicReviewItem[];
        reviewAnalytics?: ReviewAnalytics;
      }>('/api/public/catalog');
      setProducts(data.products);
      setMachines(data.machines);
      setCareers(data.careers);
      setSiteContent(data.siteContent);
      setReviews(Array.isArray(data.reviews) ? data.reviews : []);
      setReviewAnalytics(data.reviewAnalytics || EMPTY_ANALYTICS);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load catalog.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  return (
    <DataContext.Provider
      value={{
        products,
        machines,
        careers,
        siteContent,
        reviews,
        reviewAnalytics,
        loading,
        error,
        refreshCatalog,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useCatalog must be used inside DataProvider');
  return ctx;
}
