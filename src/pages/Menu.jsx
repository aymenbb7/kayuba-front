import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { Plus, Check, Flame, ArrowDown, CalendarDays } from 'lucide-react';
import PageLayout from '../layouts/PageLayout';
import { useCart } from '../context/CartContext';
import api from '../services/api';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const MENU_HERO_IMG = '/assets/images/menu_hero.png';

const IMAGES = [
    'https://images.unsplash.com/photo-1544025162-811114bd4bfa?auto=format&fit=crop&q=80&w=700',
    'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&q=80&w=700',
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=700',
    'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&q=80&w=700',
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=700',
    'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?auto=format&fit=crop&q=80&w=700',
    'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&q=80&w=700',
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&q=80&w=700',
];

const fmt = (price) =>
    Number(price).toLocaleString('fr-DZ', { style: 'currency', currency: 'DZD', maximumFractionDigits: 0 });

const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } },
};

/* ─────────────────────────────────────────────
   CINEMATIC MENU HERO
───────────────────────────────────────────── */
function MenuHero({ image }) {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
    const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
    const textOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

    return (
        <section ref={ref} className="relative h-[85vh] min-h-[600px] flex items-center justify-center overflow-hidden">
            {/* Parallax Background Image */}
            <motion.div style={{ y: bgY }} className="absolute inset-0 will-change-transform z-0">
                <img
                    src={image || MENU_HERO_IMG}
                    alt="KAYUBA Fine Dining"
                    className="w-full h-full object-cover opacity-60 scale-105"
                    loading="eager"
                />
            </motion.div>

            {/* Cinematic Overlays & Ambient warm emerald falloffs */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#06100b] via-[#06100b]/60 to-transparent z-1" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#06100b]/80 via-transparent to-transparent z-1" />

            {/* Soft Warm/Amber radial highlight behind the text & image */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.08)_0%,transparent_60%)] z-1" />

            {/* Emerald ambient light */}
            <div className="absolute top-[20%] left-[-10%] w-[50%] h-[50%] bg-kayuba-emerald/40 blur-[150px] rounded-full z-1 opacity-60 pointer-events-none" />

            {/* Content */}
            <motion.div
                style={{ opacity: textOpacity }}
                className="relative z-10 text-center max-w-3xl mx-auto px-6"
            >
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                >
                    <h1 className="font-heading text-[clamp(2.5rem,8vw,6rem)] uppercase tracking-[0.08em]
               text-kayuba-cream leading-[0.95] mb-6 w-full text-center">
                        Une<br />
                        Expérience<br />
                        <span className="text-kayuba-gold">Gastronomique</span>
                    </h1>
                </motion.div>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4, duration: 0.8 }}
                    className="font-serif italic text-kayuba-cream/60 text-lg md:text-xl mb-10 max-w-xl mx-auto leading-relaxed"
                >
                    Des saveurs qui éveillent l'âme, une présentation qui ravit les yeux.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.8 }}
                    className="flex flex-col sm:flex-row items-center justify-center gap-4"
                >
                    <a href="#menu-content" className="btn-gold px-8 py-3 text-[0.7rem] tracking-widest uppercase">
                        Découvrir le Menu
                    </a>
                    <Link to="/reservation" className="btn-ghost px-8 py-3 text-[0.7rem] tracking-widest uppercase flex items-center gap-2">
                        <CalendarDays className="w-4 h-4" /> Réserver une Table
                    </Link>
                </motion.div>
            </motion.div>

            {/* Scroll Indicator */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
                className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
            >
                <span className="text-[0.55rem] uppercase tracking-[0.3em] text-kayuba-cream/40">
                    Explorer
                </span>
                <motion.div
                    animate={{ y: [0, 8, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                >
                    <ArrowDown className="w-4 h-4 text-kayuba-gold/60" />
                </motion.div>
            </motion.div>
        </section>
    );
}

/* ─────────────────────────────────────────────
   CINEMATIC MENU CARD
───────────────────────────────────────────── */
function MenuCard({ item, index, variant = 'default' }) {
    const { addToCart } = useCart();
    const [added, setAdded] = useState(false);
    const img = item.image || IMAGES[index % IMAGES.length];

    const handleAdd = () => {
        if (!item.is_available) return;
        addToCart(item);
        setAdded(true);
        setTimeout(() => setAdded(false), 1800);
    };

    // Alternating card layout for editorial feel
    const isWide = variant === 'featured';

    return (
        <motion.article
            variants={{
                hidden: { opacity: 0, y: 24 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
            }}
            className={`group relative overflow-hidden transition-all duration-500 backdrop-blur-sm
                        ${isWide
                    ? 'flex flex-col lg:flex-row bg-gradient-to-br from-white/[0.025] to-white/[0.005] border border-white/[0.05] hover:border-kayuba-gold/30 hover:shadow-[0_20px_50px_rgba(13,43,28,0.18)]'
                    : 'flex flex-col bg-gradient-to-br from-white/[0.025] to-white/[0.005] border border-white/[0.05] hover:border-kayuba-gold/30 hover:shadow-[0_20px_50px_rgba(13,43,28,0.18)]'
                }`}
        >
            {/* Soft Warm Amber Ambient Light behind card on hover */}
            <div className="absolute inset-0 bg-gradient-to-tr from-kayuba-gold/3 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            {/* ── Image ── */}
            <div className={`relative overflow-hidden bg-kayuba-deep
                            ${isWide ? 'w-full lg:w-[55%] h-64 lg:h-auto' : 'w-full h-56 md:h-64'}`}>
                <img
                    src={img}
                    alt={item.name}
                    className="w-full h-full object-cover transform group-hover:scale-105
                               transition-transform duration-[2000ms] ease-out opacity-85 group-hover:opacity-100"
                    loading="lazy"
                />

                {/* Warm cinematic glow on bottom */}
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-kayuba-black/80 to-transparent" />

                {/* Badges */}
                <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-10">
                    {!item.is_available && (
                        <span className="text-[0.6rem] uppercase tracking-widest bg-black/80 backdrop-blur-sm text-white px-3 py-1 border border-white/10">
                            Épuisé
                        </span>
                    )}
                    {item.is_available && item.stock_count <= 5 && item.stock_count > 0 && (
                        <span className="flex items-center gap-1 text-[0.6rem] uppercase tracking-widest
                                         bg-amber-600/90 backdrop-blur-sm text-white px-3 py-1 border border-amber-500/30">
                            <Flame className="w-2.5 h-2.5" /> Derniers
                        </span>
                    )}
                </div>

                {/* Gold corner accent */}
                <div className="absolute top-0 left-0 w-0 h-0
                                border-t-[2px] border-l-[2px] border-transparent
                                group-hover:border-kayuba-gold/50 group-hover:w-10 group-hover:h-10
                                transition-all duration-700 z-20 pointer-events-none" />
            </div>

            {/* ── Content ── */}
            <div className={`flex flex-col flex-1 justify-between relative z-10
                            ${isWide ? 'p-8 lg:p-10' : 'p-6 md:p-7'}`}>
                <div>
                    {/* Title + price */}
                    <div className="flex items-start justify-between gap-4 mb-4">
                        <h3 className={`font-heading text-kayuba-cream leading-tight
                                        ${isWide ? 'text-2xl md:text-3xl' : 'text-xl md:text-2xl'}`}>
                            {item.name}
                        </h3>
                        <span className="font-heading text-lg font-semibold text-kayuba-gold shrink-0 mt-1">
                            {fmt(item.price)}
                        </span>
                    </div>

                    {/* Separator */}
                    <div className="w-8 h-px bg-kayuba-gold/30 mb-4 group-hover:w-16 transition-all duration-700" />

                    {/* Description */}
                    <p className={`text-kayuba-cream/50 leading-relaxed font-light italic
                                  ${isWide ? 'text-base line-clamp-3' : 'text-sm line-clamp-2'}`}>
                        {item.description || 'Une délicieuse création du chef, préparée avec les meilleurs ingrédients locaux.'}
                    </p>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/[0.03]">
                    {item.is_available && (
                        <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/80" />
                            <span className="text-[0.6rem] uppercase tracking-widest text-kayuba-cream/40">
                                Disponible
                            </span>
                        </div>
                    )}

                    <button
                        onClick={handleAdd}
                        disabled={!item.is_available}
                        data-hover
                        className={`ml-auto flex items-center gap-2 text-[0.65rem] uppercase tracking-widest
                                    font-medium transition-all duration-400
                                    ${item.is_available
                                ? added
                                    ? 'text-emerald-400'
                                    : 'text-kayuba-cream/60 hover:text-kayuba-gold'
                                : 'text-white/20 cursor-not-allowed'
                            }`}
                    >
                        <AnimatePresence mode="wait" initial={false}>
                            {added ? (
                                <motion.span
                                    key="check"
                                    initial={{ opacity: 0, y: -5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 5 }}
                                    className="flex items-center gap-1.5"
                                >
                                    <Check className="w-3.5 h-3.5" /> Ajouté
                                </motion.span>
                            ) : (
                                <motion.span
                                    key="add"
                                    initial={{ opacity: 0, y: -5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 5 }}
                                    className="flex items-center gap-1.5"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    {item.is_available ? 'Commander' : 'Épuisé'}
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </button>
                </div>
            </div>
        </motion.article>
    );
}

/* ─────────────────────────────────────────────
   CARD SKELETON
───────────────────────────────────────────── */
function CardSkeleton({ wide = false }) {
    return (
        <div className={`bg-white/[0.015] border border-white/[0.04] overflow-hidden animate-pulse
                        ${wide ? 'flex flex-col lg:flex-row' : 'flex flex-col'}`}>
            <div className={`bg-white/[0.03] ${wide ? 'w-full lg:w-[55%] h-64' : 'w-full h-56'}`} />
            <div className="flex-1 p-7 space-y-4">
                <div className="flex justify-between">
                    <div className="h-6 w-2/3 bg-white/[0.04]" />
                    <div className="h-5 w-16 bg-white/[0.04]" />
                </div>
                <div className="h-px w-8 bg-white/[0.06]" />
                <div className="h-3 w-full bg-white/[0.03]" />
                <div className="h-3 w-3/4 bg-white/[0.03]" />
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────
   EDITORIAL CATEGORY SECTION
───────────────────────────────────────────── */
function CategorySection({ category, items, globalIndex, sectionIndex }) {
    // Alternate layout: first item featured (wide) for odd sections
    const useFeatured = items.length >= 3 && sectionIndex % 2 === 0;
    const featuredItem = useFeatured ? items[0] : null;
    const gridItems = useFeatured ? items.slice(1) : items;

    return (
        <motion.section
            id={`cat-${category.id}`}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
            }}
            className="mb-28 md:mb-36 scroll-mt-28"
        >
            {/* Category Header */}
            <motion.div
                variants={fadeUp}
                className="text-center mb-14 md:mb-16"
            >
                {/* Ornamental */}
                <div className="flex items-center justify-center gap-5 mb-5">
                    <span className="w-16 h-px bg-gradient-to-r from-transparent to-kayuba-gold/30" />
                    <span className="text-kayuba-gold text-xs">✦</span>
                    <span className="w-16 h-px bg-gradient-to-l from-transparent to-kayuba-gold/30" />
                </div>

                <p className="text-[0.6rem] uppercase tracking-[0.3em] text-kayuba-gold/70 mb-4">
                    {category.description || 'Notre Sélection'}
                </p>

                <h2 className="font-heading text-[clamp(2rem,5vw,4rem)] uppercase tracking-[0.1em]
                               text-kayuba-cream leading-none">
                    {category.name}
                </h2>
            </motion.div>

            {/* Featured Item (Wide Card) */}
            {featuredItem && (
                <div className="mb-8">
                    <MenuCard
                        item={featuredItem}
                        index={globalIndex}
                        variant="featured"
                    />
                </div>
            )}

            {/* Grid Items */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-7">
                {gridItems.map((item, i) => (
                    <MenuCard
                        key={item.id}
                        item={item}
                        index={globalIndex + (useFeatured ? i + 1 : i)}
                        variant="default"
                    />
                ))}
            </div>
        </motion.section>
    );
}

/* ─────────────────────────────────────────────
   CATEGORY PILLS NAV
───────────────────────────────────────────── */
function CategoryNav({ categories, activeId }) {
    const navRef = useRef(null);

    const scrollTo = (id) => {
        const el = document.getElementById(`cat-${id}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const pill = document.getElementById(`pill-${id}`);
        if (pill && navRef.current) {
            navRef.current.scrollTo({ left: pill.offsetLeft - 40, behavior: 'smooth' });
        }
    };

    return (
        <div className="sticky top-[72px] z-30 bg-[#06100b]/90 backdrop-blur-md
                        border-b border-white/[0.04]">
            <div
                ref={navRef}
                className="max-w-7xl mx-auto px-6 flex gap-2 overflow-x-auto hide-scrollbar py-4"
            >
                {categories.map((cat) => (
                    <button
                        key={cat.id}
                        id={`pill-${cat.id}`}
                        data-hover
                        onClick={() => scrollTo(cat.id)}
                        className={`shrink-0 text-[0.6rem] uppercase tracking-[0.2em] font-medium
                                    px-6 py-2.5 border transition-all duration-300
                                    ${activeId === cat.id
                                ? 'bg-kayuba-gold text-kayuba-black border-kayuba-gold'
                                : 'bg-transparent text-kayuba-cream/50 border-white/[0.06] hover:border-kayuba-gold/40 hover:text-kayuba-gold'
                            }`}
                    >
                        {cat.name}
                    </button>
                ))}
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────
   MENU PAGE
───────────────────────────────────────────── */
export default function Menu() {
    const [categories, setCategories] = useState([]);
    const [allItems, setAllItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeCatId, setActiveCatId] = useState(null);
    const [menuHeroImage, setMenuHeroImage] = useState(null);

    /* Fetch categories + all items */
    useEffect(() => {
        const loadAll = async () => {
            try {
                setLoading(true);
                const [catRes, itemRes, heroRes] = await Promise.all([
                    api.get('menu/categories/public/'),
                    api.get('menu/items/?page_size=100&is_available=true'),
                    api.get('menu/menu-hero/')
                ]);

                const cats = catRes.data.results ?? catRes.data;
                const items = itemRes.data.results ?? itemRes.data;
                const heroes = heroRes.data.results ?? heroRes.data;

                setCategories(cats);
                setAllItems(items);
                if (cats.length) setActiveCatId(cats[0].id);
                if (heroes && heroes.length > 0 && heroes[0].image) {
                    setMenuHeroImage(heroes[0].image);
                }
            } catch (e) {
                setError('Impossible de charger le menu. Réessayez plus tard.');
            } finally {
                setLoading(false);
            }
        };
        loadAll();
    }, []);

    /* Track active category via IntersectionObserver */
    useEffect(() => {
        if (!categories.length) return;
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const id = Number(entry.target.id.replace('cat-', ''));
                        setActiveCatId(id);
                    }
                });
            },
            { rootMargin: '-25% 0px -65% 0px' }
        );
        categories.forEach((cat) => {
            const el = document.getElementById(`cat-${cat.id}`);
            if (el) observer.observe(el);
        });
        return () => observer.disconnect();
    }, [categories, loading]);

    const getItems = (catId) => allItems.filter((i) => i.category === catId);

    return (
        <PageLayout title="Menu">
            <div className="min-h-screen bg-gradient-to-b from-[#06100b] via-[#0b1611] to-[#040a07] relative overflow-hidden">
                {/* ── Rich Fine Dining Ambient Lighting (Z-0) ── */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
                    {/* Warm Amber top-right glow */}
                    <div className="absolute top-[10%] right-[-10%] w-[70vw] h-[70vw] max-w-[900px] bg-[radial-gradient(circle,rgba(212,175,55,0.06)_0%,transparent_70%)] rounded-full blur-[120px]" />

                    {/* Soft Emerald center-left glow */}
                    <div className="absolute top-[40%] left-[-20%] w-[90vw] h-[90vw] max-w-[1100px] bg-[radial-gradient(circle,rgba(13,43,28,0.25)_0%,transparent_60%)] rounded-full blur-[160px]" />

                    {/* Dark Olive warm ambient light */}
                    <div className="absolute top-[65%] right-[-15%] w-[80vw] h-[80vw] max-w-[1000px] bg-[radial-gradient(circle,rgba(26,46,34,0.18)_0%,transparent_75%)] rounded-full blur-[150px]" />

                    {/* Subtle bronze / charcoal texture light falloff at bottom */}
                    <div className="absolute bottom-[5%] left-[15%] w-[60vw] h-[60vw] max-w-[800px] bg-[radial-gradient(circle,rgba(168,137,42,0.04)_0%,transparent_70%)] rounded-full blur-[130px]" />
                </div>

                {/* ── Cinematic Menu Hero ── */}
                <MenuHero image={menuHeroImage} />

                {/* ── Category sticky nav ── */}
                <div id="menu-content">
                    {!loading && !error && categories.length > 0 && (
                        <CategoryNav categories={categories} activeId={activeCatId} />
                    )}
                </div>

                {/* ── Main content ── */}
                <div className="max-w-7xl mx-auto px-6 lg:px-10 py-20 md:py-28">

                    {/* Error state */}
                    {error && (
                        <div className="text-center py-24">
                            <p className="font-heading text-2xl text-kayuba-cream mb-4">
                                Une erreur est survenue
                            </p>
                            <p className="text-kayuba-cream/60 text-sm">{error}</p>
                        </div>
                    )}

                    {/* Loading skeleton */}
                    {loading && !error && (
                        <div className="space-y-28">
                            {[1, 2, 3].map((s) => (
                                <div key={s}>
                                    <div className="text-center mb-14 space-y-4">
                                        <div className="flex items-center justify-center gap-4">
                                            <div className="w-16 h-px bg-white/5" />
                                            <div className="w-2 h-2 bg-white/5 rounded-full" />
                                            <div className="w-16 h-px bg-white/5" />
                                        </div>
                                        <div className="h-3 w-24 bg-white/5 mx-auto animate-pulse" />
                                        <div className="h-10 w-56 bg-white/[0.03] mx-auto animate-pulse" />
                                    </div>
                                    {s % 2 === 1 && <CardSkeleton wide />}
                                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7 mt-8">
                                        {[1, 2, 3].map((c) => <CardSkeleton key={c} />)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Populated menu */}
                    {!loading && !error && (() => {
                        let globalIdx = 0;
                        return categories.map((cat, catIdx) => {
                            const items = getItems(cat.id);
                            if (!items.length) return null;
                            const section = (
                                <CategorySection
                                    key={cat.id}
                                    category={cat}
                                    items={items}
                                    globalIndex={globalIdx}
                                    sectionIndex={catIdx}
                                />
                            );
                            globalIdx += items.length;
                            return section;
                        });
                    })()}
                </div>

                {/* ── Elegant Footer CTA ── */}
                {!loading && !error && (
                    <section className="py-20 md:py-28 border-t border-white/[0.03]">
                        <div className="max-w-3xl mx-auto px-6 text-center">
                            <motion.div
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true }}
                                variants={fadeUp}
                            >
                                <div className="flex items-center justify-center gap-5 mb-6">
                                    <span className="w-12 h-px bg-kayuba-gold/30" />
                                    <span className="text-kayuba-gold text-sm">✦</span>
                                    <span className="w-12 h-px bg-kayuba-gold/30" />
                                </div>

                                <h3 className="font-heading text-3xl md:text-4xl text-kayuba-cream uppercase tracking-wider mb-4">
                                    Réservez Votre Table
                                </h3>
                                <p className="font-serif italic text-kayuba-cream/50 text-base md:text-lg mb-10 max-w-lg mx-auto">
                                    Vivez une expérience gastronomique inoubliable dans un cadre exceptionnel.
                                </p>
                                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                                    <Link to="/reservation" className="btn-gold px-10 py-3 text-[0.7rem] tracking-widest uppercase">
                                        Réserver Maintenant
                                    </Link>
                                    <Link to="/" className="btn-ghost px-10 py-3 text-[0.7rem] tracking-widest uppercase">
                                        Retour à l'Accueil
                                    </Link>
                                </div>
                            </motion.div>
                        </div>
                    </section>
                )}

                {/* ── Bottom signature ── */}
                <div className="text-center pb-16 px-6">
                    <p className="font-serif italic text-kayuba-cream/30 text-xs tracking-wider">
                        KAYUBA · Tous nos plats sont préparés avec des produits frais et de saison.
                    </p>
                </div>
            </div>
        </PageLayout>
    );
}
