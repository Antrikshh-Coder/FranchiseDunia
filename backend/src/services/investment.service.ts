import { InvestmentJurisdictionModel } from '../models';
import { AppError } from '../utils/AppError';

/** The countries an admin can open for investment listings. */
export const INVESTMENT_COUNTRIES = {
  IN: 'India',
  AE: 'United Arab Emirates',
  SG: 'Singapore',
  GB: 'United Kingdom',
  US: 'United States',
  CA: 'Canada',
} as const;

export type InvestmentCountryCode = keyof typeof INVESTMENT_COUNTRIES;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Investment listings stay disabled until an admin has enabled the country. */
export async function assertInvestmentAllowed(country: string): Promise<void> {
  const jurisdiction = await InvestmentJurisdictionModel.findOne({
    $or: [
      { countryCode: country.toUpperCase() },
      { countryName: new RegExp(`^${escapeRegex(country)}$`, 'i') },
    ],
    isPublishingEnabled: true,
  });
  if (!jurisdiction) {
    throw new AppError(
      403,
      'JURISDICTION_NOT_ENABLED',
      `Investment publishing is currently disabled in "${country}" pending documented legal approval.`
    );
  }
}
