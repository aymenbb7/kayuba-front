import { motion } from 'framer-motion';
import PageLayout from '../layouts/PageLayout';
import Hero from '../components/Hero';
import RecommendationSliders from '../components/RecommendationSliders';
import ReviewShowcase from '../components/ReviewShowcase';
import { useApi } from '../hooks/useApi';

const fadeUp = {
    hidden:  { opacity: 0, y: 32 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } },
};

const EDITORIAL_IMG = '/assets/images/editorial_1.png';

export default function Home() {
    const { data: homepageData, loading } = useApi('menu/homepage/');

    return (
        <PageLayout title="Accueil">
            <div className="relative min-h-screen bg-[#0a0a0a] overflow-hidden">
                {/* ── Soft luxury gold ambient gradients (No harsh dark vignette) ── */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
                    <div className="absolute top-[10%] left-1/2 -translate-x-1/2 w-[80vw] h-[80vw] bg-[radial-gradient(circle,rgba(212,175,55,0.05)_0%,transparent_70%)]" />
                    <div className="absolute top-[45%] left-[20%] w-[60vw] h-[60vw] bg-[radial-gradient(circle,rgba(212,175,55,0.03)_0%,transparent_75%)]" />
                    <div className="absolute bottom-[10%] right-[10%] w-[60vw] h-[60vw] bg-[radial-gradient(circle,rgba(212,175,55,0.04)_0%,transparent_70%)]" />
                </div>

                {/* ── Cinematic Hero (Dynamic) ── */}
                <Hero data={homepageData?.hero} loading={loading} />

                {/* ── Brand Story - Editorial Layout ── */}
                <section id="about" className="py-32 bg-transparent relative overflow-hidden z-10">
                    <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
                    {/* Image side - Asymmetrical, reduced to span exactly 5 columns for elegant breathing room */}
                    <motion.div 
                        initial={{ opacity: 0, x: -40 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: '-100px' }}
                        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                        className="relative lg:col-span-5 max-w-md mx-auto lg:max-w-none"
                    >
                        <div className="absolute -inset-4 border border-kayuba-gold/20 rounded-sm transform translate-x-4 translate-y-4" />
                        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm luxury-border bg-[#021319]">
                            <img 
                                src={homepageData?.vision?.image || EDITORIAL_IMG} 
                                alt="Culinary Art" 
                                className="w-full h-full object-cover opacity-90 scale-105 hover:scale-100 transition-transform duration-[2s]"
                                loading="lazy"
                            />
                        </div>
                        {/* Decorative floating gold accent near image */}
                        <motion.div
                            animate={{ y: [0, -15, 0], rotate: [0, 5, 0] }}
                            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                            className="absolute -right-8 -bottom-8 w-24 h-24 bg-kayuba-gold/10 blur-xl rounded-full"
                        />
                    </motion.div>

                    {/* Text side - Minimal, editorial, spanning exactly 6 columns on large screens */}
                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: '-80px' }}
                        variants={fadeUp}
                        className="lg:col-span-6 lg:col-start-7"
                    >
                        <p className="section-tag mb-8 flex items-center gap-4 text-kayuba-gold">
                            <span className="w-8 h-px bg-kayuba-gold"></span>
                            {homepageData?.vision?.tag || "Notre Vision"}
                        </p>
                        
                        <h2 className="font-heading text-[clamp(2.5rem,5vw,4.5rem)] uppercase tracking-wider
                                       text-kayuba-cream mb-10 leading-[1.1] text-glow-sm">
                            {homepageData?.vision?.title || "L'Élégance"}
                        </h2>

                        <div className="space-y-6 text-kayuba-cream/65 text-lg leading-[1.9] font-light whitespace-pre-line">
                            {homepageData?.vision?.description || "Chez KAYUBA, l'expérience gastronomique transcende la simple dégustation.\nNous créons une symphonie de saveurs méditerranéennes, présentées avec une précision artistique absolue.\n\nChaque assiette est une toile, chaque ingrédient une couleur soigneusement sélectionnée. Dans une atmosphère tamisée où le vert émeraude rencontre l'éclat de l'or, le temps s'arrête pour laisser place à l'émerveillement."}
                        </div>

                        {/* Stats row */}
                        <div className="mt-16 grid grid-cols-3 gap-8">
                            {[
                                { n: homepageData?.vision?.stat1_value || '12+',  l: homepageData?.vision?.stat1_label || "Années\nd'excellence" },
                                { n: homepageData?.vision?.stat2_value || '80+',  l: homepageData?.vision?.stat2_label || "Plats\ncréatifs"       },
                                { n: homepageData?.vision?.stat3_value || '4.9★', l: homepageData?.vision?.stat3_label || "Note\nmoyenne"         },
                            ].map(({ n, l }) => (
                                <div key={n} className="text-left relative before:absolute before:left-0 before:top-0 before:bottom-0 before:w-px before:bg-kayuba-gold/20 pl-6">
                                    <p className="font-heading text-3xl text-kayuba-gold mb-2">{n}</p>
                                    <p className="text-kayuba-cream/40 text-xs uppercase tracking-widest whitespace-pre-line leading-5">{l}</p>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* ── Customer Reviews Showcase ── */}
            <ReviewShowcase />

            {/* ── Dynamic Recommendation Sliders (API-driven) ── */}
            <div className="bg-transparent border-t border-white/[0.04] relative z-20">
                <RecommendationSliders sections={homepageData?.sections} loading={loading} />
            </div>

            </div>
        </PageLayout>
    );
}
