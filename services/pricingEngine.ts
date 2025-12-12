import { CalculatorState, CalculationResult, PriceBreakdownItem } from '../types';
import { 
  PROJECT_TYPES, 
  DESIGN_TIERS, 
  URGENCY_LEVELS, 
  SUPPORT_PLANS, 
  FEATURES_LIST, 
  INTEGRATIONS_LIST,
  PAGE_COST,
  PAGE_DAYS,
  FORM_COST,
  LANGUAGE_MULTIPLIER,
  CURRENCY_RATES
} from '../constants';

/**
 * HYBRID LOGIC:
 * 1. Attempt to fetch calculation from Backend API (/api/calculate).
 * 2. If API fails, times out (2s), or returns error, fallback to Local Calculation.
 */

export const calculateEstimate = async (data: CalculatorState): Promise<CalculationResult> => {
  try {
    // Controller to abort fetch if it takes too long (UI responsiveness)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000); // 2 second max wait for backend

    const response = await fetch('/api/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`API returned ${response.status}`);
    }

    const result = await response.json();
    return result as CalculationResult;

  } catch (error) {
    // If backend is missing (404), down (500), or slow -> Use Local Logic
    // This warning helps debug but doesn't stop the user experience
    console.warn("Backend calculation unreachable. Using local fallback.", error);
    return calculateEstimateLocal(data);
  }
};

// --- LOCAL LOGIC (Fallback) ---
const calculateEstimateLocal = async (data: CalculatorState): Promise<CalculationResult> => {
  // Minimal artificial delay to make the transition feel natural if API fails instantly
  await new Promise(resolve => setTimeout(resolve, 200));

  const currencyRate = CURRENCY_RATES[data.currency] || 1;

  const projectTypeConfig = PROJECT_TYPES.find(p => p.id === data.type) || PROJECT_TYPES[0];
  const designConfig = DESIGN_TIERS.find(d => d.id === data.designTier) || DESIGN_TIERS[0];
  const urgencyConfig = URGENCY_LEVELS.find(u => u.id === data.urgency) || URGENCY_LEVELS[0];
  const supportConfig = SUPPORT_PLANS.find(s => s.id === data.support) || SUPPORT_PLANS[0];

  // 1. Base Calculation (USD)
  let basePrice = projectTypeConfig.basePrice;
  let baseDays = projectTypeConfig.baseDays;

  // 2. Volume (Pages)
  const extraPages = Math.max(0, data.pages - 1);
  const pagesCost = extraPages * PAGE_COST;
  const pagesDays = extraPages * PAGE_DAYS;

  // 3. Forms
  const formsCost = data.forms * FORM_COST;
  
  // 4. Features & Integrations
  let addonsCost = 0;
  let addonsDays = 0;

  [...FEATURES_LIST, ...INTEGRATIONS_LIST].forEach(item => {
    if (data.features.includes(item.id) || data.integrations.includes(item.id)) {
      addonsCost += item.price;
      addonsDays += item.days;
    }
  });

  // 5. Multipliers
  let subtotal = basePrice + pagesCost + formsCost + addonsCost;
  subtotal = subtotal * designConfig.multiplier;

  const extraLangs = Math.max(0, data.languages - 1);
  const langMult = 1 + (extraLangs * LANGUAGE_MULTIPLIER);
  subtotal = subtotal * langMult;

  // 6. Urgency Multiplier
  let total = subtotal * urgencyConfig.multiplier;

  // 7. Support
  total += supportConfig.price;

  // --- CONVERT TO CURRENCY ---
  const convert = (val: number) => Math.round(val * currencyRate);

  const roundedTotal = Math.round(convert(total) / 10) * 10;
  
  // Range
  const minPrice = Math.round(roundedTotal * 0.9 / 10) * 10;
  const maxPrice = Math.round(roundedTotal * 1.15 / 10) * 10;

  // Timeline
  const totalDaysRaw = (baseDays + pagesDays + addonsDays) / urgencyConfig.speedFactor;
  const recommendedDays = Math.ceil(totalDaysRaw);
  const minDays = Math.max(1, Math.floor(recommendedDays * 0.9));
  const maxDays = Math.ceil(recommendedDays * 1.2);

  // Breakdown Generation (Converted)
  const breakdown: PriceBreakdownItem[] = [
    { key: 'base', label: `${projectTypeConfig.label} Base`, value: convert(basePrice) },
    { key: 'volume', label: `Content (${data.pages} pgs, ${data.forms} forms)`, value: convert(pagesCost + formsCost) },
    { key: 'addons', label: 'Features & Add-ons', value: convert(addonsCost) },
  ];

  if (designConfig.multiplier > 1) {
    breakdown.push({ 
      key: 'design', 
      label: `Design Upgrade (${designConfig.label})`, 
      value: convert((basePrice + pagesCost + formsCost + addonsCost) * (designConfig.multiplier - 1))
    });
  }

  if (langMult > 1) {
    breakdown.push({
      key: 'lang',
      label: `Multilingual (${data.languages} langs)`,
      value: convert((subtotal / langMult) * (langMult - 1))
    });
  }

  if (urgencyConfig.multiplier > 1) {
     breakdown.push({
      key: 'rush',
      label: `Rush Fee (${urgencyConfig.label})`,
      value: convert((subtotal * langMult) * (urgencyConfig.multiplier - 1))
    });
  }

  if (supportConfig.price > 0) {
    breakdown.push({ key: 'support', label: `Support (${supportConfig.label})`, value: convert(supportConfig.price) });
  }

  return {
    price: {
      recommended: roundedTotal,
      min: minPrice,
      max: maxPrice,
      currency: data.currency
    },
    timeline: {
      recommendedDays,
      minDays,
      maxDays
    },
    breakdown
  };
};