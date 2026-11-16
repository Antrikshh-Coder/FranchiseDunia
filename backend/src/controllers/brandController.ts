import { Request, Response } from 'express';
import { Brand } from '../models/Brand.js';
import { getDBStatus } from '../config/db.js';
import { memoryStore } from '../utils/mockStore.js';

export const getBrands = async (req: Request, res: Response): Promise<void> => {
  try {
    const { q, industry, featured, page = '1', limit = '12' } = req.query;
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);

    if (getDBStatus()) {
      const filter: any = {};
      if (featured === 'true') filter.featured = true;
      if (industry && industry !== 'All') filter.industry = industry;
      if (q) {
        filter.$or = [
          { name: { $regex: q as string, $options: 'i' } },
          { description: { $regex: q as string, $options: 'i' } },
        ];
      }

      const total = await Brand.countDocuments(filter);
      const items = await Brand.find(filter)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .sort({ featured: -1, name: 1 });

      res.json({
        success: true,
        data: items,
        pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
      });
      return;
    }

    let list = [...memoryStore.brands];
    if (featured === 'true') list = list.filter((b) => b.featured);
    if (industry && industry !== 'All') list = list.filter((b) => b.industry.toLowerCase() === (industry as string).toLowerCase());
    if (q) {
      const qStr = (q as string).toLowerCase();
      list = list.filter((b) => b.name.toLowerCase().includes(qStr) || b.description.toLowerCase().includes(qStr));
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

export const getBrandBySlug = async (req: Request, res: Response): Promise<void> => {
  try {
    const { slug } = req.params;

    if (getDBStatus()) {
      const brand = await Brand.findOne({
        $or: [{ slug }, { _id: slug.match(/^[0-9a-fA-F]{24}$/) ? slug : null }],
      });
      if (!brand) {
        res.status(404).json({ success: false, message: 'Brand not found' });
        return;
      }
      res.json({ success: true, data: brand });
      return;
    }

    const brand = memoryStore.brands.find((b) => b.slug === slug || b._id === slug);
    if (!brand) {
      res.status(404).json({ success: false, message: 'Brand not found' });
      return;
    }
    res.json({ success: true, data: brand });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

