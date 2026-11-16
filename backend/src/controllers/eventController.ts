import { Request, Response } from 'express';
import { Event } from '../models/Event.js';
import { getDBStatus } from '../config/db.js';
import { memoryStore } from '../utils/mockStore.js';

export const getEvents = async (req: Request, res: Response): Promise<void> => {
  try {
    const { q, city, eventType, organizer, status, page = '1', limit = '12' } = req.query;
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);

    if (getDBStatus()) {
      const filter: any = {};
      if (status) {
        filter.status = status;
      } else if (!organizer) {
        filter.status = 'published';
      }

      if (organizer) filter.organizer = organizer;
      if (city && city !== 'All') filter.city = { $regex: city as string, $options: 'i' };
      if (eventType && eventType !== 'All') filter.eventType = eventType;
      if (q) {
        filter.$or = [
          { title: { $regex: q as string, $options: 'i' } },
          { description: { $regex: q as string, $options: 'i' } },
          { venue: { $regex: q as string, $options: 'i' } },
        ];
      }

      const total = await Event.countDocuments(filter);
      const items = await Event.find(filter)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .sort({ startDate: 1 });

      res.json({
        success: true,
        data: items,
        pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
      });
      return;
    }

    let list = [...memoryStore.events];
    if (status) {
      list = list.filter((e) => e.status === status);
    } else if (!organizer) {
      list = list.filter((e) => e.status === 'published');
    }

    if (organizer) list = list.filter((e) => e.organizer === organizer);
    if (city && city !== 'All') list = list.filter((e) => e.city.toLowerCase().includes((city as string).toLowerCase()));
    if (eventType && eventType !== 'All') list = list.filter((e) => e.eventType === eventType);
    if (q) {
      const qStr = (q as string).toLowerCase();
      list = list.filter(
        (e) =>
          e.title.toLowerCase().includes(qStr) ||
          e.description.toLowerCase().includes(qStr) ||
          e.venue.toLowerCase().includes(qStr) ||
          e.city.toLowerCase().includes(qStr)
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

export const getEventById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    if (getDBStatus()) {
      const item = await Event.findOne({
        $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { slug: id }],
      });
      if (!item) {
        res.status(404).json({ success: false, message: 'Event not found' });
        return;
      }
      item.viewsCount += 1;
      await item.save();
      res.json({ success: true, data: item });
      return;
    }

    const item = memoryStore.events.find((e) => e._id === id || e.slug === id);
    if (!item) {
      res.status(404).json({ success: false, message: 'Event not found' });
      return;
    }
    item.viewsCount = (item.viewsCount || 0) + 1;
    res.json({ success: true, data: item });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createEvent = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const {
      title,
      description,
      eventType,
      startDate,
      endDate,
      venue,
      city,
      state,
      isVirtual,
      registrationUrl,
      ticketPrice,
      bannerImage,
      participatingBrands,
    } = req.body;

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '') + '-' + Date.now().toString().slice(-4);

    if (getDBStatus()) {
      const newEvent = await Event.create({
        organizer: userId,
        organizerName: req.user?.name || 'Organizer',
        title,
        slug,
        description,
        eventType: eventType || 'Exhibition',
        startDate: new Date(startDate || Date.now() + 10 * 86400000),
        endDate: new Date(endDate || Date.now() + 12 * 86400000),
        venue: venue || 'Exhibition Hall',
        city: city || 'Mumbai',
        state: state || 'Maharashtra',
        isVirtual: !!isVirtual,
        registrationUrl: registrationUrl || 'https://franchisedunia.com/events/register',
        ticketPrice: ticketPrice || { isFree: true, amount: 0, currency: 'INR' },
        bannerImage: bannerImage || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000',
        participatingBrands: participatingBrands || [],
        status: 'pending',
      });
      res.status(201).json({ success: true, message: 'Event submitted for review', data: newEvent });
      return;
    }

    const newEvent = {
      _id: `evt_${Date.now()}`,
      organizer: userId,
      organizerName: req.user?.name || 'Organizer',
      title,
      slug,
      description,
      eventType: eventType || ('Exhibition' as const),
      startDate: new Date(startDate || Date.now() + 10 * 86400000).toISOString(),
      endDate: new Date(endDate || Date.now() + 12 * 86400000).toISOString(),
      venue: venue || 'Exhibition Hall',
      city: city || 'Mumbai',
      state: state || 'Maharashtra',
      isVirtual: !!isVirtual,
      registrationUrl: registrationUrl || 'https://franchisedunia.com/events/register',
      ticketPrice: ticketPrice || { isFree: true, amount: 0, currency: 'INR' },
      bannerImage: bannerImage || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000',
      participatingBrands: participatingBrands || [],
      status: 'pending' as const,
      featured: false,
      viewsCount: 1,
      createdAt: new Date().toISOString(),
    };

    memoryStore.events.unshift(newEvent);
    res.status(201).json({ success: true, message: 'Event submitted for review', data: newEvent });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

