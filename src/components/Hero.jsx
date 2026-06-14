import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown } from 'lucide-react';

const HERO_IMG = '/assets/images/hero_plate.png';

const FloatingElement = ({ delay, duration, yRange, xRange, scale, opacity, className }) => (
    <motion.div
        className={`absolute rounded-full pointer-events-none ${className}`}
        initial={{ opacity: 0 }}
        animate={{ 
            opacity: [opacity * 0.5, opacity, opacity * 0.5],
            y: yRange,
            x: xRange,
            rotate: [0, 90, 180, 270, 360],
            scale: [scale * 0.8, scale, scale * 0.8]
        }}
        transition={{
            opacity: { duration: duration * 1.5, repeat: Infinity, ease: 'easeInOut' },
            y: { duration: duration, repeat: Infinity, ease: 'easeInOut', repeatType: 'reverse' },
            x: { duration: duration * 1.2, repeat: Infinity, ease: 'easeInOut', repeatType: 'reverse' },
            rotate: { duration: duration * 2, repeat: Infinity, ease: 'linear' },
            scale: { duration: duration, repeat: Infinity, ease: 'easeInOut', repeatType: 'reverse' },
            delay: delay
        }}
    />
);

export default function Hero({ data, loading }) {
    const ref  = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
    const bgY  = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
    const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

    const HERO_IMG = '/assets/images/hero_plate.png';
    const bgImage = data?.background_image || HERO_IMG;
    const title = data?.title || 'KAYUBA';
    const subtitle = data?.subtitle || "\"Une nouvelle expérience culinaire au cœur de l'élégance méditerranéenne.\"";
    const btn1Text = data?.primary_button_text || 'Explorer le Menu';
    const btn1Link = data?.primary_button_link || '/menu';
    const btn2Text = data?.secondary_button_text || 'Réserver une table';
    const btn2Link = data?.secondary_button_link || '/reservation';

    if (data && !data.is_visible) return null;

    return (
        <section
            ref={ref}
            className="relative h-screen min-h-[700px] flex flex-col items-center justify-center overflow-hidden bg-transparent"
        >
            {/* ── Parallax background ── */}
            <motion.div style={{ y: bgY }} className="absolute inset-0 will-change-transform z-0">
                <img
                    src={bgImage}
                    alt="KAYUBA Restaurant"
                    className="w-full h-full object-cover scale-110 opacity-70 mix-blend-luminosity"
                    loading="eager"
                />
            </motion.div>

            {/* Clean, subtle lighting overlays (No heavy dark overlays) */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0a0a0a]/40 z-1 pointer-events-none" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.05)_0%,transparent_70%)] z-1 pointer-events-none" />

            {/* ── Content ── */}
            <motion.div
                style={{ opacity }}
                className="relative z-10 flex flex-col items-center text-center px-6 max-w-5xl mx-auto"
            >
                {/* Eyebrow */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="section-tag mb-8"
                >
                    Alger · Restaurant de luxe
                </motion.p>

                {/* Main title */}
                <motion.h1
                    initial={{ opacity: 0, y: 40, filter: 'blur(8px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ duration: 1.2, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="text-glow font-heading font-bold uppercase
                               text-[clamp(3.5rem,12vw,9rem)] leading-none tracking-[0.06em]
                               text-kayuba-cream"
                >
                    {title}
                </motion.h1>

                {/* Sub-line */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-6 font-serif italic text-[clamp(1.1rem,2.5vw,1.6rem)]
                               text-kayuba-cream/75 max-w-xl leading-relaxed"
                >
                    {subtitle}
                </motion.p>

                {/* Divider ornament */}
                <motion.div
                    initial={{ scaleX: 0, opacity: 0 }}
                    animate={{ scaleX: 1, opacity: 1 }}
                    transition={{ duration: 0.9, delay: 1.1, ease: 'easeOut' }}
                    className="mt-10 mb-10 flex items-center gap-4"
                >
                    <span className="h-px w-16 bg-kayuba-gold/40 block" />
                    <span className="text-kayuba-gold text-lg">✦</span>
                    <span className="h-px w-16 bg-kayuba-gold/40 block" />
                </motion.div>

                {/* CTAs */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 1.3, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-col sm:flex-row items-center gap-4"
                >
                    {btn1Text && btn1Link && (
                        <Link to={btn1Link} className="btn-gold min-w-[200px]">
                            {btn1Text}
                        </Link>
                    )}
                    {btn2Text && btn2Link && (
                        <Link to={btn2Link} className="btn-ghost min-w-[200px]">
                            {btn2Text}
                        </Link>
                    )}
                </motion.div>
            </motion.div>

            {/* ── Scroll indicator ── */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2.2, duration: 1 }}
                className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2
                           text-kayuba-cream/30 hover:text-kayuba-gold transition-colors duration-500"
            >
                <span className="section-tag text-[0.6rem]">Défiler</span>
                <motion.div
                    animate={{ y: [0, 8, 0] }}
                    transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                >
                    <ArrowDown className="w-4 h-4" />
                </motion.div>
            </motion.div>
        </section>
    );
}
