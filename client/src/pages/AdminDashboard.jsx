import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCalendarAlt, FaCheckCircle, FaClock, FaEdit, FaMoneyBillWave, FaPlus, FaTimesCircle, FaTrash } from 'react-icons/fa';
import { FiBarChart2, FiCalendar, FiList, FiSearch } from 'react-icons/fi';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../utils/axios';
import { formatBookingSlot } from '../utils/eventSlot';

const emptyEventForm = {
    title: '', description: '', date: '', endDate: '', startTime: '18:00', endTime: '21:00', repeatEveryDays: '2',
    location: '', category: '', totalSeats: '', ticketPrice: '', image: '', seatTypes: [{ name: 'Regular', price: '', totalSeats: '' }]
};

const toDateInput = (value) => {
    if (!value) return '';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
};

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const { showToast } = useToast();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState('overview');
    const [events, setEvents] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [analytics, setAnalytics] = useState({
        totalEvents: 0,
        totalBookings: 0,
        pendingBookings: 0,
        confirmedBookings: 0,
        rejectedBookings: 0,
        cancelledBookings: 0,
        totalRevenue: 0,
        paidClients: 0
    });
    const [loading, setLoading] = useState(true);

    const [showEventForm, setShowEventForm] = useState(false);
    const [editingEventId, setEditingEventId] = useState(null);
    const [formData, setFormData] = useState(emptyEventForm);
    const [submittingEvent, setSubmittingEvent] = useState(false);

    const [eventSearch, setEventSearch] = useState('');
    const [bookingSearch, setBookingSearch] = useState('');
    const [bookingStatusFilter, setBookingStatusFilter] = useState('all');

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/login');
            return;
        }
        fetchData();
    }, [user, navigate]);

    const fetchData = async () => {
        try {
            const [eventsRes, bookingsRes, analyticsRes] = await Promise.all([
                api.get('/events'),
                api.get('/bookings/my'),
                api.get('/bookings/analytics')
            ]);
            setEvents(eventsRes.data);
            setBookings(bookingsRes.data);
            setAnalytics(analyticsRes.data);
        } catch (error) {
            showToast(error.response?.data?.message || 'Error loading admin dashboard data', 'error');
        } finally {
            setLoading(false);
        }
    };

    const updateSeatType = (index, field, value) => {
        setFormData((current) => ({
            ...current,
            seatTypes: current.seatTypes.map((seatType, seatTypeIndex) =>
                seatTypeIndex === index ? { ...seatType, [field]: value } : seatType
            )
        }));
    };

    const addSeatType = () => {
        setFormData((current) => ({
            ...current,
            seatTypes: [...current.seatTypes, { name: '', price: '', totalSeats: '' }]
        }));
    };

    const removeSeatType = (index) => {
        setFormData((current) => ({
            ...current,
            seatTypes: current.seatTypes.length > 1
                ? current.seatTypes.filter((_, seatTypeIndex) => seatTypeIndex !== index)
                : [{ name: 'Regular', price: '', totalSeats: '' }]
        }));
    };

    const openCreateForm = () => {
        setEditingEventId(null);
        setFormData(emptyEventForm);
        setShowEventForm(true);
        setActiveTab('events');
    };

    const openEditForm = (event) => {
        setEditingEventId(event._id);
        setFormData({
            title: event.title || '',
            description: event.description || '',
            date: toDateInput(event.date),
            endDate: toDateInput(event.endDate || event.date),
            startTime: event.startTime || '18:00',
            endTime: event.endTime || '21:00',
            repeatEveryDays: String(event.repeatEveryDays || 2),
            location: event.location || '',
            category: event.category || '',
            totalSeats: String(event.totalSeats || ''),
            ticketPrice: String(event.ticketPrice ?? ''),
            image: event.image || '',
            seatTypes: event.seatTypes?.length
                ? event.seatTypes.map((st) => ({ name: st.name, price: String(st.price), totalSeats: String(st.totalSeats) }))
                : [{ name: 'Regular', price: String(event.ticketPrice ?? 0), totalSeats: String(event.totalSeats || 1) }]
        });
        setShowEventForm(true);
        setActiveTab('events');
    };

    const handleSaveEvent = async (e) => {
        e.preventDefault();
        setSubmittingEvent(true);
        try {
            const seatTypes = formData.seatTypes
                .map((seatType) => ({
                    name: seatType.name.trim(),
                    price: Number(seatType.price) || 0,
                    totalSeats: Number(seatType.totalSeats) || 0
                }))
                .filter((seatType) => seatType.name && seatType.totalSeats > 0);

            const payload = {
                ...formData,
                ticketPrice: Number(formData.ticketPrice) || 0,
                totalSeats: Number(formData.totalSeats) || 0,
                seatTypes: seatTypes.length
                    ? seatTypes
                    : [{ name: 'General', price: Number(formData.ticketPrice) || 0, totalSeats: Number(formData.totalSeats) || 1 }]
            };

            if (editingEventId) {
                await api.put(`/events/${editingEventId}`, payload);
                showToast('Event updated successfully!', 'success');
            } else {
                await api.post('/events', payload);
                showToast('Event created successfully!', 'success');
            }

            setShowEventForm(false);
            setEditingEventId(null);
            setFormData(emptyEventForm);
            await fetchData();
        } catch (error) {
            showToast(error.response?.data?.message || 'Error saving event', 'error');
        } finally {
            setSubmittingEvent(false);
        }
    };

    const handleDeleteEvent = async (id) => {
        if (!window.confirm('Are you sure you want to delete this event?')) return;
        try {
            await api.delete(`/events/${id}`);
            showToast('Event deleted successfully.', 'success');
            await fetchData();
        } catch (error) {
            showToast(error.response?.data?.message || 'Error deleting event', 'error');
        }
    };

    const handleConfirmBooking = async (id, paymentStatus) => {
        try {
            await api.put(`/bookings/${id}/confirm`, { paymentStatus });
            showToast(`Booking confirmed (${paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}).`, 'success');
            await fetchData();
        } catch (error) {
            showToast(error.response?.data?.message || 'Error confirming booking', 'error');
        }
    };

    const handleRejectBooking = async (id) => {
        if (!window.confirm('Reject this booking request and restore seats?')) return;
        try {
            await api.put(`/bookings/${id}/reject`);
            showToast('Booking rejected and seats restored.', 'info');
            await fetchData();
        } catch (error) {
            showToast(error.response?.data?.message || 'Error rejecting booking', 'error');
        }
    };

    const handleUpdatePaymentStatus = async (id, nextPaymentStatus) => {
        try {
            await api.put(`/bookings/${id}/payment`, { paymentStatus: nextPaymentStatus });
            showToast(`Payment marked as ${nextPaymentStatus === 'paid' ? 'Paid' : 'Not Paid'}.`, 'success');
            await fetchData();
        } catch (error) {
            showToast(error.response?.data?.message || 'Error updating payment status', 'error');
        }
    };

    const filteredEvents = events.filter((event) => {
        if (!eventSearch.trim()) return true;
        const q = eventSearch.trim().toLowerCase();
        return [event.title, event.category, event.location].some((v) => v?.toLowerCase().includes(q));
    });

    const filteredBookings = bookings.filter((booking) => {
        if (bookingStatusFilter !== 'all' && booking.status !== bookingStatusFilter) return false;
        if (!bookingSearch.trim()) return true;
        const q = bookingSearch.trim().toLowerCase();
        return [
            booking.eventId?.title,
            booking.userId?.name,
            booking.userId?.email,
            booking.status
        ].some((v) => v?.toLowerCase().includes(q));
    });

    if (loading) {
        return (
            <div className="mx-auto max-w-7xl animate-pulse space-y-6 py-6">
                <div className="h-28 rounded-2xl bg-slate-200" />
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-28 rounded-2xl bg-slate-200" />)}
                </div>
                <div className="h-96 rounded-2xl bg-slate-200" />
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-7xl py-4">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
                {/* Responsive Sidebar Navigation */}
                <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-6 lg:self-start">
                    <div className="mb-4 border-b border-slate-100 pb-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">Admin Console</p>
                        <p className="mt-1 truncate text-sm font-bold text-slate-900">{user?.name}</p>
                    </div>
                    <nav className="flex flex-row gap-1.5 overflow-x-auto lg:flex-col" aria-label="Admin navigation">
                        {[
                            { id: 'overview', label: 'Analytics Overview', icon: FiBarChart2 },
                            { id: 'events', label: `Manage Events (${events.length})`, icon: FiCalendar },
                            { id: 'bookings', label: `Bookings (${analytics.pendingBookings} pending)`, icon: FiList }
                        ].map((item) => {
                            const Icon = item.icon;
                            const isActive = activeTab === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => setActiveTab(item.id)}
                                    className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                                        isActive
                                            ? 'bg-slate-900 text-white shadow-sm'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                    }`}
                                >
                                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                                    <span>{item.label}</span>
                                </button>
                            );
                        })}
                    </nav>
                    <button
                        type="button"
                        onClick={openCreateForm}
                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800"
                    >
                        <FaPlus aria-hidden="true" /> New Event
                    </button>
                </aside>

                {/* Main Workspace */}
                <div className="min-w-0 space-y-6">
                    {/* Header */}
                    <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-teal-950 p-6 text-white shadow-lg sm:flex-row sm:items-center sm:p-7">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-300">Eventora Control Center</p>
                            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Admin Dashboard</h1>
                            <p className="mt-1 text-sm text-slate-300">Monitor analytics, manage events, and approve booking requests.</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                if (showEventForm) {
                                    setShowEventForm(false);
                                    setEditingEventId(null);
                                } else {
                                    openCreateForm();
                                }
                            }}
                            className="shrink-0 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-slate-900 shadow transition hover:bg-teal-50"
                        >
                            {showEventForm ? 'Close Event Form' : '+ Create New Event'}
                        </button>
                    </div>

                    {/* 4 Analytics KPI Cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Events</p>
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"><FaCalendarAlt aria-hidden="true" /></span>
                            </div>
                            <h3 className="mt-3 text-3xl font-black text-slate-900">{analytics.totalEvents}</h3>
                            <p className="mt-1 text-xs text-slate-500">Active listed events</p>
                        </div>
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Pending Bookings</p>
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600"><FaClock aria-hidden="true" /></span>
                            </div>
                            <h3 className="mt-3 text-3xl font-black text-amber-600">{analytics.pendingBookings}</h3>
                            <p className="mt-1 text-xs text-slate-500">Awaiting admin review</p>
                        </div>
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Confirmed Bookings</p>
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><FaCheckCircle aria-hidden="true" /></span>
                            </div>
                            <h3 className="mt-3 text-3xl font-black text-emerald-600">{analytics.confirmedBookings}</h3>
                            <p className="mt-1 text-xs text-slate-500">{analytics.rejectedBookings} rejected · {analytics.cancelledBookings} cancelled</p>
                        </div>
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Revenue</p>
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700"><FaMoneyBillWave aria-hidden="true" /></span>
                            </div>
                            <h3 className="mt-3 text-3xl font-black text-teal-700">₹{analytics.totalRevenue}</h3>
                            <p className="mt-1 text-xs text-slate-500">{analytics.paidClients} paid clients</p>
                        </div>
                    </div>

                    {/* Create / Edit Event Form */}
                    {showEventForm && (
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                            <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
                                <h2 className="text-xl font-bold text-slate-900">
                                    {editingEventId ? 'Edit Event' : 'Create New Event'}
                                </h2>
                                <button
                                    type="button"
                                    onClick={() => { setShowEventForm(false); setEditingEventId(null); }}
                                    className="text-sm font-semibold text-slate-500 hover:text-slate-800"
                                >
                                    Cancel
                                </button>
                            </div>
                            <form onSubmit={handleSaveEvent} className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                <input required type="text" placeholder="Event Title" className="rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-teal-600 focus:outline-none" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
                                <input required type="text" placeholder="Category (e.g., Technology, Music)" className="rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-teal-600 focus:outline-none" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} />
                                <label className="grid gap-1 text-xs font-bold uppercase tracking-wider text-slate-600">
                                    First date
                                    <input required type="date" className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-normal text-slate-900 focus:border-teal-600 focus:outline-none" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} />
                                </label>
                                <label className="grid gap-1 text-xs font-bold uppercase tracking-wider text-slate-600">
                                    Last date
                                    <input required type="date" min={formData.date} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-normal text-slate-900 focus:border-teal-600 focus:outline-none" value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} />
                                </label>
                                <label className="grid gap-1 text-xs font-bold uppercase tracking-wider text-slate-600">
                                    Starts at
                                    <input required type="time" className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-normal text-slate-900 focus:border-teal-600 focus:outline-none" value={formData.startTime} onChange={(e) => setFormData({ ...formData, startTime: e.target.value })} />
                                </label>
                                <label className="grid gap-1 text-xs font-bold uppercase tracking-wider text-slate-600">
                                    Ends at
                                    <input required type="time" className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-normal text-slate-900 focus:border-teal-600 focus:outline-none" value={formData.endTime} onChange={(e) => setFormData({ ...formData, endTime: e.target.value })} />
                                </label>
                                <label className="grid gap-1 text-xs font-bold uppercase tracking-wider text-slate-600">
                                    Repeat every
                                    <select className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-normal text-slate-900 focus:border-teal-600 focus:outline-none" value={formData.repeatEveryDays} onChange={(e) => setFormData({ ...formData, repeatEveryDays: e.target.value })}>
                                        <option value="2">2 days</option>
                                        <option value="4">4 days</option>
                                    </select>
                                </label>
                                <input required type="text" placeholder="Location" className="self-end rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-teal-600 focus:outline-none" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
                                <input type="number" placeholder="Total Seats (auto-calculated from seat types)" className="rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-teal-600 focus:outline-none" value={formData.totalSeats} onChange={(e) => setFormData({ ...formData, totalSeats: e.target.value })} />
                                <input type="number" min="0" placeholder="Default Ticket Price (₹)" className="rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-teal-600 focus:outline-none" value={formData.ticketPrice} onChange={(e) => setFormData({ ...formData, ticketPrice: e.target.value })} />

                                <div className="md:col-span-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
                                    <div className="mb-3 flex items-center justify-between">
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">Seat Types</h3>
                                        <button type="button" onClick={addSeatType} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50">+ Add type</button>
                                    </div>
                                    <div className="space-y-2.5">
                                        {formData.seatTypes.map((seatType, index) => (
                                            <div key={`seat-type-${index}`} className="grid grid-cols-1 gap-2.5 md:grid-cols-[1.2fr_1fr_1fr_auto]">
                                                <input type="text" placeholder="Seat type name" value={seatType.name} onChange={(e) => updateSeatType(index, 'name', e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
                                                <input required type="number" min="0" placeholder="Price (₹)" value={seatType.price} onChange={(e) => updateSeatType(index, 'price', e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
                                                <input required type="number" min="1" placeholder="Seats" value={seatType.totalSeats} onChange={(e) => updateSeatType(index, 'totalSeats', e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
                                                <button type="button" onClick={() => removeSeatType(index)} className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100">Remove</button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="md:col-span-2">
                                    <input type="url" placeholder="Image URL (https://...)" className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-teal-600 focus:outline-none" value={formData.image} onChange={(e) => setFormData({ ...formData, image: e.target.value })} />
                                </div>

                                <textarea required placeholder="Event Description" className="h-28 rounded-xl border border-slate-300 px-4 py-3 text-sm md:col-span-2 focus:border-teal-600 focus:outline-none" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
                                <button type="submit" disabled={submittingEvent} className="md:col-span-2 rounded-xl bg-slate-900 py-3 text-sm font-bold text-white shadow-md transition hover:bg-black disabled:opacity-60">
                                    {submittingEvent ? 'Saving...' : editingEventId ? 'Save Event Changes' : 'Publish Event'}
                                </button>
                            </form>
                        </div>
                    )}

                    {/* Events & Bookings Sections */}
                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                        {/* Events Section */}
                        {(activeTab === 'overview' || activeTab === 'events') && (
                            <section className={`flex flex-col ${activeTab === 'events' ? 'xl:col-span-2' : ''}`}>
                                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                        All Events <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-700">{filteredEvents.length}</span>
                                    </h2>
                                    <div className="relative w-full sm:w-56">
                                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                                        <input
                                            type="search"
                                            placeholder="Search events..."
                                            value={eventSearch}
                                            onChange={(e) => setEventSearch(e.target.value)}
                                            className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-9 pr-3 text-xs focus:border-teal-600 focus:outline-none"
                                        />
                                    </div>
                                </div>
                                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                    <ul className="max-h-[600px] divide-y divide-slate-100 overflow-y-auto">
                                        {filteredEvents.length === 0 ? (
                                            <li className="p-8 text-center text-sm text-slate-500">No events found.</li>
                                        ) : (
                                            filteredEvents.map((event) => (
                                                <li key={event._id} className="flex flex-col justify-between gap-4 p-4 transition hover:bg-slate-50 sm:flex-row sm:items-center">
                                                    <div className="min-w-0">
                                                        <h3 className="truncate font-bold text-slate-900">{event.title}</h3>
                                                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                                                            <span>{new Date(event.date).toLocaleDateString()}</span>
                                                            <span>· {event.category}</span>
                                                            <span className={`font-semibold ${event.availableSeats > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                                                                {event.availableSeats}/{event.totalSeats} seats
                                                            </span>
                                                            <span className="font-semibold text-slate-700">{event.ticketPrice === 0 ? 'Free' : `₹${event.ticketPrice}`}</span>
                                                        </div>
                                                    </div>
                                                    <div className="flex shrink-0 items-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditForm(event)}
                                                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
                                                        >
                                                            <FaEdit aria-hidden="true" /> Edit
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDeleteEvent(event._id)}
                                                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-600 hover:text-white"
                                                        >
                                                            <FaTrash aria-hidden="true" /> Delete
                                                        </button>
                                                    </div>
                                                </li>
                                            ))
                                        )}
                                    </ul>
                                </div>
                            </section>
                        )}

                        {/* Bookings Section */}
                        {(activeTab === 'overview' || activeTab === 'bookings') && (
                            <section className={`flex flex-col ${activeTab === 'bookings' ? 'xl:col-span-2' : ''}`}>
                                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                        Booking Requests <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">{filteredBookings.length}</span>
                                    </h2>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <div className="relative">
                                            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                                            <input
                                                type="search"
                                                placeholder="Search user or event..."
                                                value={bookingSearch}
                                                onChange={(e) => setBookingSearch(e.target.value)}
                                                className="w-44 rounded-lg border border-slate-300 bg-white py-1.5 pl-9 pr-3 text-xs focus:border-teal-600 focus:outline-none"
                                            />
                                        </div>
                                        <select
                                            value={bookingStatusFilter}
                                            onChange={(e) => setBookingStatusFilter(e.target.value)}
                                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                                        >
                                            <option value="all">All statuses</option>
                                            <option value="pending">Pending</option>
                                            <option value="confirmed">Confirmed</option>
                                            <option value="rejected">Rejected</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                    <ul className="max-h-[600px] divide-y divide-slate-100 overflow-y-auto">
                                        {filteredBookings.length === 0 ? (
                                            <li className="p-8 text-center text-sm text-slate-500">No bookings match your filter.</li>
                                        ) : (
                                            filteredBookings.map((booking) => (
                                                <li
                                                    key={booking._id}
                                                    className={`border-l-4 p-5 transition hover:bg-slate-50 ${
                                                        booking.status === 'pending'
                                                            ? 'border-l-amber-400'
                                                            : booking.status === 'confirmed'
                                                                ? 'border-l-emerald-500'
                                                                : booking.status === 'rejected'
                                                                    ? 'border-l-rose-500'
                                                                    : 'border-l-red-400'
                                                    }`}
                                                >
                                                    <div className="mb-3 flex items-start justify-between gap-3">
                                                        <div className="min-w-0">
                                                            <h3 className="truncate font-bold text-slate-900">{booking.eventId?.title || 'Deleted Event'}</h3>
                                                            <p className="text-xs text-slate-500">
                                                                {booking.userId?.name || 'User'} ({booking.userId?.email || 'N/A'})
                                                            </p>
                                                        </div>
                                                        <div className="flex shrink-0 flex-col items-end gap-1">
                                                            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                                                                booking.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' :
                                                                booking.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                                                booking.status === 'rejected' ? 'bg-rose-100 text-rose-700' :
                                                                'bg-red-100 text-red-700'
                                                            }`}>
                                                                {booking.status}
                                                            </span>
                                                            {booking.status !== 'cancelled' && booking.status !== 'rejected' && (
                                                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${
                                                                    booking.paymentStatus === 'paid' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-200 text-slate-700'
                                                                }`}>
                                                                    {booking.paymentStatus.replace('_', ' ')}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="mb-3 grid grid-cols-2 gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs text-slate-700">
                                                        <div><span className="font-bold text-slate-500">Amount:</span> {booking.amount === 0 ? 'Free' : `₹${booking.amount}`}</div>
                                                        <div><span className="font-bold text-slate-500">Seats:</span> {booking.selectedSeats?.length ? booking.selectedSeats.join(', ') : booking.selectedSeat || 'N/A'}</div>
                                                        <div className="col-span-2"><span className="font-bold text-slate-500">Slot:</span> {formatBookingSlot(booking)}</div>
                                                    </div>

                                                    {/* Pending Actions */}
                                                    {booking.status === 'pending' && booking.paymentMethod === 'razorpay' && (
                                                        <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs">
                                                            <span className="font-semibold text-amber-900">Awaiting online payment</span>
                                                            <button type="button" onClick={() => handleRejectBooking(booking._id)} className="rounded-md border border-red-200 bg-white px-3 py-1 font-bold text-red-700 hover:bg-red-50">
                                                                Reject
                                                            </button>
                                                        </div>
                                                    )}

                                                    {booking.status === 'pending' && booking.paymentMethod !== 'razorpay' && (
                                                        <div className="flex flex-wrap gap-2">
                                                            <button type="button" onClick={() => handleConfirmBooking(booking._id, 'paid')} className="flex-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-600 hover:text-white">
                                                                ✓ Approve Paid
                                                            </button>
                                                            <button type="button" onClick={() => handleConfirmBooking(booking._id, 'not_paid')} className="flex-1 rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-800 hover:text-white">
                                                                ✓ Approve Unpaid
                                                            </button>
                                                            <button type="button" onClick={() => handleRejectBooking(booking._id)} className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-600 hover:text-white">
                                                                <FaTimesCircle aria-hidden="true" /> Reject
                                                            </button>
                                                        </div>
                                                    )}

                                                    {/* Manual Payment Status Toggle for Confirmed Bookings */}
                                                    {booking.status === 'confirmed' && booking.amount > 0 && (
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleUpdatePaymentStatus(booking._id, booking.paymentStatus === 'paid' ? 'not_paid' : 'paid')}
                                                                className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-600 hover:text-white"
                                                            >
                                                                {booking.paymentStatus === 'paid' ? 'Mark as Not Paid' : 'Mark as Paid'}
                                                            </button>
                                                        </div>
                                                    )}
                                                </li>
                                            ))
                                        )}
                                    </ul>
                                </div>
                            </section>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
