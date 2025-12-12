import { CalculatorState } from '../types';

export const encodeStateToUrl = (state: CalculatorState): string => {
  try {
    const json = JSON.stringify(state);
    return btoa(json); // Simple Base64 encoding
  } catch (e) {
    console.error("Failed to encode state", e);
    return '';
  }
};

export const decodeUrlToState = (hash: string): CalculatorState | null => {
  try {
    if (!hash) return null;
    const json = atob(hash);
    return JSON.parse(json) as CalculatorState;
  } catch (e) {
    console.error("Failed to decode state", e);
    return null;
  }
};

export const updateUrl = (state: CalculatorState) => {
    const hash = encodeStateToUrl(state);
    const url = new URL(window.location.href);
    url.searchParams.set('q', hash);
    window.history.replaceState({}, '', url);
};

export const getUrlState = (): CalculatorState | null => {
    const url = new URL(window.location.href);
    const hash = url.searchParams.get('q');
    return decodeUrlToState(hash || '');
}