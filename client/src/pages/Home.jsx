import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaCalendarAlt, FaChair, FaEnvelope, FaGithub, FaMapMarkerAlt, FaMusic, FaPhoneAlt, FaStar } from 'react-icons/fa';
import { FiArrowRight, FiChevronLeft, FiChevronRight, FiSearch, FiX } from 'react-icons/fi';
import api from '../utils/axios';

const getHeroImageUrl = (image) => {
    try {
        const imageUrl = new URL(image);
        if (imageUrl.hostname.endsWith('images.unsplash.com')) {
            imageUrl.searchParams.set('w', '2200');
            imageUrl.searchParams.set('q', '90');
        }
        return imageUrl.toString();
    } catch {
        return image;
    }
};

const EventCardSkeleton = () => (
    <div className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm animate-pulse">
        <div className="aspect-[16/10] w-full bg-slate-200" />
        <div className="flex flex-1 flex-col gap-3 p-5">
            <div className="h-3 w-20 rounded bg-slate-200" />
            <div className="h-6 w-3/4 rounded bg-slate-200" />
            <div className="h-4 w-1/2 rounded bg-slate-200" />
            <div className="h-4 w-2/3 rounded bg-slate-200" />
            <div className="mt-2 border-t border-slate-100 pt-3 flex justify-between">
                <div className="h-4 w-24 rounded bg-slate-200" />
                <div className="h-4 w-20 rounded bg-slate-200" />
            </div>
        </div>
    </div>
);

