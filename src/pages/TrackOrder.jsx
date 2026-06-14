import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, ChefHat, Truck, CheckCircle2, PackageX, PackageSearch, ChevronRight, ShoppingBag, MapPin, AlertCircle, ArrowLeft, Bookmark, Star } from 'lucide-react';
import PageLayout from '../layouts/PageLayout';
import api from '../services/api';
import { formatPrice } from '../utils/session';
import { toast } from 'react-hot-toast';

const STATUS_STAGES = [
    { id: 'pending',    label: 'En attente',   icon: Clock },
    { id: 'confirmed',  label: 'Confirmée',    icon: CheckCircle2 },
    { id: 'preparing',  label: 'Préparation',  icon: ChefHat },
    { id: 'on_the_way', label: 'En livraison', icon: Truck },
    { id: 'delivered',  label: 'Livrée',       icon: CheckCircle2 },
];

const LS_KEY = 'kayuba_orders_tracking';
const CLEANUP_DELAY_MS = 60 * 60 * 1000; // 1 hour
const CLEANABLE_STATUSES = ['delivered', 'cancelled', 'confirmed'];

// ─── Utility: stamp first_seen_at when customer first sees a cleanable order
function stampFirstSeen(trackingCodes) {
    const saved = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
    let modified = false;
    const codes = Array.isArray(trackingCodes) ? trackingCodes : [trackingCodes];
    const updated = saved.map(item => {
        if (codes.includes(item.tracking_code) && CLEANABLE_STATUSES.includes(item.status) && !item.first_seen_at) {
            modified = true;
            return { ...item, first_seen_at: Date.now() };
        }
        return item;
    });
    if (modified) {
        localStorage.setItem(LS_KEY, JSON.stringify(updated));
    }
}

// ─── Utility: remove expired orders (>1 hour after first view)
function purgeExpiredOrders() {
    const saved = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
    const now = Date.now();
    const cleaned = saved.filter(item => {
        if (!CLEANABLE_STATUSES.includes(item.status)) return true;       // active → always keep
        if (!item.first_seen_at) return true;                             // not yet viewed → keep
        return (now - item.first_seen_at) < CLEANUP_DELAY_MS;             // < 1 hour → keep
    });
    if (cleaned.length !== saved.length) {
        localStorage.setItem(LS_KEY, JSON.stringify(cleaned));
    }
    return cleaned;
}

function isExpiringSoon(ord, nowTime) {
    if (!ord || !ord._savedMeta || !ord._savedMeta.first_seen_at) return false;
    const age = nowTime - ord._savedMeta.first_seen_at;
    return age > (CLEANUP_DELAY_MS - 5 * 60 * 1000) && age < CLEANUP_DELAY_MS;
}

const STATUS_LABEL = { pending:'En attente', confirmed:'Confirmée', preparing:'En préparation', on_the_way:'En livraison', delivered:'Livrée', cancelled:'Annulée' };
const STATUS_BADGE = {
    pending:    'text-amber-400   border-amber-500/20  bg-amber-500/5',
    confirmed:  'text-blue-400    border-blue-500/20   bg-blue-500/5',
    preparing:  'text-orange-400  border-orange-500/20 bg-orange-500/5',
    on_the_way: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5 animate-pulse',
    delivered:  'text-emerald-500 border-emerald-500/30 bg-emerald-500/10',
    cancelled:  'text-white/30    border-white/10      bg-white/5',
};

