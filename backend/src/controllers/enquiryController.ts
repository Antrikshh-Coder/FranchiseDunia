import { Request, Response } from 'express';
import { Enquiry } from '../models/Enquiry.js';
import { FranchiseListing } from '../models/FranchiseListing.js';
import { BusinessListing } from '../models/BusinessListing.js';
import { PartnershipListing } from '../models/PartnershipListing.js';
import { getDBStatus } from '../config/db.js';
import { memoryStore } from '../utils/mockStore.js';
import { enquirySchema } from '../validators/authValidator.js';

export const createEnquiry = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Please log in to submit an enquiry.' });
      return;
    }

    const validated = enquirySchema.parse(req.body);

    if (getDBStatus()) {
      // Find listing owner
      let listingOwner: any = null;
      if (validated.listingType === 'FranchiseListing') {
        const item = await FranchiseListing.findById(validated.listingId);
        if (item) {
          listingOwner = item.owner;
          item.enquiriesCount += 1;
          await item.save();
        }
      } else if (validated.listingType === 'BusinessListing') {
        const item = await BusinessListing.findById(validated.listingId);
        if (item) {
          listingOwner = item.owner;
          item.enquiriesCount += 1;
          await item.save();
        }
      } else if (validated.listingType === 'PartnershipListing') {
        const item = await PartnershipListing.findById(validated.listingId);
        if (item) {
          listingOwner = item.owner;
          item.enquiriesCount += 1;
          await item.save();
        }
      }

      if (!listingOwner) {
        res.status(404).json({ success: false, message: 'Target listing not found' });
        return;
      }

      // Check duplicate in last 24h
      const duplicate = await Enquiry.findOne({
        listingId: validated.listingId,
        sender: userId,
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      });
      if (duplicate) {
        res.status(400).json({
          success: false,
          message: 'You have already submitted an enquiry for this listing within the last 24 hours. The owner will respond soon.',
        });
        return;
      }

      const enquiry = await Enquiry.create({
        listingId: validated.listingId,
        listingType: validated.listingType,
        listingTitle: validated.listingTitle,
        listingOwner,
        sender: userId,
        senderName: validated.senderName,
        senderEmail: validated.senderEmail,
        senderPhone: validated.senderPhone,
        budget: validated.budget,
        preferredLocation: validated.preferredLocation,
        message: validated.message,
        status: 'New',
        statusHistory: [
          {
            status: 'New',
            note: 'Enquiry submitted via FranchiseDunia Marketplace',
            updatedAt: new Date(),
            updatedBy: userId as any,
          },
        ],
      });

      res.status(201).json({
        success: true,
        message: 'Your enquiry has been securely forwarded to the business owner.',
        data: enquiry,
      });
      return;
    }

    // Memory Store
    let ownerId = 'usr_brand_003';
    if (validated.listingType === 'FranchiseListing') {
      const item = memoryStore.franchises.find((f) => f._id === validated.listingId);
      if (item) {
        ownerId = item.owner;
        item.enquiriesCount = (item.enquiriesCount || 0) + 1;
      }
    } else if (validated.listingType === 'BusinessListing') {
      const item = memoryStore.businessSales.find((b) => b._id === validated.listingId);
      if (item) {
        ownerId = item.owner;
        item.enquiriesCount = (item.enquiriesCount || 0) + 1;
      }
    } else if (validated.listingType === 'PartnershipListing') {
      const item = memoryStore.partnerships.find((p) => p._id === validated.listingId);
      if (item) {
        ownerId = item.owner;
        item.enquiriesCount = (item.enquiriesCount || 0) + 1;
      }
    }

    const newEnquiry = {
      _id: `enq_${Date.now()}`,
      listingId: validated.listingId,
      listingType: validated.listingType,
      listingTitle: validated.listingTitle,
      listingOwner: ownerId,
      sender: userId,
      senderName: validated.senderName,
      senderEmail: validated.senderEmail,
      senderPhone: validated.senderPhone,
      budget: validated.budget,
      preferredLocation: validated.preferredLocation,
      message: validated.message,
      status: 'New' as const,
      statusHistory: [
        {
          status: 'New' as const,
          note: 'Enquiry submitted via FranchiseDunia Marketplace',
          updatedAt: new Date(),
          updatedBy: userId,
        },
      ],
      createdAt: new Date().toISOString(),
    };

    memoryStore.enquiries.unshift(newEnquiry as any);

    res.status(201).json({
      success: true,
      message: 'Your enquiry has been securely forwarded to the business owner.',
      data: newEnquiry,
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getMySentEnquiries = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    if (getDBStatus()) {
      const list = await Enquiry.find({ sender: userId }).sort({ createdAt: -1 });
      res.json({ success: true, data: list });
      return;
    }

    const list = memoryStore.enquiries.filter((e) => e.sender === userId);
    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getReceivedEnquiries = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const isAdmin = req.user?.roles.includes('admin');
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    if (getDBStatus()) {
      const filter = isAdmin ? {} : { listingOwner: userId };
      const list = await Enquiry.find(filter).sort({ createdAt: -1 });
      res.json({ success: true, data: list });
      return;
    }

    const list = isAdmin
      ? memoryStore.enquiries
      : memoryStore.enquiries.filter((e) => e.listingOwner === userId);
    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateEnquiryStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;
    const userId = req.user?.userId;
    const isAdmin = req.user?.roles.includes('admin');

    const validStatuses = ['New', 'Contacted', 'In Discussion', 'Converted', 'Closed'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ success: false, message: 'Invalid status' });
      return;
    }

    if (getDBStatus()) {
      const enquiry = await Enquiry.findById(id);
      if (!enquiry) {
        res.status(404).json({ success: false, message: 'Enquiry not found' });
        return;
      }
      if (!isAdmin && enquiry.listingOwner.toString() !== userId) {
        res.status(403).json({ success: false, message: 'Unauthorized' });
        return;
      }

      enquiry.status = status;
      enquiry.statusHistory.push({
        status,
        note: note || `Status updated to ${status}`,
        updatedAt: new Date(),
        updatedBy: userId as any,
      });
      await enquiry.save();

      res.json({ success: true, message: 'Status updated', data: enquiry });
      return;
    }

    const index = memoryStore.enquiries.findIndex((e) => e._id === id);
    if (index === -1) {
      res.status(404).json({ success: false, message: 'Enquiry not found' });
      return;
    }

    if (!isAdmin && memoryStore.enquiries[index].listingOwner !== userId) {
      res.status(403).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const item = memoryStore.enquiries[index];
    item.status = status;
    item.statusHistory.push({
      status,
      note: note || `Status updated to ${status}`,
      updatedAt: new Date().toISOString(),
      updatedBy: userId as any,
    });

    res.json({ success: true, message: 'Status updated', data: item });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};
