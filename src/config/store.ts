export const STORE_NAME: string =
  import.meta.env.VITE_STORE_NAME?.trim() || 'OptiStoreKit';

export const STORE_TAGLINE: string =
  import.meta.env.VITE_STORE_TAGLINE?.trim() ||
  'Customer Records & Eye Care Messaging';

export const STORE_PHONE: string =
  import.meta.env.VITE_STORE_PHONE?.trim() || '';

export const STORE_ADDRESS: string =
  import.meta.env.VITE_STORE_ADDRESS?.trim() || '';

export const CURRENCY_SYMBOL: string =
  import.meta.env.VITE_CURRENCY_SYMBOL?.trim() || '₹';

export const DEFAULT_COUNTRY_CODE: string =
  import.meta.env.VITE_DEFAULT_COUNTRY_CODE?.trim() || '91';

export const STORE_SLUG: string =
  STORE_NAME.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'optistorekit';
