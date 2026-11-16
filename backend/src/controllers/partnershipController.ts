import { Request, Response } from 'express';
import { PartnershipListing } from '../models/PartnershipListing.js';
import { getDBStatus } from '../config/db.js';
import { memoryStore } from '../utils/mockStore.js';

export const getPartnerships = async (req: Request, res: Response): Promise<void> => {
  try {
    const { q, type, industry, city, owner, status, page = '1', limit = '12' } = req.query;
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);

    if (getDBStatus()) {
      const filter: any = {};
      if (status) {
        filter.status = status;
      } else if (!owner) {
        filter.status = 'published';
      }

      if (owner) filter.owner = owner;
      if (type && type !== 'All') filter.partnershipType = type;
      if (industry && industry !== 'All') filter.industry = industry;
      if (city) filter['location.city'] = { $regex: city as string, $options: 'i' };
      if (q) {
        filter.$or = [
          { title: { $regex: q as string, $options: 'i' } },
          { offeringDescription: { $regex: q as string, $options: 'i' } },
          { objectives: { $regex: q as string, $options: 'i' } },
        ];
      }

      const total = await PartnershipListing.countDocuments(filter);
      const items = await PartnershipListing.find(filter)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .sort({ featured: -1, createdAt: -1 });

      res.json({
        success: true,
        data: items,
        pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
      });
      return;
    }

    let list = [...memoryStore.partnerships];
    if (status) {
      list = list.filter((p) => p.status === status);
    } else if (!owner) {
      list = list.filter((p) => p.status === 'published');
    }

    if (owner) list = list.filter((p) => p.owner === owner);
    if (type && type !== 'All') list = list.filter((p) => p.partnershipType === type);
    if (industry && industry !== 'All') list = list.filter((p) => p.industry.toLowerCase() === (industry as string).toLowerCase());
    if (city) list = list.filter((p) => p.location.city.toLowerCase().includes((city as string).toLowerCase()));
    if (q) {
      const qStr = (q as string).toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(qStr) ||
          p.offeringDescription.toLowerCase().includes(qStr) ||
          p.objectives.toLowerCase().includes(qStr)
      );
    }

    const total = list.length;
    const paginated = list.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    res.json({
      success: true,
      data: paginated,
      pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) || 1 },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getPartnershipById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    if (getDBStatus()) {
      const item = await PartnershipListing.findById(id);
      if (!item) {
        res.status(404).json({ success: false, message: 'Partnership listing not found' });
        return;
      }
      item.viewsCount += 1;
      await item.save();
      res.json({ success: true, data: item });
      return;
    }

    const item = memoryStore.partnerships.find((p) => p._id === id);
    if (!item) {
      res.status(404).json({ success: false, message: 'Partnership listing not found' });
      return;
    }
    item.viewsCount = (item.viewsCount || 0) + 1;
    res.json({ success: true, data: item });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createPartnership = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const {
      title,
      partnershipType,
      industry,
      location,
      requiredContribution,
      capitalRequired,
      offeringDescription,
      objectives,
      targetPartnerProfile,
    } = req.body;

    if (getDBStatus()) {
      const newListing = await PartnershipListing.create({
        owner: userId,
        title,
        partnershipType: partnershipType || 'Joint Venture',
        industry,
        location: location || { city: 'Bengaluru', state: 'Karnataka' },
        requiredContribution,
        capitalRequired: Number(capitalRequired) || 0,
        offeringDescription,
        objectives,
        targetPartnerProfile,
        status: 'pending',
      });
      res.status(201).json({ success: true, message: 'Partnership proposal submitted for admin review', data: newListing });
      return;
    }

    const newListing = {
      _id: `prt_${Date.now()}`,
      owner: userId,
      title,
      partnershipType: partnershipType || ('Joint Venture' as const),
      industry,
      location: location || { city: 'Bengaluru', state: 'Karnataka' },
      requiredContribution,
      capitalRequired: Number(capitalRequired) || 0,
      offeringDescription,
      objectives,
      targetPartnerProfile,
      status: 'pending' as const,
      viewsCount: 1,
      enquiriesCount: 0,
      featured: false,
      createdAt: new Date().toISOString(),
    };

    memoryStore.partnerships.unshift(newListing);
    res.status(201).json({ success: true, message: 'Partnership proposal submitted for admin review', data: newListing });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

