import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

// Curated food images by index to vary visuals
const FOOD_IMAGES = [
    'https://images.unsplash.com/photo-1544025162-811114bd4bfa?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=800',
];

function CompactRecommendCard({ item, index }) {
    const { addToCart } = useCart();
    const img = item.image || FOOD_IMAGES[index % FOOD_IMAGES.length];

    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.6, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="group flex items-stretch bg-kayuba-black border border-white/[0.03] hover:border-kayuba-gold/20 hover:bg-white/[0.02] transition-all duration-500 overflow-hidden relative h-44 md:h-48"
        >
            {/* Image Thumbnail (~48-50% width for cinematic presence) */}
            <div className="w-[48%] md:w-[50%] shrink-0 overflow-hidden relative bg-kayuba-deep">
                <img
                    src={img}
                    alt={item.name}
                    onError={(e) => { e.target.src = FOOD_IMAGES[index % FOOD_IMAGES.length]; }}
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-[1500ms] ease-out opacity-85 group-hover:opacity-100"
                />
                {/* Gold left border accent */}
                <div className="absolute top-0 bottom-0 left-0 w-0 bg-kayuba-gold group-hover:w-1 transition-all duration-300 z-10" />
            </div>

            {/* Content */}
            <div className="flex-1 p-5 md:p-6 flex flex-col justify-center">
                <p className="text-[0.6rem] md:text-[0.65rem] uppercase tracking-widest text-kayuba-gold/60 mb-2 line-clamp-1">{item.category_name || 'Notre sélection'}</p>
                <h3 className="font-heading text-base md:text-lg text-kayuba-cream mb-3 line-clamp-2 leading-snug">
                    {item.name}
                </h3>
                
                <div className="mt-auto flex items-center justify-between pt-3 border-t border-white/[0.02]">
                    <span className="text-kayuba-gold font-medium text-sm">
                        {Number(item.price).toLocaleString('fr-DZ', { style: 'currency', currency: 'DZD', maximumFractionDigits: 0 })}
                    </span>
                    <button
                        onClick={() => addToCart(item)}
                        className="text-[0.65rem] uppercase tracking-widest text-kayuba-cream/50 hover:text-kayuba-gold transition-colors duration-300"
                    >
                        Ajouter
                    </button>
                </div>
            </div>
        </motion.div>
    );
}

// Skeleton loader for horizontal cards
function SliderSkeleton() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
                <div key={i} className="flex h-48 bg-white/[0.02] border border-white/5 animate-pulse">
                    <div className="w-[50%] bg-white/[0.04]" />
                    <div className="flex-1 p-6 space-y-3">
                        <div className="h-2 w-16 bg-white/[0.04]" />
                        <div className="h-4 w-3/4 bg-white/[0.04]" />
                        <div className="h-3 w-1/4 bg-white/[0.04] mt-auto" />
                    </div>
                </div>
            ))}
        </div>
    );
}

export default function RecommendationSliders({ sections, loading }) {
    if (loading) return <div className="max-w-7xl mx-auto px-6 lg:px-12 py-20"><SliderSkeleton /></div>;
    if (!sections || sections.length === 0) return null;

    return (
        <div className="bg-transparent">
            {sections.map((section, si) => (
                <section key={section.id} className="py-16 md:py-20 border-b border-white/[0.04] last:border-b-0">
                    <div className="max-w-7xl mx-auto px-6 lg:px-12">
                        {/* Section header */}
                        <div className="mb-10 flex items-end justify-between">
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.7 }}
                            >
                                {section.subtitle && <p className="section-tag mb-2 text-kayuba-gold/80">{section.subtitle}</p>}
                                <h2 className="font-heading text-3xl md:text-4xl uppercase tracking-wider text-kayuba-cream leading-none">
                                    {section.title}
                                </h2>
                                {section.description && <p className="mt-4 text-white/50 text-sm max-w-2xl leading-relaxed">{section.description}</p>}
                            </motion.div>
                            {section.button_text && section.button_link && (
                                <Link
                                    to={section.button_link}
                                    className="hidden md:flex items-center gap-2 text-[0.7rem] uppercase tracking-widest text-kayuba-cream/40 hover:text-kayuba-gold transition-colors duration-300 mb-1"
                                >
                                    {section.button_text} <ChevronRight className="w-3.5 h-3.5" />
                                </Link>
                            )}
                        </div>

                        {/* Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7">
                            {section.items_detail && section.items_detail.map((item, i) => (
                                <CompactRecommendCard key={item.id} item={item} index={i + si * 4} />
                            ))}
                            {(!section.items_detail || section.items_detail.length === 0) && (
                                <div className="col-span-full text-center py-10 text-white/30 text-sm">
                                    Aucun produit dans cette section.
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            ))}
        </div>
    );
}