export default function TrackOrder() {
    const { trackingCode } = useParams();
    const navigate = useNavigate();
    const [searchCode,   setSearchCode]   = useState('');
    const [ordersList,   setOrdersList]   = useState([]);
    const [focusedOrder, setFocusedOrder] = useState(null);
    const [loading,      setLoading]      = useState(false);
    const [error,        setError]        = useState('');
    const [nowTick,      setNowTick]      = useState(Date.now());
    
    // Review State
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewText, setReviewText] = useState('');
    const [submittingReview, setSubmittingReview] = useState(false);
    const [reviewSubmitted, setReviewSubmitted] = useState(false);

    useEffect(() => { loadAndRefresh(); }, [trackingCode]);

    useEffect(() => {
        const interval = setInterval(() => {
            setNowTick(Date.now());
            const saved = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
            const oldLength = saved.length;
            const purged = purgeExpiredOrders();
            if (purged.length !== oldLength) {
                const purgedCodes = new Set(purged.map(i => i.tracking_code));
                setOrdersList(prev => prev.filter(o => purgedCodes.has(o.tracking_code || o.tracking_number)));
            }
        }, 10000);
        return () => clearInterval(interval);
    }, []);

    const loadAndRefresh = async () => {
        setLoading(true);
        setError('');

        // 1. Purge stale completed orders before fetching
        const saved = purgeExpiredOrders();
        const cleanCode = trackingCode ? trackingCode.trim().toUpperCase() : null;

        // 2. Refresh all saved orders from API
        const fetchedList = [];
        const validCodes  = [];

        for (const item of saved) {
            try {
                const { data: ord } = await api.get(`orders/track/${item.tracking_code}/`);

                // Update the saved item with latest status so purge stays accurate
                const updatedItem = { ...item, status: ord.status };
                validCodes.push(updatedItem);
                fetchedList.push({ ...ord, _savedMeta: updatedItem });
            } catch (err) {
                if (err.response?.status !== 404) validCodes.push(item);
            }
        }

        // Persist refreshed metadata
        localStorage.setItem(LS_KEY, JSON.stringify(validCodes));

        // 3. Run purge again now that statuses are updated, then filter list
        const nowPurged = purgeExpiredOrders();
        const nowPurgedCodes = new Set(nowPurged.map(i => i.tracking_code));
        let visibleList = fetchedList
            .filter(o => nowPurgedCodes.has(o.tracking_code || o.tracking_number))
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

        // 4. Handle focused mode from URL param
        if (cleanCode) {
            const found = visibleList.find(o => o.tracking_code === cleanCode || o.tracking_number === cleanCode);
            if (found) {
                setFocusedOrder(found);
            } else {
                // Not in saved list → direct API fetch (shared link)
                try {
                    const { data: ord } = await api.get(`orders/track/${cleanCode}/`);
                    setFocusedOrder(ord);
                } catch {
                    setError("Commande introuvable. Veuillez vérifier votre code de suivi.");
                    setFocusedOrder(null);
                }
            }
        } else {
            setFocusedOrder(null);
        }

        // 5. STAMP FIRST SEEN for all visible
        const visibleCodesToStamp = visibleList.map(o => o.tracking_code || o.tracking_number);
        stampFirstSeen(visibleCodesToStamp);
        
        // Refresh _savedMeta in visibleList to have the new first_seen_at
        const finalSaved = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
        const metaMap = {};
        finalSaved.forEach(i => metaMap[i.tracking_code] = i);
        visibleList = visibleList.map(o => ({
            ...o,
            _savedMeta: metaMap[o.tracking_code || o.tracking_number] || o._savedMeta
        }));
        
        if (cleanCode) {
            const found = visibleList.find(o => o.tracking_code === cleanCode || o.tracking_number === cleanCode);
            if (found) setFocusedOrder(found);
        }

        setOrdersList(visibleList);
        setLoading(false);
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        const code = searchCode.trim().toUpperCase();
        if (!code) return;
        setLoading(true);
        setError('');

        const found = ordersList.find(o => o.tracking_code === code || o.tracking_number === code);
        if (found) {
            setFocusedOrder(found);
            stampFirstSeen(code);
            setSearchCode('');
            navigate(`/track-order/${code}`);
            setLoading(false);
            return;
        }

        try {
            const { data: ord } = await api.get(`orders/track/${code}/`);
            setFocusedOrder(ord);
            setSearchCode('');
            navigate(`/track-order/${ord.tracking_code || ord.tracking_number}`);
        } catch {
            setError("Code de suivi introuvable. Veuillez vérifier et réessayer.");
        } finally {
            setLoading(false);
        }
    };

    const handleSaveOrder = () => {
        if (!focusedOrder) return;
        const tn = focusedOrder.tracking_code || focusedOrder.tracking_number;
        const saved = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
        if (saved.some(o => o.tracking_code === tn)) { toast.error("Déjà dans vos suivis."); return; }
        const entry = { tracking_code: tn, date: focusedOrder.created_at, status: focusedOrder.status, summary: focusedOrder.items?.map(i => `${i.quantity}x ${i.menu_item_name}`).join(', ') || '' };
        localStorage.setItem(LS_KEY, JSON.stringify([entry, ...saved].slice(0, 10)));
        stampFirstSeen(tn);
        toast.success("Commande enregistrée dans vos suivis !");
        loadAndRefresh();
    };

    const handleBackToOrders = () => { setFocusedOrder(null); navigate('/track-order'); };
    const getStageIndex = s => s === 'cancelled' ? -1 : STATUS_STAGES.findIndex(st => st.id === s);
    const isSaved = focusedOrder ? ordersList.some(o => o.tracking_code === (focusedOrder.tracking_code || focusedOrder.tracking_number)) : false;

    const handleSubmitReview = async () => {
        if (!focusedOrder || submittingReview) return;
        setSubmittingReview(true);
        try {
            await api.post('ratings/', {
                tracking_code: focusedOrder.tracking_code || focusedOrder.tracking_number,
                rating: reviewRating,
                review_text: reviewText
            });
            setReviewSubmitted(true);
            setFocusedOrder(prev => ({ ...prev, has_rating: true }));
        } catch (err) {
            const errData = err.response?.data;
            let msg = "Erreur lors de l'envoi de l'avis.";
            if (errData) {
                if (errData.error) msg = errData.error;
                else if (typeof errData === 'object') {
                    const firstKey = Object.keys(errData)[0];
                    if (Array.isArray(errData[firstKey])) {
                        msg = errData[firstKey][0];
                    } else if (errData.detail) {
                        msg = errData.detail;
                    } else if (typeof errData[firstKey] === 'string') {
                        msg = errData[firstKey];
                    }
                }
            }
            toast.error(msg);
        } finally {
            setSubmittingReview(false);
        }
    };

    return (
        <PageLayout title="Suivi de Commande">
            <div className="min-h-screen bg-kayuba-black pt-32 pb-20 relative overflow-hidden">
                <div className="absolute inset-0 z-0 pointer-events-none">
                    <div className="absolute inset-0 bg-gradient-to-t from-kayuba-black via-kayuba-black/90 to-transparent" />
                </div>

                <div className="max-w-4xl mx-auto px-6 relative z-10 space-y-12">
                    {/* Header */}
                    <div className="text-center">
                        <h1 className="font-heading text-4xl md:text-5xl text-kayuba-cream uppercase tracking-widest mb-4">Suivi de Commande</h1>
                        <p className="text-kayuba-cream/40 font-serif italic text-xs mb-8">Suivez en temps réel l'avancement de votre commande gastronomique.</p>
                        <form onSubmit={handleSearch} className="max-w-md mx-auto relative flex items-center">
                            <PackageSearch className="absolute left-4 w-4 h-4 text-kayuba-cream/40" />
                            <input type="text" value={searchCode} onChange={e => setSearchCode(e.target.value)}
                                placeholder="Rechercher code (ex: KYB-12345)..."
                                className="w-full bg-black/40 border border-white/10 rounded-none py-3.5 pl-11 pr-32 text-kayuba-cream text-xs focus:border-kayuba-gold outline-none transition-colors uppercase placeholder-white/20" />
                            <button type="submit" className="absolute right-1 top-1 bottom-1 px-6 bg-kayuba-gold text-kayuba-black uppercase tracking-widest text-[0.65rem] font-bold hover:bg-transparent hover:text-kayuba-gold border border-kayuba-gold transition-colors">
                                Rechercher
                            </button>
                        </form>
                    </div>

                    {loading && !focusedOrder && (
                        <div className="flex justify-center py-10">
                            <div className="w-8 h-8 border border-kayuba-gold border-t-transparent rounded-full animate-spin" />
                        </div>
                    )}

                    {error && (
                        <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }}
                            className="text-center py-6 bg-red-950/10 border border-red-900/20 p-6 max-w-md mx-auto">
                            <AlertCircle className="w-10 h-10 text-red-500/50 mx-auto mb-2" />
                            <p className="text-red-400 text-xs">{error}</p>
                            {trackingCode && (
                                <button onClick={handleBackToOrders} className="mt-4 text-[0.6rem] uppercase tracking-widest text-kayuba-gold hover:underline flex items-center gap-1.5 mx-auto font-bold">
                                    <ArrowLeft size={10} /> Retour à mes commandes
                                </button>
                            )}
                        </motion.div>
                    )}

                    {/* SINGLE MODE SWITCH — only one renders at a time */}
                    <AnimatePresence mode="wait">
                        {focusedOrder ? (
                            /* ── FOCUSED MODE ── */
                            <motion.div key="focused"
                                initial={{ opacity:0, scale:0.96, filter:'blur(4px)' }}
                                animate={{ opacity:1, scale:1,    filter:'blur(0)' }}
                                exit={{    opacity:0, scale:0.96, filter:'blur(4px)' }}
                                transition={{ duration:0.3 }}
                                className="space-y-6 max-w-2xl mx-auto">

                                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                                    <button onClick={handleBackToOrders} className="text-[0.65rem] uppercase tracking-widest text-kayuba-gold hover:text-white transition-colors flex items-center gap-2 font-bold py-2">
                                        <ArrowLeft size={14} /> Retour à mes commandes
                                    </button>
                                    <div className="flex items-center gap-3">
                                        {!isSaved && (
                                            <button onClick={handleSaveOrder} className="text-[0.58rem] uppercase tracking-widest border border-kayuba-gold/30 text-kayuba-gold hover:bg-kayuba-gold hover:text-kayuba-black transition-all px-2.5 py-1 flex items-center gap-1 font-bold">
                                                <Bookmark size={11} /> Mémoriser
                                            </button>
                                        )}
                                        <span className={`px-2.5 py-0.5 text-[0.55rem] uppercase tracking-widest border font-semibold ${STATUS_BADGE[focusedOrder.status] || ''}`}>
                                            {STATUS_LABEL[focusedOrder.status] || focusedOrder.status}
                                        </span>
                                    </div>
                                </div>

                                <div className="glass-dark border border-kayuba-gold/20 p-8 shadow-2xl relative overflow-hidden">
                                    <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-kayuba-gold/50 to-transparent" />

                                    {isExpiringSoon(focusedOrder, nowTick) && (
                                        <div className="mb-6 px-4 py-2 bg-kayuba-gold/5 border border-kayuba-gold/20 flex items-center justify-center gap-2">
                                            <Clock size={14} className="text-kayuba-gold animate-pulse" />
                                            <span className="text-[0.65rem] text-kayuba-gold uppercase tracking-widest font-semibold">Cette commande expirera bientôt.</span>
                                        </div>
                                    )}

                                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 pb-6 border-b border-white/5 gap-4">
                                        <div>
                                            <p className="text-[0.55rem] text-white/40 uppercase tracking-widest mb-0.5">Numéro de suivi</p>
                                            <p className="text-xl font-mono text-kayuba-gold font-bold">{focusedOrder.tracking_code || focusedOrder.tracking_number}</p>
                                        </div>
                                        <div className="sm:text-right">
                                            <p className="text-[0.55rem] text-white/40 uppercase tracking-widest mb-0.5">Date de la commande</p>
                                            <p className="text-xs text-white/80">{new Date(focusedOrder.created_at).toLocaleString('fr-FR')}</p>
                                        </div>
                                    </div>

                                    {focusedOrder.status === 'cancelled' ? (
                                        <div className="py-8 text-center bg-red-950/10 border border-red-900/20 p-4">
                                            <PackageX className="w-12 h-12 mx-auto mb-2 opacity-50 text-red-400" />
                                            <h3 className="text-xs font-heading uppercase tracking-widest text-red-400">Commande Annulée</h3>
                                            <p className="text-[0.65rem] text-red-200/60 mt-1">Cette commande a été annulée.</p>
                                        </div>
                                    ) : (
                                        <div className="relative py-6">
                                            <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-white/5 -translate-y-1/2 hidden md:block">
                                                <motion.div className="h-full bg-kayuba-gold"
                                                    initial={{ width:0 }}
                                                    animate={{ width:`${(getStageIndex(focusedOrder.status) / (STATUS_STAGES.length - 1)) * 100}%` }}
                                                    transition={{ duration:1, ease:'easeOut' }} />
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-5 gap-6 md:gap-0 relative z-10">
                                                {STATUS_STAGES.map((stage, idx) => {
                                                    const cur = getStageIndex(focusedOrder.status);
                                                    const isActive = idx <= cur, isCurrent = idx === cur;
                                                    const Icon = stage.icon;
                                                    return (
                                                        <div key={stage.id} className="flex md:flex-col items-center md:justify-center gap-3 relative">
                                                            {idx < STATUS_STAGES.length - 1 && <div className={`absolute left-4 top-10 bottom-[-1.5rem] w-[1px] md:hidden ${isActive ? 'bg-kayuba-gold':'bg-white/5'}`} />}
                                                            <div className={`w-9 h-9 md:w-11 md:h-11 rounded-full flex items-center justify-center border bg-kayuba-black z-10 transition-all duration-300 ${isActive?'border-kayuba-gold text-kayuba-gold':'border-white/10 text-white/20'} ${isCurrent?'shadow-[0_0_15px_rgba(212,175,55,0.35)]':''}`}>
                                                                <Icon size={isCurrent?16:14} className={isCurrent?'animate-pulse':''} />
                                                            </div>
                                                            <p className={`text-[0.55rem] uppercase tracking-widest font-semibold md:text-center ${isActive?'text-kayuba-cream':'text-white/30'}`}>{stage.label}</p>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-white/5 mt-6 text-xs text-white/70">
                                        <div className="space-y-3">
                                            <h4 className="text-[0.65rem] uppercase tracking-widest text-kayuba-gold font-bold">Articles commandés</h4>
                                            <div className="space-y-2 bg-black/20 p-4 border border-white/5">
                                                {focusedOrder.items?.map(item => (
                                                    <div key={item.id} className="flex justify-between text-[0.7rem] border-b border-white/[0.03] pb-1.5 last:border-b-0 last:pb-0">
                                                        <span>{item.quantity}x {item.menu_item_name || 'Article'}</span>
                                                        <span className="font-mono text-white/50">{formatPrice(item.price * item.quantity)}</span>
                                                    </div>
                                                ))}
                                                <div className="flex justify-between text-[0.75rem] font-bold border-t border-white/10 pt-2 text-kayuba-gold">
                                                    <span>Total</span><span>{formatPrice(focusedOrder.total_price)}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <h4 className="text-[0.65rem] uppercase tracking-widest text-kayuba-gold font-bold">Informations de livraison</h4>
                                            <div className="bg-black/20 p-4 border border-white/5 space-y-3 text-[0.7rem]">
                                                <div><span className="text-white/40 text-[0.55rem] uppercase block mb-0.5">Destinataire :</span><span className="text-white/80">{focusedOrder.customer_name}</span></div>
                                                <div><span className="text-white/40 text-[0.55rem] uppercase block mb-0.5">Téléphone :</span><span className="text-white/80">{focusedOrder.phone_number}</span></div>
                                                <div>
                                                    <span className="text-white/40 text-[0.55rem] uppercase block mb-0.5">Adresse :</span>
                                                    <p className="flex items-start gap-1.5 text-white/80 mt-0.5"><MapPin size={12} className="text-kayuba-gold shrink-0 mt-0.5" /><span>{focusedOrder.delivery_address}</span></p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* REVIEW SECTION */}
                                {focusedOrder.status === 'delivered' && (
                                    <div className="glass-dark border border-kayuba-gold/20 p-8 shadow-2xl relative overflow-hidden">
                                        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-kayuba-gold/50 to-transparent" />
                                        
                                        {(focusedOrder.has_rating || reviewSubmitted) ? (
                                            <div className="text-center py-6">
                                                <h3 className="font-heading text-xl text-kayuba-gold mb-4">Merci pour votre avis ❤️</h3>
                                                <div className="flex justify-center gap-1 mb-4">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star key={i} size={20} className={i < reviewRating ? "text-kayuba-gold fill-kayuba-gold" : "text-white/20"} />
                                                    ))}
                                                </div>
                                                <p className="text-white/80 italic text-sm mb-4">"{reviewText || 'Votre avis a bien été enregistré.'}"</p>
                                                <p className="text-[0.65rem] text-white/40 uppercase tracking-widest">Votre avis est en attente de validation.</p>
                                            </div>
                                        ) : (
                                            <div className="space-y-6">
                                                <h3 className="font-heading text-lg text-kayuba-cream uppercase tracking-widest text-center">⭐ Comment s'est passée votre expérience chez KAYUBA ?</h3>
                                                
                                                <div className="flex justify-center gap-2">
                                                    {[...Array(5)].map((_, i) => (
                                                        <button 
                                                            key={i} 
                                                            onClick={() => setReviewRating(i + 1)}
                                                            className="hover:scale-110 transition-transform"
                                                        >
                                                            <Star size={32} className={i < reviewRating ? "text-kayuba-gold fill-kayuba-gold" : "text-white/20 hover:text-kayuba-gold/50"} />
                                                        </button>
                                                    ))}
                                                </div>

                                                <div>
                                                    <label className="block text-[0.65rem] uppercase tracking-widest text-white/40 mb-2 text-center">Votre commentaire :</label>
                                                    <textarea 
                                                        value={reviewText}
                                                        onChange={(e) => setReviewText(e.target.value)}
                                                        rows="3"
                                                        placeholder="Partagez votre expérience avec nous..."
                                                        className="w-full bg-black/40 border border-white/10 p-4 text-sm text-kayuba-cream focus:border-kayuba-gold focus:outline-none transition-colors resize-none placeholder-white/20"
                                                    />
                                                </div>

                                                <button 
                                                    onClick={handleSubmitReview}
                                                    disabled={submittingReview || !reviewText.trim()}
                                                    className="w-full py-4 bg-kayuba-gold text-kayuba-black uppercase tracking-widest text-xs font-bold hover:bg-yellow-500 transition-colors disabled:opacity-50"
                                                >
                                                    {submittingReview ? 'Envoi en cours...' : 'Envoyer mon avis'}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </motion.div>
                        ) : (
                            /* ── LIST MODE ── */
                            <motion.div key="list"
                                initial={{ opacity:0, scale:0.98, filter:'blur(4px)' }}
                                animate={{ opacity:1, scale:1,    filter:'blur(0)' }}
                                exit={{    opacity:0, scale:0.98, filter:'blur(4px)' }}
                                transition={{ duration:0.3 }}
                                className="space-y-6">

                                {ordersList.length > 0 ? (
                                    <div className="space-y-6">
                                        <h3 className="text-[0.65rem] uppercase tracking-widest text-white/50 font-bold border-b border-white/5 pb-2">Mes commandes récentes</h3>
                                        <div className="grid grid-cols-1 gap-4">
                                            <AnimatePresence>
                                                {ordersList.map(ord => {
                                                    const code = ord.tracking_code || ord.tracking_number;
                                                    return (
                                                        <motion.div key={code} layout
                                                            initial={{ opacity:0, y:12 }}
                                                            animate={{ opacity:1, y:0 }}
                                                            exit={{ opacity:0, scale:0.95, filter:'blur(4px)', height:0, marginBottom:0 }}
                                                            transition={{ duration:0.35 }}
                                                            onClick={() => navigate(`/track-order/${code}`)}
                                                            className="glass-dark border border-kayuba-gold/10 hover:border-kayuba-gold/40 transition-all duration-300 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer relative group overflow-hidden">

                                                            <div className="absolute top-0 left-0 w-0 group-hover:w-full h-[1px] bg-gradient-to-r from-transparent via-kayuba-gold/50 to-transparent transition-all duration-500" />

                                                            <div className="flex flex-wrap items-center gap-4 sm:gap-6 relative z-10">
                                                                <div>
                                                                    <span className="text-[0.55rem] uppercase tracking-widest text-white/40 block">Code</span>
                                                                    <span className="text-xs font-mono text-kayuba-gold font-bold group-hover:text-white transition-colors">{code}</span>
                                                                </div>
                                                                <span className="text-white/10 hidden sm:inline">|</span>
                                                                <div>
                                                                    <span className="text-[0.55rem] uppercase tracking-widest text-white/40 block">Date</span>
                                                                    <span className="text-xs text-white/80">{new Date(ord.created_at).toLocaleDateString('fr-FR')}</span>
                                                                </div>
                                                                <span className="text-white/10 hidden sm:inline">|</span>
                                                                <div>
                                                                    <span className="text-[0.55rem] uppercase tracking-widest text-white/40 block">Résumé</span>
                                                                    <span className="text-xs text-white/60 line-clamp-1 max-w-[200px] sm:max-w-xs font-serif italic">
                                                                        {ord.items?.map(i => `${i.quantity}x ${i.menu_item_name}`).join(', ') || 'Articles'}
                                                                    </span>
                                                                </div>
                                                            </div>

                                                            <div className="flex items-center gap-4 justify-between sm:justify-end relative z-10">
                                                                <div className="text-right">
                                                                    <span className="text-[0.55rem] uppercase tracking-widest text-white/40 block">Total</span>
                                                                    <span className="text-xs font-bold text-kayuba-gold">{formatPrice(ord.total_price)}</span>
                                                                </div>
                                                                <span className={`px-2 py-0.5 text-[0.55rem] uppercase tracking-widest border font-semibold ${STATUS_BADGE[ord.status] || ''}`}>
                                                                    {STATUS_LABEL[ord.status] || ord.status}
                                                                </span>
                                                                <ChevronRight size={14} className="text-white/30 group-hover:text-kayuba-gold transition-colors hidden sm:block" />
                                                            </div>
                                                            
                                                            <AnimatePresence>
                                                                {isExpiringSoon(ord, nowTick) && (
                                                                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="absolute bottom-0 left-0 w-full text-center bg-kayuba-gold/5 border-t border-kayuba-gold/10 text-kayuba-gold text-[0.55rem] uppercase tracking-widest py-1 flex justify-center items-center gap-2">
                                                                        <Clock size={10} className="animate-pulse" /> Cette commande expirera bientôt.
                                                                    </motion.div>
                                                                )}
                                                            </AnimatePresence>
                                                        </motion.div>
                                                    );
                                                })}
                                            </AnimatePresence>
                                        </div>
                                    </div>
                                ) : !loading && (
                                    <div className="p-12 text-center glass-dark border border-white/5 flex flex-col items-center justify-center space-y-6">
                                        <ShoppingBag className="w-12 h-12 text-kayuba-gold/40 mb-2" />
                                        <div className="space-y-2">
                                            <h3 className="font-heading text-lg text-kayuba-cream uppercase tracking-wider">Aucune commande récente</h3>
                                            <p className="text-xs text-white/45 max-w-sm mx-auto leading-relaxed">Les commandes passées depuis cet appareil s'afficheront ici automatiquement.</p>
                                        </div>
                                        <Link to="/menu" className="px-6 py-3 bg-kayuba-gold text-kayuba-black uppercase tracking-widest text-[0.65rem] font-bold border border-kayuba-gold hover:bg-transparent hover:text-kayuba-gold transition-colors">
                                            Découvrir le menu
                                        </Link>
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </PageLayout>
    );
}
