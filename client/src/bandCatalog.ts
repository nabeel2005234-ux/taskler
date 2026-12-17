export interface BandFinishOption {
  id: string;
  name: string;
  swatch: string;
  accent: string;
}

export interface BandAddonOption {
  id: string;
  name: string;
  description: string;
  price: number;
  badge: string;
}

export interface CartItem {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  quantity: number;
  image: string;
  isAddon?: boolean;
}

export const TASKLER_BAND_BASE_PRICE = 14990;

export const BAND_FINISHES: BandFinishOption[] = [
  { id: 'obsidian-amber', name: 'Obsidian Amber Knit', swatch: '#141414', accent: '#F59E0B' },
  { id: 'titanium-matte', name: 'Titanium Stealth Matte', swatch: '#2E3238', accent: '#E5E7EB' },
  { id: 'cobalt-weave', name: 'Cobalt Indigo Weave', swatch: '#1E3A8A', accent: '#60A5FA' },
  { id: 'emerald-mint', name: 'Emerald Recovery Knit', swatch: '#065F46', accent: '#00F19F' }
];

export const BAND_SIZES = ['S/M (130–175mm)', 'M/L (170–215mm)'] as const;

export const BAND_ADDONS: BandAddonOption[] = [
  {
    id: 'addon-battery',
    name: 'Wireless Slide-On Battery Pack',
    description: 'Charge directly on your wrist during sprints—zero missed daily task logs.',
    price: 2490,
    badge: 'MOST POPULAR'
  },
  {
    id: 'addon-strap',
    name: 'Extra SuperKnit Sport Strap',
    description: 'Breathable quick-swap knit strap for workouts, kitchen prep & sleep.',
    price: 1990,
    badge: 'CUSTOMIZE'
  },
  {
    id: 'addon-care',
    name: 'TasklerAI Pro + 2-Year Band Care',
    description: 'Accidental replacement coverage + priority AI pace rebalancing.',
    price: 2990,
    badge: 'PROTECTION'
  }
];

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
