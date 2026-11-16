import { Request, Response } from 'express';
import { User } from '../models/User.js';
import { Brand } from '../models/Brand.js';
import { FranchiseListing } from '../models/FranchiseListing.js';
import { BusinessListing } from '../models/BusinessListing.js';
import { Event } from '../models/Event.js';
import { getDBStatus } from '../config/db.js';
import { memoryStore } from '../utils/mockStore.js';

export const getPublicStats = async (_req: Request, res: Response): Promise<void> => {
  try {
    if (getDBStatus()) {
      const [franchises, businesses, brands, events, users] = await Promise.all([
        FranchiseListing.countDocuments({ status: 'published' }),
        BusinessListing.countDocuments({ status: 'published' }),
        Brand.countDocuments({ verificationStatus: 'verified' }),
        Event.countDocuments({ status: 'published' }),
        User.countDocuments({ status: 'active' }),
      ]);

      res.json({
        success: true,
        data: {
          businessOpportunities: franchises + businesses,
          registeredUsers: users,
          verifiedBrands: brands,
          businessEvents: events,
          citiesCovered: 45,
          totalCapitalConnectedCrores: 125,
        },
      });
      return;
    }

    const franchises = memoryStore.franchises.filter((f) => f.status === 'published').length;
    const businesses = memoryStore.businessSales.filter((b) => b.status === 'published').length;
    const verifiedBrands = memoryStore.brands.filter((b) => b.verificationStatus === 'verified').length;
    const events = memoryStore.events.filter((e) => e.status === 'published').length;
    const users = memoryStore.users.length;

    res.json({
      success: true,
      data: {
        businessOpportunities: franchises + businesses,
        registeredUsers: users,
        verifiedBrands: verifiedBrands,
        businessEvents: events,
        citiesCovered: 45,
        totalCapitalConnectedCrores: 125,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

