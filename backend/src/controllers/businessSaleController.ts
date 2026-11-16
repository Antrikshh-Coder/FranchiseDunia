import { Request, Response } from 'express';
import { BusinessListing } from '../models/BusinessListing.js';
import { getDBStatus } from '../config/db.js';
import { memoryStore } from '../utils/mockStore.js';

export const getBusinessSales = async (req: Request, res: Response): Promise<void> => {
  try {
    const { q, industry, city, maxPrice, owner, status, page = '1', limit = '12' } = req.query;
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
      if (industry && industry !== 'All') filter.industry = industry;
      if (city) filter['location.city'] = { $regex: city as string, $options: 'i' };
      if (maxPrice) filter.askingPrice = { $lte: Number(maxPrice) };
      if (q) {
        filter.$or = [
          { title: { $regex: q as string, $options: 'i' } },
          { description: { $regex: q as string, $options: 'i' } },
          { industry: { $regex: q as string, $options: 'i' } },
        ];
      }

      const total = await BusinessListing.countDocuments(filter);
      const items = await BusinessListing.find(filter)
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

    // Memory Store
    let list = [...memoryStore.businessSales];
    if (status) {
      list = list.filter((b) => b.status === status);
    } else if (!owner) {
      list = list.filter((b) => b.status === 'published');
    }

    if (owner) list = list.filter((b) => b.owner === owner);
    if (industry && industry !== 'All') {
      list = list.filter((b) => b.industry.toLowerCase() === (industry as string).toLowerCase());
    }
    if (city) {
      list = list.filter((b) => b.location.city.toLowerCase().includes((city as string).toLowerCase()));
    }
    if (maxPrice) {
      list = list.filter((b) => b.askingPrice <= Number(maxPrice));
    }
    if (q) {
      const qStr = (q as string).toLowerCase();
      list = list.filter(
        (b) =>
          b.title.toLowerCase().includes(qStr) ||
          b.description.toLowerCase().includes(qStr) ||
          b.industry.toLowerCase().includes(qStr) ||
          b.location.city.toLowerCase().includes(qStr)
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

export const getBusinessSaleById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    if (getDBStatus()) {
      const item = await BusinessListing.findById(id);
      if (!item) {
        res.status(404).json({ success: false, message: 'Business listing not found' });
        return;
      }
      item.viewsCount += 1;
      await item.save();
      res.json({ success: true, data: item });
      return;
    }

    const item = memoryStore.businessSales.find((b) => b._id === id);
    if (!item) {
      res.status(404).json({ success: false, message: 'Business listing not found' });
      return;
    }
    item.viewsCount = (item.viewsCount || 0) + 1;
    res.json({ success: true, data: item });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createBusinessSale = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const {
      title,
      businessName,
      isConfidential,
      confidentialLabel,
      industry,
      location,
      askingPrice,
      annualRevenue,
      netProfit,
      inventoryIncluded,
      businessAgeYears,
      reasonForSale,
      description,
      assetsDescription,
      employeesCount,
      images,
    } = req.body;

    if (getDBStatus()) {
      const newListing = await BusinessListing.create({
        owner: userId,
        title,
        businessName: businessName || title,
        isConfidential: !!isConfidential,
        confidentialLabel: confidentialLabel || 'Established Enterprise',
        industry,
        location: location || { city: 'Mumbai', state: 'Maharashtra' },
        askingPrice: Number(askingPrice),
        annualRevenue: annualRevenue ? Number(annualRevenue) : undefined,
        netProfit: netProfit ? Number(netProfit) : undefined,
        inventoryIncluded: inventoryIncluded !== false,
        businessAgeYears: Number(businessAgeYears) || 3,
        reasonForSale,
        description,
        assetsDescription,
        employeesCount: Number(employeesCount) || 5,
        status: 'pending',
        images: images || ['https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800'],
      });

      res.status(201).json({ success: true, message: 'Business listing submitted for admin review', data: newListing });
      return;
    }

    const newListing = {
      _id: `bus_${Date.now()}`,
      owner: userId,
      title,
      businessName: businessName || title,
      isConfidential: !!isConfidential,
      confidentialLabel: confidentialLabel || 'Established Enterprise',
      industry,
      location: location || { city: 'Mumbai', state: 'Maharashtra' },
      askingPrice: Number(askingPrice),
      annualRevenue: annualRevenue ? Number(annualRevenue) : 5000000,
      netProfit: netProfit ? Number(netProfit) : 1200000,
      inventoryIncluded: inventoryIncluded !== false,
      businessAgeYears: Number(businessAgeYears) || 3,
      reasonForSale,
      description,
      assetsDescription: assetsDescription || '',
      employeesCount: Number(employeesCount) || 5,
      status: 'pending' as const,
      images: images?.length ? images : ['https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800'],
      viewsCount: 1,
      enquiriesCount: 0,
      featured: false,
      createdAt: new Date().toISOString(),
    };

    memoryStore.businessSales.unshift(newListing);
    res.status(201).json({ success: true, message: 'Business listing submitted for admin review', data: newListing });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateBusinessSale = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;
    const isAdmin = req.user?.roles.includes('admin');

    if (getDBStatus()) {
      const listing = await BusinessListing.findById(id);
      if (!listing) {
        res.status(404).json({ success: false, message: 'Listing not found' });
        return;
      }
      if (!isAdmin && listing.owner.toString() !== userId) {
        res.status(403).json({ success: false, message: 'Unauthorized' });
        return;
      }
      Object.assign(listing, req.body);
      await listing.save();
      res.json({ success: true, message: 'Listing updated', data: listing });
      return;
    }

    const index = memoryStore.businessSales.findIndex((b) => b._id === id);
    if (index === -1) {
      res.status(404).json({ success: false, message: 'Listing not found' });
      return;
    }
    if (!isAdmin && memoryStore.businessSales[index].owner !== userId) {
      res.status(403).json({ success: false, message: 'Unauthorized' });
      return;
    }

    memoryStore.businessSales[index] = { ...memoryStore.businessSales[index], ...req.body };
    res.json({ success: true, message: 'Listing updated', data: memoryStore.businessSales[index] });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

