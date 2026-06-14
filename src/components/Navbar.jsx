import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';

const navLinks = [
    { label: 'Accueil',  to: '/'      },
    { label: 'Menu',     to: '/menu'  },
    { label: 'Réserver une table', to: '/reservation' },
    { label: 'Suivi Commande', to: '/track-order' },
];

export default function Navbar() {
    const [scrolled,    setScrolled]    = useState(false);
    const [mobileOpen,  setMobileOpen]  = useState(false);
    const { cartCount, setIsCartOpen }  = useCart();
    const location = useLocation();

    /* close mobile on route change */
    useEffect(() => setMobileOpen(false), [location.pathname]);

    /* glass on scroll */
    useEffect(() => {
        const handler = () => setScrolled(window.scrollY > 40);
        window.addEventListener('scroll', handler, { passive: true });
        return () => window.removeEventListener('scroll', handler);
    }, []);

    return (
        <>
            <header
                className={`fixed inset-x-0 top-0 z-50 transition-all duration-700 ${
                    scrolled ? 'glass-dark py-4 shadow-[0_8px_32px_rgba(0,0,0,0.6)]' : 'bg-transparent py-7'
                }`}
            >
                <div className="max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between">

                    {/* ── Logo ── */}
                    <Link to="/" className="group flex flex-col leading-none">
                        <span
                            className="font-heading text-2xl font-bold uppercase tracking-[0.22em] text-kayuba-gold
                                       transition-all duration-500 group-hover:text-glow-sm"
                        >
                            KAYUBA
                        </span>
                        <span className="text-[0.55rem] tracking-[0.45em] uppercase text-kayuba-cream/50 mt-0.5">
                            Restaurant
                        </span>
                    </Link>

                    {/* ── Desktop nav ── */}
                    <nav className="hidden md:flex items-center gap-12">
                        {navLinks.map(({ label, to }) => {
                            // Match exact for home, startsWith for others
                            const isActive = to === '/' 
                                ? location.pathname === to 
                                : location.pathname.startsWith(to);
                            return <NavLink key={to} label={label} to={to} active={isActive} />;
                        })}
                    </nav>

                    {/* ── Actions ── */}
                    <div className="flex items-center gap-6">
                        <button
                            onClick={() => setIsCartOpen(true)}
                            className="relative text-kayuba-cream hover:text-kayuba-gold transition-colors duration-300"
                            aria-label="Ouvrir le panier"
                        >
                            <ShoppingBag strokeWidth={1.5} className="w-[22px] h-[22px]" />
                            <AnimatePresence>
                                {cartCount > 0 && (
                                    <motion.span
                                        key="badge"
                                        initial={{ scale: 0, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        exit={{ scale: 0, opacity: 0 }}
                                        className="absolute -top-2 -right-2.5 w-[18px] h-[18px] rounded-full
                                                   bg-kayuba-gold text-kayuba-black text-[10px] font-bold
                                                   flex items-center justify-center"
                                    >
                                        {cartCount}
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </button>

                        {/* Hamburger — mobile only */}
                        <button
                            className="md:hidden text-kayuba-cream hover:text-kayuba-gold transition-colors"
                            onClick={() => setMobileOpen(p => !p)}
                            aria-label="Toggle menu"
                        >
                            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>
            </header>

            {/* ── Mobile menu ── */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        key="mobile-menu"
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        className="fixed inset-x-0 top-[72px] z-40 glass-dark border-t border-kayuba-gold/10
                                   flex flex-col items-center py-10 gap-8 md:hidden shadow-2xl h-[calc(100vh-72px)] overflow-y-auto"
                    >
                        {navLinks.map(({ label, to }) => {
                            const isActive = to === '/' 
                                ? location.pathname === to 
                                : location.pathname.startsWith(to);
                            return (
                                <Link
                                    key={to}
                                    to={to}
                                    className={`font-heading text-2xl uppercase tracking-widest transition-colors duration-300
                                                ${isActive ? 'text-kayuba-gold' : 'text-kayuba-cream hover:text-kayuba-gold'}`}
                                    onClick={() => setMobileOpen(false)}
                                >
                                    {label}
                                </Link>
                            );
                        })}
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

function NavLink({ label, to, active }) {
    return (
        <Link
            to={to}
            className={`relative text-xs uppercase tracking-[0.25em] font-medium transition-colors duration-300
                        after:absolute after:bottom-[-4px] after:left-0 after:h-px after:bg-kayuba-gold
                        after:transition-all after:duration-500
                        ${active
                            ? 'text-kayuba-gold after:w-full'
                            : 'text-kayuba-cream/70 hover:text-kayuba-gold after:w-0 hover:after:w-full'
                        }`}
        >
            {label}
        </Link>
    );
}
