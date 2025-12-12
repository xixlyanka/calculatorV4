import { ProjectType, DesignTier, Urgency, SupportTier, FeatureOption } from './types';

// Icons could be mapped here if needed, but we'll do it in components for simplicity

export const CURRENCY_RATES = {
  USD: 1,
  EUR: 0.92, // Fixed rate for MVP
};

export const PROJECT_TYPES = [
  { id: ProjectType.LANDING, label: 'Landing Page', basePrice: 800, baseDays: 5 },
  { id: ProjectType.MULTIPAGE, label: 'Multi-page Site', basePrice: 1500, baseDays: 10 },
  { id: ProjectType.WEBAPP, label: 'Web Tool / App', basePrice: 3500, baseDays: 20 },
  { id: ProjectType.ECOMMERCE, label: 'E-commerce Mini', basePrice: 2500, baseDays: 15 },
];

export const DESIGN_TIERS = [
  { id: DesignTier.TEMPLATE, label: 'Template', multiplier: 1.0 },
  { id: DesignTier.SEMI_CUSTOM, label: 'Semi-Custom', multiplier: 1.4 },
  { id: DesignTier.CUSTOM, label: 'Fully Custom', multiplier: 2.0 },
];

export const URGENCY_LEVELS = [
  { id: Urgency.STANDARD, label: 'Standard', multiplier: 1.0, speedFactor: 1.0 },
  { id: Urgency.RUSH, label: 'Rush (+25%)', multiplier: 1.25, speedFactor: 1.5 },
  { id: Urgency.SUPER_RUSH, label: 'ASAP (+50%)', multiplier: 1.5, speedFactor: 2.0 },
];

export const SUPPORT_PLANS = [
  { id: SupportTier.NONE, label: 'None', price: 0 },
  { id: SupportTier.MONTH_1, label: '1 Month', price: 200 },
  { id: SupportTier.MONTH_3, label: '3 Months', price: 500 },
  { id: SupportTier.MONTH_6, label: '6 Months', price: 900 },
];

export const FEATURES_LIST: FeatureOption[] = [
  { id: 'animations', label: 'Advanced Animations', price: 400, days: 2 },
  { id: 'seo', label: 'SEO Starter Pack', price: 300, days: 1 },
  { id: 'performance', label: 'Performance Optimization', price: 250, days: 1 },
  { id: 'accessibility', label: 'Accessibility (A11y)', price: 350, days: 2 },
  { id: 'blog', label: 'Blog / CMS Setup', price: 600, days: 3 },
  { id: 'darkmode', label: 'Dark Mode', price: 400, days: 2 },
];

export const INTEGRATIONS_LIST: FeatureOption[] = [
  { id: 'analytics', label: 'Analytics (GA4/Posthog)', price: 100, days: 0.5 },
  { id: 'crm', label: 'CRM Connection', price: 200, days: 1 },
  { id: 'chat', label: 'Live Chat Widget', price: 150, days: 0.5 },
  { id: 'email', label: 'Email Marketing (Mailchimp)', price: 200, days: 1 },
];

export const PAGE_COST = 150; // Per extra page
export const PAGE_DAYS = 1; // Days per extra page
export const FORM_COST = 100; // Per form
export const LANGUAGE_MULTIPLIER = 0.3; // +30% per extra language