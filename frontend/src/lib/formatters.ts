export function formatMinorCurrency(amountMinor: number, currency = 'USD'): string {
  if (!Number.isFinite(amountMinor) || amountMinor <= 0) {
    return 'Negotiable / Discuss';
  }
  const code = currency.toUpperCase();
  const divisor = code === 'JPY' || code === 'KRW' ? 1 : 100;
  const major = amountMinor / divisor;

  try {
    return new Intl.NumberFormat(code === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency: code,
      maximumFractionDigits: 0,
    }).format(major);
  } catch {
    return `${code} ${major.toLocaleString()}`;
  }
}

export function formatFinancialRange(
  minMinor: number,
  maxMinor: number,
  currency = 'USD'
): string {
  if ((!minMinor || minMinor <= 0) && (!maxMinor || maxMinor <= 0)) {
    return 'Commercial Terms on Discussion';
  }
  if (minMinor > 0 && (!maxMinor || maxMinor === minMinor)) {
    return formatMinorCurrency(minMinor, currency);
  }
  return `${formatMinorCurrency(minMinor, currency)} – ${formatMinorCurrency(maxMinor, currency)}`;
}

export function formatOpportunityTypeLabel(type: string): string {
  switch (type) {
    case 'franchise':
      return 'Franchise Opportunity';
    case 'business_for_sale':
      return 'Business for Sale';
    case 'joint_venture':
      return 'Joint Venture';
    case 'strategic_partnership':
      return 'Strategic Partnership';
    case 'investment':
      return 'Investment Opportunity';
    default:
      return type;
  }
}

export function formatBpsAsPercent(bps?: number): string {
  if (typeof bps !== 'number' || !Number.isFinite(bps)) return '—';
  return `${(bps / 100).toFixed(2)}%`;
}
