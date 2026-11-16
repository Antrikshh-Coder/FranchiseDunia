import { Request, Response } from 'express';
import { User } from '../models/User.js';
import { Brand } from '../models/Brand.js';
import { FranchiseListing } from '../models/FranchiseListing.js';
import { BusinessListing } from '../models/BusinessListing.js';
import { PartnershipListing } from '../models/PartnershipListing.js';
import { Event } from '../models/Event.js';
import { Enquiry } from '../models/Enquiry.js';
import { AuditLog } from '../models/AuditLog.js';
import { getDBStatus } from '../config/db.js';
import { memoryStore } from '../utils/mockStore.js';

export const getOverviewStats = async (_req: Request, res: Response): Promise<void> => {
  try {
    if (getDBStatus()) {
      const [usersCount, brandsCount, franchiseCount, businessCount, eventCount, enquiriesCount, pendingFranchise, pendingBusiness] =
        await Promise.all([
          User.countDocuments(),
          Brand.countDocuments(),
          FranchiseListing.countDocuments({ status: 'published' }),
          BusinessListing.countDocuments({ status: 'published' }),
          Event.countDocuments({ status: 'published' }),
          Enquiry.countDocuments(),
          FranchiseListing.countDocuments({ status: 'pending' }),
          BusinessListing.countDocuments({ status: 'pending' }),
        ]);

      res.json({
        success: true,
        data: {
          totalUsers: usersCount,
          totalBrands: brandsCount,
          activeOpportunities: franchiseCount + businessCount,
          totalEnquiries: enquiriesCount,
          publishedEvents: eventCount,
          pendingApprovals: pendingFranchise + pendingBusiness,
        },
      });
      return;
    }

    const totalUsers = memoryStore.users.length;
    const totalBrands = memoryStore.brands.length;
    const activeOpportunities =
      memoryStore.franchises.filter((f) => f.status === 'published').length +
      memoryStore.businessSales.filter((b) => b.status === 'published').length;
    const totalEnquiries = memoryStore.enquiries.length;
    const publishedEvents = memoryStore.events.filter((e) => e.status === 'published').length;
    const pendingApprovals =
      memoryStore.franchises.filter((f) => f.status === 'pending').length +
      memoryStore.businessSales.filter((b) => b.status === 'pending').length +
      memoryStore.partnerships.filter((p) => p.status === 'pending').length;

    res.json({
      success: true,
      data: {
        totalUsers,
        totalBrands,
        activeOpportunities,
        totalEnquiries,
        publishedEvents,
        pendingApprovals,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getPendingListings = async (_req: Request, res: Response): Promise<void> => {
  try {
    if (getDBStatus()) {
      const [franchises, businesses, partnerships, events] = await Promise.all([
        FranchiseListing.find({ status: 'pending' }).populate('brand'),
        BusinessListing.find({ status: 'pending' }),
        PartnershipListing.find({ status: 'pending' }),
        Event.find({ status: 'pending' }),
      ]);
      res.json({
        success: true,
        data: {
          franchises,
          businesses,
          partnerships,
          events,
        },
      });
      return;
    }

    const franchises = memoryStore.franchises.filter((f) => f.status === 'pending');
    const businesses = memoryStore.businessSales.filter((b) => b.status === 'pending');
    const partnerships = memoryStore.partnerships.filter((p) => p.status === 'pending');
    const events = memoryStore.events.filter((e) => e.status === 'pending');

    res.json({
      success: true,
      data: { franchises, businesses, partnerships, events },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateListingApproval = async (req: Request, res: Response): Promise<void> => {
  try {
    const { type, id } = req.params;
    const { action, reason } = req.body; // action: 'approve' | 'reject' | 'changes_requested'
    const adminId = req.user?.userId;
    const adminName = req.user?.name || 'Administrator';

    const newStatus =
      action === 'approve' ? 'published' : action === 'reject' ? 'rejected' : 'changes_requested';

    if (getDBStatus()) {
      let targetItem: any = null;
      if (type === 'franchise') {
        targetItem = await FranchiseListing.findById(id);
      } else if (type === 'business') {
        targetItem = await BusinessListing.findById(id);
      } else if (type === 'partnership') {
        targetItem = await PartnershipListing.findById(id);
      } else if (type === 'event') {
        targetItem = await Event.findById(id);
      }

      if (!targetItem) {
        res.status(404).json({ success: false, message: 'Listing target not found' });
        return;
      }

      targetItem.status = newStatus;
      if (reason) targetItem.rejectionReason = reason;
      await targetItem.save();

      await AuditLog.create({
        admin: adminId,
        adminName,
        action: `LISTING_${action.toUpperCase()}`,
        targetType: type,
        targetId: id,
        details: { action, newStatus, reason },
      });

      res.json({ success: true, message: `Listing marked as ${newStatus}`, data: targetItem });
      return;
    }

    // Memory Store
    let item: any = null;
    if (type === 'franchise') item = memoryStore.franchises.find((f) => f._id === id);
    else if (type === 'business') item = memoryStore.businessSales.find((b) => b._id === id);
    else if (type === 'partnership') item = memoryStore.partnerships.find((p) => p._id === id);
    else if (type === 'event') item = memoryStore.events.find((e) => e._id === id);

    if (!item) {
      res.status(404).json({ success: false, message: 'Listing target not found' });
      return;
    }

    item.status = newStatus;
    if (reason) item.rejectionReason = reason;

    memoryStore.auditLogs.unshift({
      _id: `log_${Date.now()}`,
      admin: adminId || 'usr_admin_001',
      adminName,
      action: `LISTING_${action.toUpperCase()}`,
      targetType: type,
      targetId: id,
      details: { action, newStatus, reason },
      createdAt: new Date().toISOString(),
    });

    res.json({ success: true, message: `Listing marked as ${newStatus}`, data: item });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const verifyBrand = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body; // 'verified' | 'rejected'
    const adminName = req.user?.name || 'Administrator';

    if (getDBStatus()) {
      const brand = await Brand.findById(id);
      if (!brand) {
        res.status(404).json({ success: false, message: 'Brand not found' });
        return;
      }
      brand.verificationStatus = status;
      await brand.save();

      await AuditLog.create({
        admin: req.user?.userId,
        adminName,
        action: `BRAND_${status.toUpperCase()}`,
        targetType: 'Brand',
        targetId: id,
        details: { brandName: brand.name, notes },
      });

      res.json({ success: true, message: `Brand verification status set to ${status}`, data: brand });
      return;
    }

    const brand = memoryStore.brands.find((b) => b._id === id);
    if (!brand) {
      res.status(404).json({ success: false, message: 'Brand not found' });
      return;
    }

    brand.verificationStatus = status;
    memoryStore.auditLogs.unshift({
      _id: `log_${Date.now()}`,
      admin: req.user?.userId || 'usr_admin_001',
      adminName,
      action: `BRAND_${status.toUpperCase()}`,
      targetType: 'Brand',
      targetId: id,
      details: { brandName: brand.name, notes },
      createdAt: new Date().toISOString(),
    });

    res.json({ success: true, message: `Brand verification status set to ${status}`, data: brand });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getUsersList = async (req: Request, res: Response): Promise<void> => {
  try {
    const { q, role } = req.query;

    if (getDBStatus()) {
      const filter: any = {};
      if (role && role !== 'All') filter.roles = role;
      if (q) {
        filter.$or = [
          { name: { $regex: q as string, $options: 'i' } },
          { email: { $regex: q as string, $options: 'i' } },
        ];
      }
      const users = await User.find(filter).select('-passwordHash').sort({ createdAt: -1 });
      res.json({ success: true, data: users });
      return;
    }

    let list = [...memoryStore.users];
    if (role && role !== 'All') list = list.filter((u) => u.roles.includes(role as any));
    if (q) {
      const qStr = (q as string).toLowerCase();
      list = list.filter((u) => u.name.toLowerCase().includes(qStr) || u.email.toLowerCase().includes(qStr));
    }
    const safe = list.map(({ passwordHash: _, ...u }) => u);
    res.json({ success: true, data: safe });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleUserStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'active' | 'suspended'

    if (getDBStatus()) {
      const user = await User.findById(id);
      if (!user) {
        res.status(404).json({ success: false, message: 'User not found' });
        return;
      }
      user.status = status;
      await user.save();
      res.json({ success: true, message: `User status set to ${status}` });
      return;
    }

    const user = memoryStore.users.find((u) => u._id === id);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }
    user.status = status;
    res.json({ success: true, message: `User status set to ${status}` });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getAuditLogs = async (_req: Request, res: Response): Promise<void> => {
  try {
    if (getDBStatus()) {
      const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(50);
      res.json({ success: true, data: logs });
      return;
    }
    res.json({ success: true, data: memoryStore.auditLogs.slice(0, 50) });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

