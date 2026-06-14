import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Search, 
    Filter,
    Trash2,
    ChevronLeft,
    ChevronRight,
    Star,
    Check,
    X as XIcon,
    AlertCircle
} from 'lucide-react';
import adminApi from '../services/auth';
import AdminLayout from '../layouts/AdminLayout';

const RatingManager = () => {
    const [ratings, setRatings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ total: 0, average: 0 });
    
    // Search, Filter, Pagination
    const [searchQuery, setSearchQuery] = useState('');
    const [starFilter, setStarFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const ratingsPerPage = 8;

    useEffect(() => {
        fetchRatings();
    }, [currentPage, searchQuery, starFilter, statusFilter]);

    const fetchRatings = async () => {
        try {
            setLoading(true);
            const params = {
                page: currentPage,
                page_size: ratingsPerPage,
                search: searchQuery,
            };
            if (starFilter) params.rating = starFilter;
            if (statusFilter) params.is_approved = statusFilter === 'approved';
            
            const response = await adminApi.get('ratings/', { params });
            const data = response.data.results || response.data;
            setRatings(data);
            
            const totalCount = response.data.count || data.length;
            setTotalPages(Math.ceil(totalCount / ratingsPerPage) || 1);
            
            // Stats
            if (data.length > 0) {
                const total = data.length;
                const avg = data.reduce((acc, r) => acc + r.rating, 0) / total;
                setStats({ total, average: avg.toFixed(1) });
            }
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors du chargement des avis.');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleApproval = async (id, currentStatus) => {
        try {
            const newStatus = !currentStatus;
            await adminApi.patch(`ratings/${id}/`, { is_approved: newStatus });
            setRatings(prev => prev.map(r => r.id === id ? { ...r, is_approved: newStatus } : r));
            toast.success(newStatus ? "Avis approuvé." : "Avis rejeté.");
        } catch (error) {
            toast.error("Erreur lors de la modification de l'avis.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Voulez-vous vraiment supprimer cet avis ? Cette action est irréversible.")) return;
        
        try {
            await adminApi.delete(`ratings/${id}/`);
            setRatings(prev => prev.filter(r => r.id !== id));
            toast.success("Avis supprimé définitivement.");
        } catch (error) {
            toast.error("Erreur lors de la suppression de l'avis.");
        }
    };

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <h2 className="font-heading text-lg md:text-xl uppercase tracking-widest text-kayuba-gold">
                        Modération des Avis Clients
                    </h2>
                    
                    <div className="flex items-center gap-6 bg-black/40 border border-white/10 px-6 py-3">
                        <div className="text-center">
                            <span className="block text-[0.55rem] uppercase tracking-widest text-white/40 mb-1">Total Avis</span>
                            <span className="font-heading text-lg text-kayuba-cream">{stats.total}</span>
                        </div>
                        <div className="w-px h-8 bg-white/10"></div>
                        <div className="text-center">
                            <span className="block text-[0.55rem] uppercase tracking-widest text-white/40 mb-1">Note Moyenne</span>
                            <span className="font-heading text-lg text-kayuba-gold flex items-center gap-1 justify-center">
                                {stats.average} <Star size={12} className="fill-kayuba-gold" />
                            </span>
                        </div>
                    </div>
                </div>

                {/* Filter and Search Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    {/* Search */}
                    <div className="relative sm:col-span-2">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/40">
                            <Search size={16} />
                        </span>
                        <input
                            type="text"
                            placeholder="Rechercher par nom ou code commande..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 text-kayuba-cream rounded-none py-3 pl-10 pr-4 text-xs focus:outline-none focus:border-kayuba-gold/60 transition-all placeholder-white/20"
                        />
                    </div>

                    {/* Filter Status */}
                    <div className="relative">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 text-kayuba-cream/70 rounded-none py-3 px-4 text-xs focus:outline-none focus:border-kayuba-gold/60 transition-all appearance-none"
                        >
                            <option value="">Tous les statuts</option>
                            <option value="pending">En attente</option>
                            <option value="approved">Approuvés</option>
                        </select>
                        <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-white/40">
                            <Filter size={14} />
                        </span>
                    </div>

                    {/* Filter Stars */}
                    <div className="relative">
                        <select
                            value={starFilter}
                            onChange={(e) => setStarFilter(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 text-kayuba-cream/70 rounded-none py-3 px-4 text-xs focus:outline-none focus:border-kayuba-gold/60 transition-all appearance-none"
                        >
                            <option value="">Toutes les notes</option>
                            <option value="5">5 Étoiles</option>
                            <option value="4">4 Étoiles</option>
                            <option value="3">3 Étoiles</option>
                            <option value="2">2 Étoiles</option>
                            <option value="1">1 Étoile</option>
                        </select>
                        <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-white/40">
                            <Filter size={14} />
                        </span>
                    </div>
                </div>

                {/* Listing of Reviews */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {loading ? (
                        [1, 2, 3, 4].map(i => (
                            <div key={i} className="h-40 bg-white/[0.01] border border-kayuba-gold/10 animate-pulse" />
                        ))
                    ) : ratings.length > 0 ? (
                        ratings.map((review) => (
                            <motion.div
                                key={review.id}
                                layout
                                className={`glass-dark border p-6 flex flex-col justify-between transition-all duration-300 relative group ${review.is_approved ? 'border-kayuba-gold/30 shadow-[0_0_15px_rgba(212,175,55,0.05)]' : 'border-white/10 opacity-70 hover:opacity-100'}`}
                            >
                                <div className="space-y-4">
                                    <div className="flex justify-between items-start gap-4">
                                        <div>
                                            <h4 className="font-semibold text-sm uppercase tracking-wider text-kayuba-cream">
                                                {review.customer_name || 'Client Inconnu'}
                                            </h4>
                                            <p className="text-[0.6rem] text-kayuba-gold uppercase tracking-widest mt-1 font-mono">
                                                Code: {review.order_tracking_code || 'N/A'}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-0.5 text-kayuba-gold">
                                            {[...Array(5)].map((_, i) => (
                                                <Star 
                                                    key={i} 
                                                    size={14} 
                                                    fill={i < review.rating ? 'currentColor' : 'none'} 
                                                    className={i < review.rating ? 'text-kayuba-gold' : 'text-white/10'}
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    <p className="text-xs text-white/80 italic leading-relaxed font-serif border-l-2 border-white/5 pl-3">
                                        "{review.review_text || 'Aucun commentaire rédigé.'}"
                                    </p>
                                </div>

                                <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/[0.03]">
                                    <span className="text-[0.6rem] text-white/30 uppercase tracking-wider flex items-center gap-2">
                                        {new Date(review.created_at).toLocaleDateString('fr-FR')}
                                        <span className={`px-1.5 py-0.5 border ${review.is_approved ? 'text-emerald-400 border-emerald-400/20 bg-emerald-400/10' : 'text-amber-400 border-amber-400/20 bg-amber-400/10'}`}>
                                            {review.is_approved ? 'Approuvé' : 'En attente'}
                                        </span>
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <button 
                                            onClick={() => handleToggleApproval(review.id, review.is_approved)}
                                            className={`p-1.5 rounded border transition-colors ${review.is_approved ? 'text-amber-400 border-amber-400/20 hover:bg-amber-400/10' : 'text-emerald-400 border-emerald-400/20 hover:bg-emerald-400/10'}`}
                                            title={review.is_approved ? "Rejeter (Cacher)" : "Approuver (Afficher)"}
                                        >
                                            {review.is_approved ? <XIcon size={14} /> : <Check size={14} />}
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(review.id)}
                                            className="text-red-400/70 hover:text-red-400 transition-colors p-1.5 rounded border border-red-500/20 hover:bg-red-500/10"
                                            title="Supprimer"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    ) : (
                        <div className="col-span-full p-16 text-center text-xs text-white/30 uppercase tracking-widest border border-white/5 glass-dark flex flex-col items-center">
                            <AlertCircle size={24} className="mb-2 opacity-50" />
                            Aucun avis enregistré ou correspondant aux critères.
                        </div>
                    )}
                </div>

                {/* Pagination footer */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between pt-4 border-t border-white/5">
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            className="p-2 border border-white/10 hover:border-kayuba-gold hover:text-kayuba-gold disabled:opacity-30 disabled:border-white/5 transition-all text-xs flex items-center gap-1 uppercase tracking-widest font-bold"
                        >
                            <ChevronLeft size={14} /> Précédent
                        </button>
                        <span className="text-[0.65rem] uppercase tracking-widest text-white/50">
                            Page {currentPage} sur {totalPages}
                        </span>
                        <button
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                            className="p-2 border border-white/10 hover:border-kayuba-gold hover:text-kayuba-gold disabled:opacity-30 disabled:border-white/5 transition-all text-xs flex items-center gap-1 uppercase tracking-widest font-bold"
                        >
                            Suivant <ChevronRight size={14} />
                        </button>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};

export default RatingManager;
