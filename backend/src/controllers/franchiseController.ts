import { Request, Response } from 'express';
import { FranchiseListing } from '../models/FranchiseListing.js';
import { getDBStatus } from '../config/db.js';
import { memoryStore } from '../utils/mockStore.js';

export const getFranchises = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      q,
      industry,
      location,
      minInvestment,
      maxInvestment,
      businessModel,
      featured,
      owner,
      status,
      page = '1',
      limit = '12',
    } = req.query;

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
      if (featured === 'true') filter.featured = true;
      if (industry && industry !== 'All') filter.industry = industry;
      if (businessModel) filter.businessModel = businessModel;
      if (minInvestment || maxInvestment) {
        filter['investmentRange.min'] = {};
        if (minInvestment) filter['investmentRange.min'].$gte = Number(minInvestment);
        if (maxInvestment) filter['investmentRange.min'].$lte = Number(maxInvestment);
      }
      if (location) {
        filter.availableLocations = { $regex: location as string, $options: 'i' };
      }
      if (q) {
        filter.$or = [
          { title: { $regex: q as string, $options: 'i' } },
          { description: { $regex: q as string, $options: 'i' } },
          { industry: { $regex: q as string, $options: 'i' } },
        ];
      }

      const total = await FranchiseListing.countDocuments(filter);
      const items = await FranchiseListing.find(filter)
        .populate('brand')
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .sort({ featured: -1, createdAt: -1 });

      res.json({
        success: true,
        data: items,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum),
        },
      });
      return;
    }

    // Memory store fallback
    let list = [...memoryStore.franchises];
    if (status) {
      list = list.filter((f) => f.status === status);
    } else if (!owner) {
      list = list.filter((f) => f.status === 'published');
    }

    if (owner) {
      list = list.filter((f) => f.owner === owner);
    }
    if (featured === 'true') {
      list = list.filter((f) => f.featured);
    }
    if (industry && industry !== 'All') {
      list = list.filter((f) => f.industry.toLowerCase() === (industry as string).toLowerCase());
    }
    if (businessModel) {
      list = list.filter((f) => f.businessModel === businessModel);
    }
    if (minInvestment) {
      list = list.filter((f) => f.investmentRange.max >= Number(minInvestment));
    }
    if (maxInvestment) {
      list = list.filter((f) => f.investmentRange.min <= Number(maxInvestment));
    }
    if (location) {
      const locStr = (location as string).toLowerCase();
      list = list.filter((f) => f.availableLocations.some((loc) => loc.toLowerCase().includes(locStr)));
    }
    if (q) {
      const qStr = (q as string).toLowerCase();
      list = list.filter(
        (f) =>
          f.title.toLowerCase().includes(qStr) ||
          f.description.toLowerCase().includes(qStr) ||
          f.industry.toLowerCase().includes(qStr)
      );
    }

    // Populate brand
    const populated = list.map((item) => {
      const brandObj = memoryStore.brands.find((b) => b._id === item.brand);
      return { ...item, brand: brandObj || item.brand };
    });

    const total = populated.length;
    const paginated = populated.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    res.json({
      success: true,
      data: paginated,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getFranchiseById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    if (getDBStatus()) {
      const item = await FranchiseListing.findOne({
        $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { slug: id }],
      }).populate('brand');
      if (!item) {
        res.status(404).json({ success: false, message: 'Franchise opportunity not found' });
        return;
      }
      item.viewsCount += 1;
      await item.save();
      res.json({ success: true, data: item });
      return;
    }

    const item = memoryStore.franchises.find((f) => f._id === id || f.slug === id);
    if (!item) {
      res.status(404).json({ success: false, message: 'Franchise opportunity not found' });
      return;
    }
    item.viewsCount = (item.viewsCount || 0) + 1;
    const brandObj = memoryStore.brands.find((b) => b._id === item.brand);

    res.json({ success: true, data: { ...item, brand: brandObj || item.brand } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createFranchise = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const {
      title,
      industry,
      category,
      description,
      investmentRange,
      franchiseFee,
      royaltyPercentage,
      spaceRequired,
      businessModel,
      availableLocations,
      supportProvided,
      expectedRoiMonths,
      images,
      brandId,
    } = req.body;

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '') + '-' + Date.now().toString().slice(-4);

    if (getDBStatus()) {
      const newListing = await FranchiseListing.create({
        brand: brandId || (await FranchiseListing.findOne({ owner: userId }).select('brand'))?.brand,
        owner: userId,
        title,
        slug,
        industry,
        category: category || industry,
        description,
        investmentRange: investmentRange || { min: 1000000, max: 2500000, currency: 'INR' },
        franchiseFee: franchiseFee || 250000,
        royaltyPercentage: royaltyPercentage || 5,
        spaceRequired: spaceRequired || { minSqft: 200, maxSqft: 600 },
        businessModel: businessModel || 'FOFO',
        availableLocations: availableLocations || ['Pan India'],
        supportProvided: supportProvided || ['Training', 'Marketing Support'],
        expectedRoiMonths: expectedRoiMonths || 18,
        status: 'pending',
        images: images || ['https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800'],
        verificationScope: ['Under Admin Review'],
      });

      res.status(201).json({ success: true, message: 'Franchise listing submitted for admin approval', data: newListing });
      return;
    }

    // Memory Store
    const brand = memoryStore.brands.find((b) => b.owner === userId) || memoryStore.brands[0];
    const newListing = {
      _id: `frn_${Date.now()}`,
      brand: brandId || brand._id,
      owner: userId,
      title,
      slug,
      industry,
      category: category || industry,
      description,
      investmentRange: investmentRange || { min: 1000000, max: 2500000, currency: 'INR' },
      franchiseFee: franchiseFee || 250000,
      royaltyPercentage: royaltyPercentage || 5,
      spaceRequired: spaceRequired || { minSqft: 200, maxSqft: 600 },
      businessModel: businessModel || 'FOFO',
      availableLocations: Array.isArray(availableLocations) ? availableLocations : ['Pan India'],
      supportProvided: Array.isArray(supportProvided) ? supportProvided : ['Training', 'Marketing Support'],
      expectedRoiMonths: expectedRoiMonths || 18,
      status: 'pending' as const,
      images: images?.length ? images : ['https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800'],
      documents: [],
      featured: false,
      viewsCount: 1,
      enquiriesCount: 0,
      verificationScope: ['Under Admin Verification'],
      createdAt: new Date().toISOString(),
    };

    memoryStore.franchises.unshift(newListing);
    res.status(201).json({ success: true, message: 'Franchise listing submitted for admin review', data: newListing });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateFranchise = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;
    const isAdmin = req.user?.roles.includes('admin');

    if (getDBStatus()) {
      const listing = await FranchiseListing.findById(id);
      if (!listing) {
        res.status(404).json({ success: false, message: 'Listing not found' });
        return;
      }
      if (!isAdmin && listing.owner.toString() !== userId) {
        res.status(403).json({ success: false, message: 'Unauthorized to modify this listing' });
        return;
      }
      Object.assign(listing, req.body);
      await listing.save();
      res.json({ success: true, message: 'Listing updated successfully', data: listing });
      return;
    }

    const index = memoryStore.franchises.findIndex((f) => f._id === id);
    if (index === -1) {
      res.status(404).json({ success: false, message: 'Listing not found' });
      return;
    }
    if (!isAdmin && memoryStore.franchises[index].owner !== userId) {
      res.status(403).json({ success: false, message: 'Unauthorized to modify this listing' });
      return;
    }

    memoryStore.franchises[index] = { ...memoryStore.franchises[index], ...req.body };
    res.json({ success: true, message: 'Listing updated successfully', data: memoryStore.franchises[index] });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteFranchise = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;
    const isAdmin = req.user?.roles.includes('admin');

    if (getDBStatus()) {
      const listing = await FranchiseListing.findById(id);
      if (!listing) {
        res.status(404).json({ success: false, message: 'Listing not found' });
        return;
      }
      if (!isAdmin && listing.owner.toString() !== userId) {
        res.status(403).json({ success: false, message: 'Unauthorized' });
        return;
      }
      if (!isAdmin && listing.status !== 'draft') {
        res.status(400).json({ success: false, message: 'Only draft listings can be permanently deleted' });
        return;
      }
      await listing.deleteOne();
      res.json({ success: true, message: 'Listing deleted' });
      return;
    }

    const index = memoryStore.franchises.findIndex((f) => f._id === id);
    if (index === -1) {
      res.status(404).json({ success: false, message: 'Listing not found' });
      return;
    }
    const item = memoryStore.franchises[index];
    if (!isAdmin && item.owner !== userId) {
      res.status(403).json({ success: false, message: 'Unauthorized' });
      return;
    }
    if (!isAdmin && item.status !== 'draft') {
      res.status(400).json({ success: false, message: 'Only draft listings can be permanently deleted' });
      return;
    }
    memoryStore.franchises.splice(index, 1);
    res.json({ success: true, message: 'Listing deleted' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

