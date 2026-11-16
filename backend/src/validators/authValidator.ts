import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().optional(),
  roles: z.array(z.enum(['investor', 'franchise_brand', 'business_seller', 'entrepreneur', 'event_organizer', 'admin'])).min(1, 'Select at least one role'),
  profile: z.object({
    companyName: z.string().optional(),
    city: z.string().optional(),
    investorBudgetMin: z.number().optional(),
    investorBudgetMax: z.number().optional(),
    preferredIndustries: z.array(z.string()).optional(),
  }).optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const enquirySchema = z.object({
  listingId: z.string().min(1, 'Listing ID is required'),
  listingType: z.enum(['FranchiseListing', 'BusinessListing', 'PartnershipListing']),
  listingTitle: z.string().min(1),
  senderName: z.string().min(2, 'Full name required'),
  senderEmail: z.string().email('Valid email required'),
  senderPhone: z.string().min(7, 'Valid phone number required'),
  budget: z.number().optional(),
  preferredLocation: z.string().optional(),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

