import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaEnvelope, FaGithub, FaPhoneAlt, FaTicketAlt } from 'react-icons/fa';

const Footer = () => {
    const { pathname } = useLocation();
    const isHomePage = pathname === '/';
    const headingColor = isHomePage ? 'text-rose-200' : 'text-teal-200';
    const linkColor = 'text-gray-200 transition hover:text-white';
    const eventCategories = ['Music', 'Technology', 'Art & culture', 'Food & drink', 'Business', 'Fashion'];

    return (
        <footer className={`border-t-4 ${isHomePage ? 'border-rose-400 bg-[#190727]' : 'border-teal-500 bg-[#102a2c]'} text-white`}>
            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
                    <div>
                        <Link to="/" className="inline-flex items-center gap-2 text-xl font-bold text-white transition hover:text-teal-200">
                            <FaTicketAlt aria-hidden="true" /> Eventora
                        </Link>
                        <p className="mt-3 max-w-sm text-sm leading-6 text-gray-300">
                            Find your people, make a plan, and be there for the moments that matter.
                        </p>
                        <div className="mt-5 flex items-center gap-3">
                            <a
                                href="https://github.com/kumarshahial-pixel"
                                target="_blank"
                                rel="noreferrer"
                                aria-label="GitHub Profile"
                                className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold text-gray-200 transition hover:border-white/50 hover:bg-white/10 hover:text-white"
                            >
                                <FaGithub className="h-4 w-4" aria-hidden="true" />
                                GitHub
                            </a>
                        </div>
                    </div>
                    <div>
                        <h2 className={`text-sm font-bold uppercase tracking-wider ${headingColor}`}>Navigation</h2>
                        <div className="mt-3 flex flex-col items-start gap-2 text-sm">
                            <Link to="/" className={linkColor}>Home</Link>
                            <a href="/#event-list" className={linkColor}>Browse events</a>
                            <a href="/#about" className={linkColor}>About Eventora</a>
                            <a href="/#developer" className={linkColor}>Developer</a>
                            <Link to="/login" className={linkColor}>Log in</Link>
                            <Link to="/register" className={linkColor}>Create an account</Link>
                        </div>
                    </div>
                    <div>
                        <h2 className={`text-sm font-bold uppercase tracking-wider ${headingColor}`}>Event categories</h2>
                        <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-gray-300">
                            {eventCategories.map((category) => <li key={category}>{category}</li>)}
                        </ul>
                    </div>
                    <div>
                        <h2 className={`text-sm font-bold uppercase tracking-wider ${headingColor}`}>Contact Developer</h2>
                        <div className="mt-3 flex flex-col gap-2.5 text-sm text-gray-300">
                            <p className="font-semibold text-white">Shahil Kumar</p>
                            <a href="mailto:kumarshahial@gmail.com" className={`inline-flex items-center gap-2 break-all ${linkColor}`}>
                                <FaEnvelope className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                kumarshahial@gmail.com
                            </a>
                            <a href="tel:7482933897" className={`inline-flex items-center gap-2 ${linkColor}`}>
                                <FaPhoneAlt className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                7482933897
                            </a>
                            <a
                                href="https://github.com/kumarshahial-pixel"
                                target="_blank"
                                rel="noreferrer"
                                className={`inline-flex items-center gap-2 ${linkColor}`}
                            >
                                <FaGithub className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                github.com/kumarshahial-pixel
                            </a>
                        </div>
                    </div>
                </div>
                <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-white/15 pt-5 text-xs text-gray-400 sm:flex-row">
                    <span>© 2026 Eventora. Developed by Shahil Kumar.</span>
                    <span>Full-Stack MERN Event Booking Platform</span>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
