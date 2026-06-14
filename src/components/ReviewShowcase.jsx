import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { useApi } from '../hooks/useApi';

const ReviewShowcase = () => {
    const { data, loading } = useApi('ratings/homepage/');
    const [currentIndex, setCurrentIndex] = useState(0);

    const reviews = data?.reviews || [];
    const averageRating = data?.average_rating || 0;
    const totalReviews = data?.total_reviews || 0;

    useEffect(() => {
        if (reviews.length <= 1) return;
        
        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % reviews.length);
        }, 5000); // Auto-play every 5 seconds
        
        return () => clearInterval(timer);
    }, [reviews.length]);

    if (loading) return null;

    const handlePrevious = () => {
        setCurrentIndex((prev) => (prev === 0 ? reviews.length - 1 : prev - 1));
    };

    const handleNext = () => {
        setCurrentIndex((prev) => (prev + 1) % reviews.length);
    };

    return (
        <section className="py-24 bg-kayuba-black relative overflow-hidden border-t border-white/[0.04]">
            {/* Background elements */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] bg-[radial-gradient(circle,rgba(212,175,55,0.03)_0%,transparent_60%)] pointer-events-none" />
            
            <div className="max-w-5xl mx-auto px-6 relative z-10">
                <div className="text-center mb-16">
                    <p className="section-tag mb-4 flex items-center justify-center gap-4 text-kayuba-gold mx-auto">
                        <span className="w-8 h-px bg-kayuba-gold"></span>
                        Ce que disent nos clients
                        <span className="w-8 h-px bg-kayuba-gold"></span>
                    </p>
                    <h2 className="font-heading text-3xl md:text-4xl uppercase tracking-wider text-kayuba-cream mb-6">
                        Une Expérience Inoubliable
                    </h2>
                    
                    {totalReviews > 0 && (
                        <div className="flex items-center justify-center gap-3">
                            <span className="font-heading text-2xl text-kayuba-gold">{averageRating}</span>
                            <div className="flex gap-1">
                                {[...Array(5)].map((_, i) => (
                                    <Star 
                                        key={i} 
                                        size={18} 
                                        fill={i < Math.round(averageRating) ? 'currentColor' : 'none'} 
                                        className={i < Math.round(averageRating) ? 'text-kayuba-gold' : 'text-white/10'} 
                                    />
                                ))}
                            </div>
                            <span className="text-xs text-white/40 uppercase tracking-widest ml-2 border-l border-white/10 pl-3">
                                Basé sur {totalReviews} avis
                            </span>
                        </div>
                    )}
                </div>

                <div className="relative px-12 md:px-24">
                    {reviews.length === 0 ? (
                        <div className="text-center py-12">
                            <Quote className="w-12 h-12 text-kayuba-gold/10 mx-auto mb-6" />
                            <p className="text-kayuba-cream/50 font-serif italic text-lg">
                                Les avis de nos clients apparaîtront ici prochainement.
                            </p>
                        </div>
                    ) : (
                        <>
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentIndex}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ duration: 0.5 }}
                                    className="text-center"
                                >
                                    <Quote className="w-12 h-12 text-kayuba-gold/20 mx-auto mb-8" />
                                    
                                    <p className="font-serif italic text-xl md:text-3xl text-kayuba-cream/90 leading-relaxed mb-8 max-w-3xl mx-auto">
                                        "{reviews[currentIndex].review_text}"
                                    </p>
                                    
                                    <div className="flex flex-col items-center justify-center gap-2">
                                        <span className="uppercase tracking-widest text-kayuba-gold text-sm font-semibold">
                                            {reviews[currentIndex].customer_name}
                                        </span>
                                        <div className="flex items-center gap-1">
                                            {[...Array(5)].map((_, i) => (
                                                <Star 
                                                    key={i} 
                                                    size={12} 
                                                    fill={i < reviews[currentIndex].rating ? 'currentColor' : 'none'} 
                                                    className={i < reviews[currentIndex].rating ? 'text-kayuba-gold' : 'text-white/10'} 
                                                />
                                            ))}
                                        </div>
                                        <span className="text-[0.65rem] text-white/30 uppercase tracking-widest mt-1">
                                            Client Vérifié
                                        </span>
                                    </div>
                                </motion.div>
                            </AnimatePresence>

                            {/* Navigation buttons */}
                            {reviews.length > 1 && (
                                <>
                                    <button 
                                        onClick={handlePrevious}
                                        className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 border border-white/10 rounded-full flex items-center justify-center text-white/40 hover:text-kayuba-gold hover:border-kayuba-gold transition-all"
                                    >
                                        <ChevronLeft size={20} />
                                    </button>
                                    <button 
                                        onClick={handleNext}
                                        className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 border border-white/10 rounded-full flex items-center justify-center text-white/40 hover:text-kayuba-gold hover:border-kayuba-gold transition-all"
                                    >
                                        <ChevronRight size={20} />
                                    </button>
                                </>
                            )}
                        </>
                    )}
                </div>
                
                {/* Dots */}
                {reviews.length > 1 && (
                    <div className="flex justify-center gap-2 mt-12">
                        {reviews.map((_, i) => (
                            <button
                                key={i}
                                onClick={() => setCurrentIndex(i)}
                                className={`w-2 h-2 rounded-full transition-all ${
                                    i === currentIndex ? 'bg-kayuba-gold w-6' : 'bg-white/20 hover:bg-white/40'
                                }`}
                                aria-label={`Aller à l'avis ${i + 1}`}
                            />
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
};

export default ReviewShowcase;
