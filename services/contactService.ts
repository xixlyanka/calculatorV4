import { CalculatorState } from '../types';

export interface LeadData {
  name: string;
  email: string;
  note: string;
  logoUrl?: string;
}

interface LeadResponse {
  success: boolean;
  message?: string;
  fallbackAction?: 'mailto';
}

/**
 * Sends lead data to the Vercel Backend Function.
 * If the API is missing (e.g. in preview) or fails, it instructs the UI to use Mailto.
 */
export const sendLeadToBackend = async (
  lead: LeadData, 
  estimateDetails: { total: number; state: CalculatorState }
): Promise<LeadResponse> => {
  
  try {
    // 1. Attempt to call Vercel API
    // Ensure you create app/api/lead/route.ts in your Next.js project
    const response = await fetch('/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...lead,
        estimate: estimateDetails.total,
        config: estimateDetails.state
      }),
    });

    if (response.ok) {
      return { success: true };
    } else {
      console.warn("Backend returned error, falling back to client-side handler.");
      return { success: false, fallbackAction: 'mailto' };
    }

  } catch (error) {
    console.warn("API unreachable (likely client-only demo), falling back to mailto.");
    // 2. Fallback: If fetch fails (network error or 404), return fallback instruction
    return { success: false, fallbackAction: 'mailto' };
  }
};

/**
 * Helper to generate the mailto link if backend fails
 */
export const generateMailtoFallback = (lead: LeadData, total: number) => {
    const recipient = "yanskoryna1@gmail.com";
    const subject = `Project Inquiry from ${lead.name} - Est: $${total.toLocaleString()}`;
    const body = `Hi QuoteFlow Team,\n\nI'm interested in starting a project.\n\nName: ${lead.name}\nEmail: ${lead.email}\nNote: ${lead.note}\n\nEstimated Budget: ~$${total.toLocaleString()}\n\nPlease reach out to me to discuss further.`;
    
    return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}