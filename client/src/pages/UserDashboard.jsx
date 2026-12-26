import React, { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaCalendarAlt, FaChair, FaCheckCircle, FaClock, FaMapMarkerAlt, FaTicketAlt } from 'react-icons/fa';
import { FiChevronRight, FiCompass, FiGrid, FiSearch, FiUser } from 'react-icons/fi';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/axios';
import { formatBookingSlot } from '../utils/eventSlot';

const UserDashboard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchText, setSearchText] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All categories');

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        fetchDashboardData();
    }, [user, navigate]);

    const fetchDashboardData = async () => {
        setLoading(true);
        setError('');
        try {
            const [eventsRes, bookingsRes] = await Promise.all([
                api.get('/events'),
                api.get('/bookings/my')
            ]);
            setEvents(eventsRes.data);
            setBookings(bookingsRes.data);
        } catch {
            setError('Could not load dashboard data. Please try again shortly.');
        } finally {
            setLoading(false);
        }
    };

    const categories = [...new Set(events.map((event) => event.category).filter(Boolean))].sort();
    const normalizedSearch = searchText.trim().toLowerCase();
    const filteredEvents = events.filter((event) => {
        const matchesCategory = selectedCategory === 'All categories' || event.category === selectedCategory;
        const searchableText = [event.title, event.category, event.location, event.description]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
        return matchesCategory && searchableText.includes(normalizedSearch);
    });

    const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;
    const pendingCount = bookings.filter((b) => b.status === 'pending').length;
    const totalSpent = bookings
        .filter((b) => b.status === 'confirmed' && b.paymentStatus === 'paid')
        .reduce((sum, b) => sum + (Number(b.amount) || 0), 0);
    const recentBookings = bookings.slice(0, 3);

    return (
        <div className="mx-auto max-w-7xl py-4">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
                {/* Responsive Sidebar */}
                <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-6 lg:self-start">
                    <div className="mb-4 flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-700 text-lg font-bold text-white">
                            {user?.name?.charAt(0)?.toUpperCase() || 'E'}
                        </div>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-slate-900">{user?.name}</p>
                            <p className="truncate text-xs text-slate-500">{user?.email}</p>
                        </div>
                    </div>
                    <nav className="flex flex-row gap-1.5 overflow-x-auto lg:flex-col" aria-label="User dashboard navigation">
                        <a
                            href="#discover-events"
                            className="flex shrink-0 items-center gap-2.5 rounded-xl bg-teal-50 px-3.5 py-2.5 text-sm font-bold text-teal-900"
                        >
                            <FiCompass className="h-4 w-4" aria-hidden="true" /> Discover Events
                        </a>
                        <Link
                            to="/my-bookings"
                            className="flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                        >
                            <FaTicketAlt className="h-4 w-4" aria-hidden="true" /> My Bookings
                        </Link>
                        <Link
                            to="/profile"
                            className="flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                        >
                            <FiUser className="h-4 w-4" aria-hidden="true" /> Profile & Security
                        </Link>
                    </nav>
                </aside>

                {/* Main Content */}
                <div className="min-w-0 space-y-8">
                    {/* Hero Banner */}
                    <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 via-slate-800 to-teal-950 p-6 text-white shadow-lg sm:flex-row sm:items-center sm:justify-between sm:p-8">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-300">Member Dashboard</p>
                            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Welcome back, {user?.name}!</h1>
                            <p className="mt-1 text-sm text-slate-300">Track your reservations and discover upcoming experiences.</p>
                        </div>
                        <Link
                            to="/my-bookings"
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-slate-900 shadow transition hover:bg-teal-50"
                        >
                            <FiGrid aria-hidden="true" /> View My Bookings
                        </Link>
                    </div>

                    {/* Personal KPI Cards */}
                    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Bookings</p>
                            <p className="mt-2 text-2xl font-black text-slate-900">{bookings.length}</p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Confirmed</p>
                            <p className="mt-2 flex items-center gap-2 text-2xl font-black text-emerald-600">
                                {confirmedCount} <FaCheckCircle className="text-base" aria-hidden="true" />
                            </p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Pending</p>
                            <p className="mt-2 flex items-center gap-2 text-2xl font-black text-amber-600">
                                {pendingCount} <FaClock className="text-base" aria-hidden="true" />
                            </p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Paid</p>
                            <p className="mt-2 text-2xl font-black text-teal-700">₹{totalSpent}</p>
                        </div>
                    </div>

                    {/* Recent Bookings Preview */}
                    {recentBookings.length > 0 && (
                        <section aria-label="Recent bookings" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="text-lg font-bold text-slate-900">Recent Bookings</h2>
                                <Link to="/my-bookings" className="text-xs font-bold text-teal-700 hover:underline">View all →</Link>
                            </div>
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                                {recentBookings.map((booking) => (
                                    <div key={booking._id} className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                                        <div className="flex items-start justify-between gap-2">
                                            <p className="line-clamp-1 text-sm font-bold text-slate-900">{booking.eventId?.title || 'Event'}</p>
                                            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${
                                                booking.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' :
                                                booking.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                                booking.status === 'rejected' ? 'bg-rose-100 text-rose-700' :
                                                'bg-red-100 text-red-700'
                                            }`}>{booking.status}</span>
                                        </div>
                                        <p className="mt-1.5 text-xs text-slate-500">{formatBookingSlot(booking)}</p>
                                        <p className="mt-1 text-xs font-semibold text-slate-700">
                                            Seats: {booking.selectedSeats?.length ? booking.selectedSeats.join(', ') : booking.selectedSeat || 'N/A'} · {booking.amount === 0 ? 'Free' : `₹${booking.amount}`}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Discover Events */}
                    <section id="discover-events" className="scroll-mt-24">
                        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">Find your next plan</p>
                                <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">Explore events</h2>
                            </div>
                            <p className="text-sm font-semibold text-slate-500">{filteredEvents.length} {filteredEvents.length === 1 ? 'event' : 'events'}</p>
                        </div>

                        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
                            <form
                                role="search"
                                onSubmit={(submitEvent) => submitEvent.preventDefault()}
                                className="flex min-w-0 flex-1 items-center overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-100"
                            >
                                <FiSearch className="ml-4 shrink-0 text-slate-400" aria-hidden="true" />
                                <label htmlFor="dashboard-event-search" className="sr-only">Search events, categories, or venues</label>
                                <input
                                    id="dashboard-event-search"
                                    type="search"
                                    value={searchText}
                                    onChange={(inputEvent) => setSearchText(inputEvent.target.value)}
                                    placeholder="Search event, city, or category"
                                    className="min-w-0 flex-1 border-0 px-3 py-3 text-sm text-slate-900 outline-none focus:ring-0"
                                />
                            </form>
                            <label className="sr-only" htmlFor="dashboard-event-category">Filter by category</label>
                            <select
                                id="dashboard-event-category"
                                value={selectedCategory}
                                onChange={(inputEvent) => setSelectedCategory(inputEvent.target.value)}
                                className="min-h-12 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100 sm:w-56"
                            >
                                <option>All categories</option>
                                {categories.map((category) => <option key={category}>{category}</option>)}
                            </select>
                        </div>

                        {loading ? (
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                                {Array.from({ length: 6 }).map((_, index) => (
                                    <div key={index} className="h-72 animate-pulse rounded-xl border border-slate-200 bg-white p-4">
                                        <div className="h-36 w-full rounded-lg bg-slate-200" />
                                        <div className="mt-4 h-5 w-3/4 rounded bg-slate-200" />
                                        <div className="mt-2 h-4 w-1/2 rounded bg-slate-200" />
                                    </div>
                                ))}
                            </div>
                        ) : error ? (
                            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-6 text-center text-sm text-red-700">{error}</div>
                        ) : filteredEvents.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
                                <p className="font-semibold text-slate-700">No events found. Try a different search or category.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                                {filteredEvents.map((event) => (
                                    <article key={event._id} className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-teal-300 hover:shadow-lg">
                                        <Link to={`/events/${event._id}`} className="relative block aspect-[16/9] overflow-hidden bg-slate-100" aria-label={`View ${event.title}`}>
                                            {event.image ? (
                                                <img src={event.image} alt={event.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                                            ) : (
                                                <div className="flex h-full items-center justify-center bg-slate-200 text-sm font-bold uppercase tracking-wider text-slate-500">{event.category || 'Event'}</div>
                                            )}
                                            <span className="absolute right-3 top-3 rounded-md bg-white px-3 py-1 text-xs font-extrabold text-slate-900 shadow">{event.ticketPrice === 0 ? 'Free' : `₹${event.ticketPrice}`}</span>
                                            <span className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/85 to-transparent px-4 pb-3 pt-12 text-base font-bold text-white">{event.title}</span>
                                        </Link>
                                        <div className="flex flex-1 flex-col p-4">
                                            <div className="mb-3 flex items-center justify-between">
                                                <span className="text-xs font-bold uppercase tracking-wider text-teal-800">{event.category || 'Event'}</span>
                                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                                                    <FaChair className="text-teal-700" aria-hidden="true" /> {event.availableSeats} left
                                                </span>
                                            </div>
                                            <div className="space-y-1.5 text-sm text-slate-600">
                                                <p className="flex items-center gap-2"><FaCalendarAlt className="shrink-0 text-teal-700" aria-hidden="true" />{new Date(event.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                                                <p className="flex items-start gap-2"><FaMapMarkerAlt className="mt-0.5 shrink-0 text-rose-600" aria-hidden="true" /><span className="line-clamp-1">{event.location}</span></p>
                                            </div>
                                            <Link to={`/events/${event._id}`} className="mt-4 inline-flex items-center justify-between border-t border-slate-100 pt-3 text-sm font-bold text-slate-900 transition hover:text-teal-800">
                                                Event details & booking <FiChevronRight aria-hidden="true" />
                                            </Link>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;
