const Event = require('../models/Event');
const { expirePaymentHolds } = require('../utils/paymentGateway');
const { normalizeSlotDate, buildEventSlots, slotDateKey } = require('../utils/eventSlots');
const { ensureSeatTypes, sortSeatTypes } = require('../utils/seatTypes');

exports.getEvents = async (req, res) => {
    try {
        await expirePaymentHolds();
        const filters = {};
        if (req.query.category && req.query.category !== 'All') {
            filters.category = req.query.category;
        }
        if (req.query.search && String(req.query.search).trim()) {
            const regex = { $regex: String(req.query.search).trim(), $options: 'i' };
            filters.$or = [
                { title: regex },
                { location: regex },
                { category: regex },
                { description: regex }
            ];
        }
        if (req.query.priceType === 'free') {
            filters.ticketPrice = 0;
        } else if (req.query.priceType === 'paid') {
            filters.ticketPrice = { $gt: 0 };
        }

        const events = await Event.find(filters)
            .populate('createdBy', 'name email')
            .sort({ date: 1 });
        res.json(events.map((event) => ensureSeatTypes(event)));
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

exports.getEventById = async (req, res) => {
    try {
        await expirePaymentHolds();
        const event = await Event.findById(req.params.id).populate('createdBy', 'name email');
        if (!event) return res.status(404).json({ message: 'Event not found' });
        res.json(ensureSeatTypes(event));
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

const parseAndValidateSeatTypes = (seatTypes, ticketPrice, totalSeats) => {
    const seatTypeList = Array.isArray(seatTypes) && seatTypes.length
        ? seatTypes
        : [{ name: 'General', price: Number(ticketPrice) || 0, totalSeats: Number(totalSeats) || 1 }];

    const normalizedSeatTypes = seatTypeList
        .map((seatType) => ({
            name: String(seatType.name || 'General').trim(),
            price: Number(seatType.price),
            totalSeats: Number(seatType.totalSeats) || 1
        }))
        .filter((seatType) => seatType.name && seatType.totalSeats > 0);

    if (!normalizedSeatTypes.length) {
        return { error: 'Add at least one valid seat type' };
    }
    if (normalizedSeatTypes.some((seatType) => !Number.isFinite(seatType.price) || seatType.price < 0)) {
        return { error: 'Enter a valid price for every seat type' };
    }
    if (new Set(normalizedSeatTypes.map((seatType) => seatType.name.toLowerCase())).size !== normalizedSeatTypes.length) {
        return { error: 'Seat type names must be unique' };
    }

    const orderedSeatTypes = sortSeatTypes(normalizedSeatTypes);
    const seatCapacity = orderedSeatTypes.reduce((sum, seatType) => sum + seatType.totalSeats, 0);
    if (!Number.isInteger(seatCapacity) || seatCapacity < 1) {
        return { error: 'Enter valid seat counts for all seat types' };
    }

    return { orderedSeatTypes, seatCapacity };
};

exports.createEvent = async (req, res) => {
    try {
        const {
            title, description, date, endDate, startTime, endTime,
            repeatEveryDays, location, category, totalSeats, ticketPrice, image, seatTypes
        } = req.body;

        if (!String(title || '').trim() || !String(description || '').trim() || !String(location || '').trim() || !String(category || '').trim()) {
            return res.status(400).json({ message: 'Title, description, location, and category are required' });
        }

        const { error: seatError, orderedSeatTypes, seatCapacity } = parseAndValidateSeatTypes(seatTypes, ticketPrice, totalSeats);
        if (seatError) return res.status(400).json({ message: seatError });

        const intervalDays = Number(repeatEveryDays || 2);
        const startSlotDate = normalizeSlotDate(date);
        const lastSlotDate = normalizeSlotDate(endDate || date);
        if (!startSlotDate || !lastSlotDate || startSlotDate > lastSlotDate) {
            return res.status(400).json({ message: 'Choose a valid first and last event date' });
        }
        if (![2, 4].includes(intervalDays)) {
            return res.status(400).json({ message: 'Choose a repeat interval of 2 or 4 days' });
        }
        const safeStartTime = startTime || '18:00';
        const safeEndTime = endTime || '21:00';
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(safeStartTime) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(safeEndTime)) {
            return res.status(400).json({ message: 'Enter a valid event start and end time' });
        }

        const slots = buildEventSlots({
            startDate: startSlotDate,
            endDate: lastSlotDate,
            repeatEveryDays: intervalDays,
            startTime: safeStartTime,
            endTime: safeEndTime,
            totalSeats: seatCapacity
        });
        if (!slots) return res.status(400).json({ message: 'The date range is invalid or creates more than 100 event dates' });

        const event = await Event.create({
            title: String(title).trim(),
            description: String(description).trim(),
            date: slots[0].date,
            endDate: lastSlotDate,
            startTime: safeStartTime,
            endTime: safeEndTime,
            repeatEveryDays: intervalDays,
            slots,
            location: String(location).trim(),
            category: String(category).trim(),
            totalSeats: seatCapacity,
            availableSeats: slots[0].availableSeats,
            ticketPrice: Number(ticketPrice) >= 0 && ticketPrice !== '' && ticketPrice !== undefined
                ? Number(ticketPrice)
                : orderedSeatTypes[orderedSeatTypes.length - 1]?.price || 0,
            seatTypes: orderedSeatTypes,
            image: image ? String(image).trim() : '',
            createdBy: req.user.id
        });
        res.status(201).json(event);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

exports.updateEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ message: 'Event not found' });

        const {
            title, description, location, category, image, ticketPrice,
            totalSeats, seatTypes, date, endDate, startTime, endTime, repeatEveryDays
        } = req.body;

        if (title !== undefined) {
            if (!String(title).trim()) return res.status(400).json({ message: 'Title cannot be empty' });
            event.title = String(title).trim();
        }
        if (description !== undefined) {
            if (!String(description).trim()) return res.status(400).json({ message: 'Description cannot be empty' });
            event.description = String(description).trim();
        }
        if (location !== undefined) {
            if (!String(location).trim()) return res.status(400).json({ message: 'Location cannot be empty' });
            event.location = String(location).trim();
        }
        if (category !== undefined) {
            if (!String(category).trim()) return res.status(400).json({ message: 'Category cannot be empty' });
            event.category = String(category).trim();
        }
        if (image !== undefined) {
            event.image = String(image).trim();
        }

        const prevTotalSeats = event.totalSeats;
        let nextTotalSeats = prevTotalSeats;

        if (seatTypes !== undefined || totalSeats !== undefined) {
            const { error: seatError, orderedSeatTypes, seatCapacity } = parseAndValidateSeatTypes(
                seatTypes !== undefined ? seatTypes : event.seatTypes,
                ticketPrice !== undefined ? ticketPrice : event.ticketPrice,
                totalSeats !== undefined ? totalSeats : event.totalSeats
            );
            if (seatError) return res.status(400).json({ message: seatError });

            const bookedOnMain = Math.max(0, prevTotalSeats - event.availableSeats);
            if (seatCapacity < bookedOnMain) {
                return res.status(400).json({ message: `Total seats cannot be less than already booked seats (${bookedOnMain})` });
            }

            event.seatTypes = orderedSeatTypes;
            event.totalSeats = seatCapacity;
            nextTotalSeats = seatCapacity;
            event.availableSeats = Math.max(0, seatCapacity - bookedOnMain);
            event.ticketPrice = ticketPrice !== undefined && ticketPrice !== ''
                ? Number(ticketPrice)
                : orderedSeatTypes[orderedSeatTypes.length - 1]?.price ?? event.ticketPrice;
        } else if (ticketPrice !== undefined) {
            const parsedPrice = Number(ticketPrice);
            if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
                return res.status(400).json({ message: 'Enter a valid ticket price' });
            }
            event.ticketPrice = parsedPrice;
        }

        if (date !== undefined || endDate !== undefined || startTime !== undefined || endTime !== undefined || repeatEveryDays !== undefined) {
            const startSlotDate = normalizeSlotDate(date || event.date);
            const lastSlotDate = normalizeSlotDate(endDate || event.endDate || startSlotDate);
            const intervalDays = Number(repeatEveryDays || event.repeatEveryDays || 2);
            const safeStartTime = startTime || event.startTime || '18:00';
            const safeEndTime = endTime || event.endTime || '21:00';

            if (!startSlotDate || !lastSlotDate || startSlotDate > lastSlotDate) {
                return res.status(400).json({ message: 'Choose a valid first and last event date' });
            }
            if (![2, 4].includes(intervalDays)) {
                return res.status(400).json({ message: 'Choose a repeat interval of 2 or 4 days' });
            }
            if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(safeStartTime) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(safeEndTime)) {
                return res.status(400).json({ message: 'Enter a valid event start and end time' });
            }

            const existingSlotsByKey = new Map(
                (event.slots || []).map((slot) => [slotDateKey(slot.date), slot])
            );
            const rebuiltSlots = buildEventSlots({
                startDate: startSlotDate,
                endDate: lastSlotDate,
                repeatEveryDays: intervalDays,
                startTime: safeStartTime,
                endTime: safeEndTime,
                totalSeats: nextTotalSeats
            });
            if (!rebuiltSlots) {
                return res.status(400).json({ message: 'The date range is invalid or creates more than 100 event dates' });
            }

            event.slots = rebuiltSlots.map((slot) => {
                const existing = existingSlotsByKey.get(slotDateKey(slot.date));
                if (existing) {
                    const bookedInSlot = Math.max(0, prevTotalSeats - existing.availableSeats);
                    return {
                        ...slot,
                        availableSeats: Math.max(0, nextTotalSeats - bookedInSlot)
                    };
                }
                return slot;
            });
            event.date = event.slots[0].date;
            event.endDate = lastSlotDate;
            event.startTime = safeStartTime;
            event.endTime = safeEndTime;
            event.repeatEveryDays = intervalDays;
            event.availableSeats = event.slots[0].availableSeats;
        } else if (event.slots?.length) {
            event.slots = event.slots.map((slot) => {
                const bookedInSlot = Math.max(0, prevTotalSeats - slot.availableSeats);
                return {
                    date: slot.date,
                    startTime: slot.startTime,
                    endTime: slot.endTime,
                    availableSeats: Math.max(0, nextTotalSeats - bookedInSlot)
                };
            });
            event.availableSeats = event.slots[0].availableSeats;
        }

        await event.save();
        res.json(ensureSeatTypes(event));
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

exports.deleteEvent = async (req, res) => {
    try {
        const event = await Event.findByIdAndDelete(req.params.id);
        if (!event) return res.status(404).json({ message: 'Event not found' });
        res.json({ message: 'Event deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};