const Home = () => {
    const [events, setEvents] = useState([]);
    const [slideIndex, setSlideIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchText, setSearchText] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [priceFilter, setPriceFilter] = useState('all');

    useEffect(() => {
        const fetchEvents = async () => {
            setLoading(true);
            setError('');
            try {
                const { data } = await api.get('/events');
                setEvents(data);
            } catch {
                setError('Events are unavailable because the server cannot connect to the database.');
            } finally {
                setLoading(false);
            }
        };
        fetchEvents();
    }, []);

    const categories = useMemo(() => {
        const unique = [...new Set(events.map((event) => event.category).filter(Boolean))].sort();
        return ['All', ...unique];
    }, [events]);

    const eventsWithImages = events.filter((event) => event.image);
    const featuredEvents = [
        ...eventsWithImages.filter((event) => /music|concert|festival|entertainment|celebration/i.test(event.category || '')),
        ...eventsWithImages.filter((event) => !/music|concert|festival|entertainment|celebration/i.test(event.category || ''))
    ];
    const featuredEvent = featuredEvents.length ? featuredEvents[slideIndex % featuredEvents.length] : null;

    const filteredEvents = events.filter((event) => {
        const matchesCategory = selectedCategory === 'All' || event.category === selectedCategory;
        const matchesPrice =
            priceFilter === 'all' ||
            (priceFilter === 'free' && Number(event.ticketPrice) === 0) ||
            (priceFilter === 'paid' && Number(event.ticketPrice) > 0);
        if (!matchesCategory || !matchesPrice) return false;
        if (!searchTerm) return true;
        const eventText = [event.title, event.category, event.location, event.description]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
        return eventText.includes(searchTerm);
    });

    useEffect(() => {
        if (featuredEvents.length < 2) return undefined;
        const timer = window.setInterval(() => {
            setSlideIndex((currentIndex) => (currentIndex + 1) % featuredEvents.length);
        }, 6500);
        return () => window.clearInterval(timer);
    }, [featuredEvents.length]);

    const changeSlide = (direction) => {
        if (!featuredEvents.length) return;
        setSlideIndex((currentIndex) => (currentIndex + direction + featuredEvents.length) % featuredEvents.length);
    };

    const handleSearchSubmit = (submitEvent) => {
        submitEvent.preventDefault();
        setSearchTerm(searchText.trim().toLowerCase());
        document.getElementById('event-list')?.scrollIntoView({ behavior: 'smooth' });
    };

    const clearFilters = () => {
        setSearchText('');
        setSearchTerm('');
        setSelectedCategory('All');
        setPriceFilter('all');
    };

    return (
        <div className="eventora-home">
            <section id="top" className="eventora-home-hero" aria-label="Discover events">
                <div className="eventora-home-copy">
                    <p className="eventora-home-eyebrow"><span aria-hidden="true"></span> It's time to make plans</p>
                    <h1>Better nights<br />start with <span>Eventora.</span></h1>
                    <p className="eventora-home-description">Find live music, local culture, and one-of-a-kind experiences worth sharing.</p>
                    <form role="search" onSubmit={handleSearchSubmit} className="eventora-home-search">
                        <FiSearch className="eventora-home-search-icon" aria-hidden="true" />
                        <label htmlFor="event-search" className="sr-only">Search events, categories, or venues</label>
                        <input
                            id="event-search"
                            type="search"
                            value={searchText}
                            onChange={(inputEvent) => {
                                setSearchText(inputEvent.target.value);
                                setSearchTerm(inputEvent.target.value.trim().toLowerCase());
                            }}
                            placeholder="Search events or venues"
                        />
                        {searchText && (
                            <button
                                type="button"
                                onClick={() => { setSearchText(''); setSearchTerm(''); }}
                                aria-label="Clear event search"
                                title="Clear search"
                                className="eventora-home-search-clear"
                            >
                                <FiX aria-hidden="true" />
                            </button>
                        )}
                        <button type="submit" className="eventora-home-search-submit">
                            <FiSearch aria-hidden="true" />
                            <span>Search</span>
                        </button>
                    </form>
                    <div className="eventora-home-buttons">
                        <a href="#event-list" className="eventora-home-primary">Explore events <FiChevronRight aria-hidden="true" /></a>
                        {featuredEvent && <Link to={`/events/${featuredEvent._id}`} className="eventora-home-secondary">Featured event <FiChevronRight aria-hidden="true" /></Link>}
                    </div>
                    <div className="eventora-home-note"><FaMusic aria-hidden="true" /><span>Good plans. Great stories.</span></div>
                    <FaStar className="eventora-home-spark eventora-home-spark-one" aria-hidden="true" />
                    <FaStar className="eventora-home-spark eventora-home-spark-two" aria-hidden="true" />
                    <FaStar className="eventora-home-spark eventora-home-spark-three" aria-hidden="true" />
                </div>

                <div className="eventora-home-visual">
                    <img
                        key={featuredEvent?._id || 'eventora-live-music'}
                        src={featuredEvent ? getHeroImageUrl(featuredEvent.image) : 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=2200&q=90'}
                        alt={featuredEvent?.title || 'Crowd enjoying a live music event'}
                    />
                    <div className="eventora-home-visual-shade" aria-hidden="true"></div>
                    <div className="eventora-home-photo-caption">
                        <p className="eventora-home-photo-kicker">Featured event</p>
                        <h2>{featuredEvent?.title || 'Your next favorite night out'}</h2>
                        <p className="eventora-home-photo-details">
                            {featuredEvent?.category || 'Live experiences'}
                            {featuredEvent?.location && <><span aria-hidden="true"> / </span>{featuredEvent.location}</>}
                        </p>
                    </div>
                    {featuredEvents.length > 1 && (
                        <div className="eventora-home-carousel-controls">
                            <button type="button" onClick={() => changeSlide(-1)} aria-label="Previous featured event"><FiChevronLeft aria-hidden="true" /></button>
                            <span>{(slideIndex % featuredEvents.length) + 1} <span aria-hidden="true">/</span> {featuredEvents.length}</span>
                            <button type="button" onClick={() => changeSlide(1)} aria-label="Next featured event"><FiChevronRight aria-hidden="true" /></button>
                        </div>
                    )}
                </div>
            </section>

            <div className="eventora-home-content">
                <section id="event-list" className="mb-16 scroll-mt-8">
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-gray-200 pb-5">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-teal-800">On the calendar</p>
                            <h2 className="mt-2 text-3xl font-bold text-gray-950 sm:text-4xl">Explore events</h2>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="inline-flex rounded-lg border border-gray-200 bg-white p-1 shadow-sm">
                                {[
                                    { id: 'all', label: 'All' },
                                    { id: 'free', label: 'Free' },
                                    { id: 'paid', label: 'Paid' }
                                ].map((option) => (
                                    <button
                                        key={option.id}
                                        type="button"
                                        onClick={() => setPriceFilter(option.id)}
                                        className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
                                            priceFilter === option.id
                                                ? 'bg-gray-900 text-white'
                                                : 'text-gray-600 hover:text-gray-900'
                                        }`}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                            <span className="text-sm font-semibold text-gray-500">
                                {filteredEvents.length} {filteredEvents.length === 1 ? 'event' : 'events'}
                            </span>
                        </div>
                    </div>

                    {/* Category Filter Pills */}
                    {categories.length > 1 && (
                        <div className="mb-7 flex flex-wrap gap-2" role="group" aria-label="Filter events by category">
                            {categories.map((category) => (
                                <button
                                    key={category}
                                    type="button"
                                    onClick={() => setSelectedCategory(category)}
                                    className={`rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                                        selectedCategory === category
                                            ? 'border-teal-700 bg-teal-700 text-white shadow-sm'
                                            : 'border-gray-200 bg-white text-gray-700 hover:border-teal-300 hover:text-teal-800'
                                    }`}
                                >
                                    {category}
                                </button>
                            ))}
                        </div>
                    )}

                    {loading ? (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {Array.from({ length: 6 }).map((_, index) => (
                                <EventCardSkeleton key={index} />
                            ))}
                        </div>
                    ) : error ? (
                        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-8 text-center text-sm text-red-700">{error}</div>
                    ) : filteredEvents.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-gray-300 bg-white px-4 py-14 text-center">
                            <p className="text-base font-semibold text-gray-800">
                                {searchTerm
                                    ? `No events found for "${searchText.trim()}".`
                                    : 'No events match your current filters.'}
                            </p>
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="mt-4 inline-flex items-center rounded-lg bg-gray-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-black"
                            >
                                Reset filters
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {filteredEvents.map((event) => {
                                const seatsLeft = event.slots?.length
                                    ? (event.slots.find((slot) => slot.availableSeats > 0) || event.slots[0]).availableSeats
                                    : event.availableSeats;
                                return (
                                    <article
                                        key={event._id}
                                        className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-teal-300 hover:shadow-xl"
                                    >
                                        <Link to={`/events/${event._id}`} className="relative block aspect-[16/10] overflow-hidden bg-gray-100" aria-label={`View ${event.title}`}>
                                            {event.image ? (
                                                <img src={event.image} alt={event.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                                            ) : (
                                                <div className="flex h-full w-full items-center justify-center bg-gray-200 text-sm font-bold uppercase tracking-widest text-gray-500">
                                                    {event.category || 'Event'}
                                                </div>
                                            )}
                                            <span className="absolute left-3 top-3 rounded-full bg-gray-950/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                                                {event.category || 'Event'}
                                            </span>
                                            <span className="absolute right-3 top-3 rounded-lg bg-white px-3 py-1 text-xs font-extrabold text-gray-900 shadow">
                                                {Number(event.ticketPrice) === 0 ? 'Free' : `₹${event.ticketPrice}`}
                                            </span>
                                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-gray-950/90 via-gray-950/45 to-transparent px-5 pb-4 pt-14 text-white">
                                                <h3 className="line-clamp-2 text-lg font-bold leading-snug">{event.title}</h3>
                                            </div>
                                        </Link>
                                        <div className="flex flex-1 flex-col justify-between p-5">
                                            <div className="space-y-2 text-sm text-gray-600">
                                                <p className="flex items-center gap-2 font-medium text-gray-800">
                                                    <FaCalendarAlt className="shrink-0 text-teal-700" aria-hidden="true" />
                                                    <span>{new Date(event.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                                </p>
                                                <p className="flex items-start gap-2">
                                                    <FaMapMarkerAlt className="mt-0.5 shrink-0 text-rose-600" aria-hidden="true" />
                                                    <span className="line-clamp-1">{event.location}</span>
                                                </p>
                                            </div>
                                            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3.5 text-sm">
                                                <span className={`inline-flex items-center gap-1.5 font-semibold ${seatsLeft > 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                                                    <FaChair className="text-xs" aria-hidden="true" />
                                                    {seatsLeft > 0 ? `${seatsLeft} seats left` : 'Sold out'}
                                                </span>
                                                <Link
                                                    to={`/events/${event._id}`}
                                                    className="inline-flex items-center gap-1 font-bold text-teal-800 transition group-hover:text-teal-600"
                                                >
                                                    View details <FiArrowRight className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                                                </Link>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>

                <section id="about" className="eventora-home-about">
                    <p className="eventora-home-about-label">About Eventora</p>
                    <h2>Make the calendar<br />something to look forward to.</h2>
                    <p>From the first song to the last encore, find experiences that bring people together.</p>
                </section>

                <section id="developer" className="mt-14 mb-8" aria-labelledby="developer-heading">
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:shadow-lg">
                        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1.85fr]">
                            <div className="relative flex flex-col justify-between bg-gradient-to-br from-[#1b082b] via-[#172a35] to-[#0f766e] p-8 text-white">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-300">Meet the Developer</p>
                                    <div className="mt-5 flex items-center gap-4">
                                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-2xl font-black tracking-wider text-white shadow-inner backdrop-blur-sm">
                                            SK
                                        </div>
                                        <div>
                                            <h2 id="developer-heading" className="text-2xl font-extrabold tracking-tight text-white">Shahil Kumar</h2>
                                            <p className="mt-0.5 text-sm font-semibold text-teal-200">Full-Stack MERN Stack Developer</p>
                                        </div>
                                    </div>
                                </div>
                                <p className="mt-6 text-sm leading-relaxed text-slate-200">
                                    Designed and engineered Eventora with MongoDB, Express.js, React, Node.js, Tailwind CSS, JWT authentication, and Email OTP verification.
                                </p>
                            </div>

                            <div className="flex flex-col justify-between p-6 sm:p-8">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900">Get in Touch</h3>
                                    <p className="mt-1 text-sm text-slate-600">
                                        Open to software development opportunities, full-stack collaborations, and technical discussions.
                                    </p>
                                    <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                                        <a
                                            href="https://github.com/kumarshahial-pixel"
                                            target="_blank"
                                            rel="noreferrer"
                                            className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition hover:-translate-y-0.5 hover:border-slate-900 hover:bg-white hover:shadow-md"
                                        >
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white transition group-hover:scale-105">
                                                <FaGithub className="h-5 w-5" aria-hidden="true" />
                                            </span>
                                            <div className="min-w-0">
                                                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">GitHub</p>
                                                <p className="truncate text-sm font-bold text-slate-900">kumarshahial-pixel</p>
                                            </div>
                                        </a>

                                        <a
                                            href="mailto:kumarshahial@gmail.com"
                                            className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition hover:-translate-y-0.5 hover:border-teal-600 hover:bg-white hover:shadow-md"
                                        >
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-700 text-white transition group-hover:scale-105">
                                                <FaEnvelope className="h-4 w-4" aria-hidden="true" />
                                            </span>
                                            <div className="min-w-0">
                                                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Email</p>
                                                <p className="truncate text-sm font-bold text-slate-900">kumarshahial@gmail.com</p>
                                            </div>
                                        </a>

                                        <a
                                            href="tel:7482933897"
                                            className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition hover:-translate-y-0.5 hover:border-rose-500 hover:bg-white hover:shadow-md"
                                        >
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-600 text-white transition group-hover:scale-105">
                                                <FaPhoneAlt className="h-4 w-4" aria-hidden="true" />
                                            </span>
                                            <div className="min-w-0">
                                                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Mobile</p>
                                                <p className="truncate text-sm font-bold text-slate-900">7482933897</p>
                                            </div>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default Home;
