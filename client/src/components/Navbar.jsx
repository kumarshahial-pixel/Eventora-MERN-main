import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FaTicketAlt } from 'react-icons/fa';
import { FiChevronDown, FiGrid, FiMenu, FiUser, FiX } from 'react-icons/fi';
import api from '../utils/axios';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const isHomePage = pathname === '/';
    const [profileOpen, setProfileOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const profileRef = useRef(null);

    useEffect(() => {
        setMobileMenuOpen(false);
        setProfileOpen(false);
    }, [pathname]);

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (!profileRef.current?.contains(event.target)) setProfileOpen(false);
        };
        const handleEscape = (event) => {
            if (event.key === 'Escape') {
                setProfileOpen(false);
                setMobileMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleEscape);
        };
    }, []);

    const handleLogout = () => {
        setProfileOpen(false);
        setMobileMenuOpen(false);
        logout();
        navigate('/login');
    };

    const apiOrigin = (api.defaults.baseURL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
    const profileImageUrl = user?.profileImage
        ? (user.profileImage.startsWith('http') ? user.profileImage : `${apiOrigin}${user.profileImage}`)
        : '';

    const navLinkClass = (targetPath) =>
        `eventora-nav-link text-sm font-medium transition ${
            pathname === targetPath ? 'text-teal-300 font-semibold' : 'text-gray-200 hover:text-white'
        }`;

    return (
        <nav className={`eventora-navbar bg-gray-900 shadow-lg ${isHomePage ? 'eventora-navbar-home' : ''}`}>
            <div className={`container mx-auto px-4 ${isHomePage ? 'eventora-navbar-container' : ''}`}>
                <div className="flex items-center justify-between py-4 gap-4">
                    <div className="flex items-center gap-4">
                        <Link to="/" className="eventora-brand text-white text-2xl font-bold flex items-center gap-2">
                            <FaTicketAlt /> Eventora
                        </Link>
                    </div>

                    {/* Desktop Navigation */}
                    <div className={`hidden md:flex items-center justify-end gap-6 ${isHomePage ? 'eventora-navbar-home-actions' : ''}`}>
                        {isHomePage && !user && (
                            <div className="eventora-home-nav">
                                <a href="#top">Home</a>
                                <a href="#about">About us</a>
                                <a href="#event-list">Events</a>
                            </div>
                        )}
                        {!user && (
                            <div className="flex items-center gap-2">
                                <Link to="/login" className="rounded-lg border border-white/30 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10">Login</Link>
                                <Link to="/register" className="rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold text-gray-950 transition hover:bg-teal-300">Sign Up</Link>
                            </div>
                        )}
                        {user && (
                            <>
                                <div className="flex items-center gap-6">
                                    <Link to="/" className={navLinkClass('/')}>Home</Link>
                                    <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className={`${navLinkClass(user.role === 'admin' ? '/admin' : '/dashboard')} inline-flex items-center gap-1.5`}>
                                        <FiGrid aria-hidden="true" />
                                        {user.role === 'admin' ? 'Admin Dashboard' : 'Dashboard'}
                                    </Link>
                                    {user.role !== 'admin' && (
                                        <Link to="/my-bookings" className={navLinkClass('/my-bookings')}>My Bookings</Link>
                                    )}
                                    <Link to="/profile" className={navLinkClass('/profile')}>Profile</Link>
                                </div>
                                <div className="relative" ref={profileRef}>
                                    <button
                                        type="button"
                                        aria-label="Open profile menu"
                                        aria-expanded={profileOpen}
                                        aria-controls="profile-menu"
                                        onClick={() => setProfileOpen((open) => !open)}
                                        className="flex items-center gap-2 rounded-full text-white transition hover:bg-white/10 p-1 focus:outline-none focus:ring-2 focus:ring-white/70"
                                    >
                                        <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-white/70 bg-gray-700">
                                            {profileImageUrl ? (
                                                <img src={profileImageUrl} alt="" className="h-full w-full object-cover" />
                                            ) : (
                                                <FiUser className="h-4 w-4" aria-hidden="true" />
                                            )}
                                        </span>
                                        <FiChevronDown className={`h-4 w-4 transition-transform ${profileOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                                    </button>
                                    {profileOpen && (
                                        <div id="profile-menu" className="absolute right-0 top-full z-50 mt-3 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-gray-200 bg-white p-4 text-left text-gray-900 shadow-xl">
                                            <p className="text-xs font-semibold uppercase text-gray-500">Account</p>
                                            <p className="mt-2 break-words font-semibold">{user.name || 'Eventora user'}</p>
                                            <p className="mt-1 break-all text-sm text-gray-600">{user.email}</p>
                                            {user.phone && <p className="mt-2 break-all text-sm text-gray-600">{user.phone}</p>}
                                            <p className="mt-2 inline-block rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-teal-800">{user.role || 'user'}</p>
                                            <Link
                                                to="/profile"
                                                onClick={() => setProfileOpen(false)}
                                                className="mt-4 block w-full rounded-lg border border-gray-200 px-4 py-2 text-center text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
                                            >
                                                Profile & Settings
                                            </Link>
                                            <Link
                                                to="/profile#password-heading"
                                                onClick={() => setProfileOpen(false)}
                                                className="mt-2 block w-full rounded-lg px-4 py-2 text-center text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                                            >
                                                Change password
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={handleLogout}
                                                className="mt-2 w-full rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-black"
                                            >
                                                Logout
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </div>

                    {/* Mobile Hamburger Button */}
                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen((open) => !open)}
                        aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                        aria-expanded={mobileMenuOpen}
                        className="inline-flex items-center justify-center rounded-lg border border-white/20 p-2 text-white transition hover:bg-white/10 md:hidden"
                    >
                        {mobileMenuOpen ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
                    </button>
                </div>

                {/* Mobile Navigation Drawer */}
                {mobileMenuOpen && (
                    <div className="border-t border-white/10 pb-4 pt-3 md:hidden">
                        <div className="flex flex-col gap-2">
                            <Link to="/" className="rounded-lg px-3 py-2 text-sm font-semibold text-gray-100 hover:bg-white/10">Home</Link>
                            {isHomePage && !user && (
                                <>
                                    <a href="#event-list" onClick={() => setMobileMenuOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-gray-100 hover:bg-white/10">Events</a>
                                    <a href="#about" onClick={() => setMobileMenuOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-gray-100 hover:bg-white/10">About us</a>
                                </>
                            )}
                            {user ? (
                                <>
                                    <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className="rounded-lg px-3 py-2 text-sm font-semibold text-gray-100 hover:bg-white/10">
                                        {user.role === 'admin' ? 'Admin Dashboard' : 'Dashboard'}
                                    </Link>
                                    {user.role !== 'admin' && (
                                        <Link to="/my-bookings" className="rounded-lg px-3 py-2 text-sm font-semibold text-gray-100 hover:bg-white/10">My Bookings</Link>
                                    )}
                                    <Link to="/profile" className="rounded-lg px-3 py-2 text-sm font-semibold text-gray-100 hover:bg-white/10">Profile & Settings</Link>
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="mt-2 rounded-lg bg-rose-600 px-3 py-2 text-left text-sm font-semibold text-white hover:bg-rose-700"
                                    >
                                        Logout ({user.name})
                                    </button>
                                </>
                            ) : (
                                <div className="mt-2 flex gap-2">
                                    <Link to="/login" className="flex-1 rounded-lg border border-white/30 px-3 py-2 text-center text-sm font-semibold text-white">Login</Link>
                                    <Link to="/register" className="flex-1 rounded-lg bg-teal-500 px-3 py-2 text-center text-sm font-semibold text-gray-950">Sign Up</Link>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
