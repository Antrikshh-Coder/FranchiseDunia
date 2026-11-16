import { Request, Response } from 'express';
import { SavedListing } from '../models/SavedListing.js';
import { getDBStatus } from '../config/db.js';
import { memoryStore } from '../utils/mockStore.js';

export const toggleSaveListing = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Please log in to save opportunities' });
      return;
    }

    const { listingId, listingType } = req.body;
    if (!listingId || !listingType) {
      res.status(400).json({ success: false, message: 'listingId and listingType are required' });
      return;
    }

    if (getDBStatus()) {
      const existing = await SavedListing.findOne({ user: userId, listingId });
      if (existing) {
        await existing.deleteOne();
        res.json({ success: true, saved: false, message: 'Removed from saved opportunities' });
        return;
      }
      await SavedListing.create({ user: userId, listingId, listingType });
      res.json({ success: true, saved: true, message: 'Opportunity saved to your portfolio' });
      return;
    }

    const idx = memoryStore.savedListings.findIndex((s) => s.user === userId && s.listingId === listingId);
    if (idx !== -1) {
      memoryStore.savedListings.splice(idx, 1);
      res.json({ success: true, saved: false, message: 'Removed from saved opportunities' });
      return;
    }

    memoryStore.savedListings.push({
      _id: `sv_${Date.now()}`,
      user: userId,
      listingId,
      listingType,
      createdAt: new Date().toISOString(),
    });
    res.json({ success: true, saved: true, message: 'Opportunity saved to your portfolio' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getMySavedListings = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    if (getDBStatus()) {
      const saved = await SavedListing.find({ user: userId });
      res.json({ success: true, data: saved });
      return;
    }

    const saved = memoryStore.savedListings.filter((s) => s.user === userId);
    // Enrich with listing details
    const enriched = saved.map((s) => {
      let listingDetails: any = null;
      if (s.listingType === 'FranchiseListing') {
        listingDetails = memoryStore.franchises.find((f) => f._id === s.listingId);
      } else if (s.listingType === 'BusinessListing') {
        listingDetails = memoryStore.businessSales.find((b) => b._id === s.listingId);
      } else if (s.listingType === 'PartnershipListing') {
        listingDetails = memoryStore.partnerships.find((p) => p._id === s.listingId);
      }
      return { ...s, listing: listingDetails };
    });

    res.json({ success: true, data: enriched });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

