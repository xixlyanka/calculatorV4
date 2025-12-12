export enum ProjectType {
  LANDING = 'landing',
  MULTIPAGE = 'multipage',
  WEBAPP = 'webapp',
  ECOMMERCE = 'ecommerce'
}

export enum DesignTier {
  TEMPLATE = 'template',
  SEMI_CUSTOM = 'semi',
  CUSTOM = 'custom'
}

export enum Urgency {
  STANDARD = 'standard',
  RUSH = 'rush',
  SUPER_RUSH = 'super_rush'
}

export enum SupportTier {
  NONE = 'none',
  MONTH_1 = '1_month',
  MONTH_3 = '3_months',
  MONTH_6 = '6_months'
}

export type Currency = 'USD' | 'EUR';

export interface CalculatorState {
  type: ProjectType;
  pages: number;
  languages: number;
  designTier: DesignTier;
  features: string[];
  forms: number;
  integrations: string[];
  urgency: Urgency;
  support: SupportTier;
  currency: Currency;
}

export interface PriceBreakdownItem {
  key: string;
  label: string;
  value: number;
}

export interface CalculationResult {
  price: {
    recommended: number;
    min: number;
    max: number;
    currency: Currency;
  };
  timeline: {
    recommendedDays: number;
    minDays: number;
    maxDays: number;
  };
  breakdown: PriceBreakdownItem[];
}

export interface FeatureOption {
  id: string;
  label: string;
  price: number;
  days: number;
}