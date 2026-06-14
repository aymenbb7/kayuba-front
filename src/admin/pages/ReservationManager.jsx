import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Calendar, 
    Users, 
    Phone, 
    Clock, 
    Search, 
    Filter, 
    MessageSquare, 
    CheckCircle, 
    XCircle,
    ShieldAlert,
    Ban,
    Copy,
    ChevronDown,
    X,
    UserCheck,
    Lock
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import AdminLayout from '../layouts/AdminLayout';
import api from '../services/auth';

export default function ReservationManager() {
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    
    // Status update modal states
    const [statusModalOpen, setStatusModalOpen] = useState(false);
    const [selectedReservation, setSelectedReservation] = useState(null);
    const [targetStatus, setTargetStatus] = useState('');
    const [adminMessage, setAdminMessage] = useState('');
    const [submittingStatus, setSubmittingStatus] = useState(false);

    // Block modal states
    const [blockModalOpen, setBlockModalOpen] = useState(false);
    const [blockReason, setBlockReason] = useState('');
    const [blockType, setBlockType] = useState('temporary');
    const [blockExpiresAt, setBlockExpiresAt] = useState('');
    const [submittingBlock, setSubmittingBlock] = useState(false);

    useEffect(() => {
        fetchReservations();
    }, []);

    const fetchReservations = async () => {
        try {
            setLoading(true);
            const res = await api.get('reservations/');
            setReservations(res.data.results || res.data);
        } catch (error) {
            toast.error('Erreur lors du chargement des réservations.');
        } finally {
            setLoading(false);
        }
    };

    const openStatusModal = (res, newStatus) => {
        setSelectedReservation(res);
        setTargetStatus(newStatus);
        setAdminMessage(res.admin_message || '');
        setStatusModalOpen(true);
    };

    const handleUpdateStatusSubmit = async (e) => {
        e.preventDefault();
        if (!selectedReservation) return;
        
        setSubmittingStatus(true);
        try {
            await api.patch(`reservations/${selectedReservation.id}/`, { 
                status: targetStatus,
                admin_message: adminMessage || null
            });
            setReservations(prev => prev.map(r => r.id === selectedReservation.id ? { 
                ...r, 
                status: targetStatus,
                admin_message: adminMessage 
            } : r));
            toast.success(`Statut mis à jour : ${getStatusLabel(targetStatus)}.`);
            setStatusModalOpen(false);
            setSelectedReservation(null);
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors de la mise à jour du statut.');
        } finally {
            setSubmittingStatus(false);
        }
    };

    const openBlockModal = (res) => {
        setSelectedReservation(res);
        setBlockReason(`Spam / Comportement suspect lors de la réservation ${res.tracking_code}`);
        setBlockType('temporary');
        // Default expires_at to 7 days from now
        const defaultExp = new Date();
        defaultExp.setDate(defaultExp.getDate() + 7);
        // Format to YYYY-MM-DDTHH:MM
        const formatted = defaultExp.toISOString().slice(0, 16);
        setBlockExpiresAt(formatted);
        setBlockModalOpen(true);
    };

    const handleBlockSubmit = async (e) => {
        e.preventDefault();
        if (!selectedReservation) return;
        
        setSubmittingBlock(true);
        const payload = {
            ip_address: selectedReservation.ip_address || null,
            session_id: selectedReservation.session_id || null,
            reason: blockReason || null,
            block_type: blockType,
            expires_at: blockType === 'temporary' && blockExpiresAt ? new Date(blockExpiresAt).toISOString() : null
        };

        try {
            await api.post('reservations/blocked-clients/', payload);
            toast.success('Client ajouté à la liste noire avec succès.');
            setBlockModalOpen(false);
            setSelectedReservation(null);
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors du blocage du client.');
        } finally {
            setSubmittingBlock(false);
        }
    };

    const filteredReservations = reservations.filter(r => {
        const matchesSearch = 
            r.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
            r.phone_number.includes(searchQuery) ||
            (r.tracking_code && r.tracking_code.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesStatus = statusFilter ? r.status === statusFilter : true;
        return matchesSearch && matchesStatus;
    });

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
            case 'confirmed': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 animate-pulse';
            case 'rejected': return 'text-red-400 bg-red-500/10 border-red-500/20';
            case 'cancelled': return 'text-white/40 bg-white/5 border-white/10';
            default: return 'text-white/50 bg-white/5 border-white/10';
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'pending': return 'En attente';
            case 'confirmed': return 'Confirmée';
            case 'rejected': return 'Refusée';
            case 'cancelled': return 'Annulée';
            default: return status;
        }
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        toast.success("Copié !");
    };

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h2 className="font-heading text-lg md:text-xl uppercase tracking-widest text-kayuba-gold">
                        Gestion des Réservations
                    </h2>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/40">
                            <Search size={16} />
                        </span>
                        <input
                            type="text"
                            placeholder="Rechercher (Nom, téléphone, code)..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 text-kayuba-cream rounded-none py-3 pl-10 pr-4 text-xs focus:outline-none focus:border-kayuba-gold/60 transition-all placeholder-white/20"
                        />
                    </div>
                    <div className="relative">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 text-kayuba-cream/70 rounded-none py-3 px-4 text-xs focus:outline-none focus:border-kayuba-gold/60 transition-all appearance-none"
                        >
                            <option value="">Tous les statuts</option>
                            <option value="pending">En attente</option>
                            <option value="confirmed">Confirmée</option>
                            <option value="rejected">Refusée</option>
                            <option value="cancelled">Annulée</option>
                        </select>
                        <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-white/40">
                            <Filter size={14} />
                        </span>
                    </div>
                </div>

                {/* List */}
                <div className="glass-dark border border-kayuba-gold/10 overflow-hidden">
                    {loading ? (
                        <div className="p-8 space-y-4">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="h-24 bg-white/[0.01] animate-pulse" />
                            ))}
                        </div>
                    ) : filteredReservations.length > 0 ? (
                        <div className="divide-y divide-white/5">
                            {filteredReservations.map((res) => (
                                <motion.div 
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    key={res.id} 
                                    className="p-6 transition-colors hover:bg-white/[0.01]"
                                >
                                    <div className="flex flex-col lg:flex-row justify-between gap-6">
                                        {/* Info */}
                                        <div className="space-y-4 flex-1">
                                            <div className="flex items-center gap-4 flex-wrap">
                                                <h3 className="text-lg font-heading text-kayuba-cream">{res.customer_name}</h3>
                                                <span className={`px-2.5 py-0.5 text-[0.55rem] uppercase tracking-widest border font-semibold inline-block ${getStatusColor(res.status)}`}>
                                                    {getStatusLabel(res.status)}
                                                </span>
                                                {res.is_suspect && (
                                                    <span className="px-2.5 py-0.5 text-[0.55rem] uppercase tracking-widest border border-red-500/40 bg-red-500/10 text-red-400 font-semibold flex items-center gap-1 animate-pulse">
                                                        <ShieldAlert size={10} /> Utilisateur suspect
                                                    </span>
                                                )}
                                                <span className="text-[0.6rem] text-kayuba-gold font-mono border border-kayuba-gold/20 px-2 py-0.5 flex items-center gap-1.5 bg-kayuba-gold/5">
                                                    <span>{res.tracking_code}</span>
                                                    <button onClick={() => copyToClipboard(res.tracking_code)} className="hover:text-white transition-colors">
                                                        <Copy size={10} />
                                                    </button>
                                                </span>
                                            </div>
                                            
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs text-white/60">
                                                <div className="flex items-center gap-2">
                                                    <Calendar size={14} className="text-kayuba-gold" />
                                                    {res.date}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Clock size={14} className="text-kayuba-gold" />
                                                    {res.time}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Users size={14} className="text-kayuba-gold" />
                                                    {res.number_of_people} pers.
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Phone size={14} className="text-kayuba-gold" />
                                                    {res.phone_number}
                                                </div>
                                            </div>

                                            {/* Details Metadata */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[0.58rem] text-white/35 font-mono pt-1">
                                                {res.ip_address && (
                                                    <p>IP : <span className="text-white/60">{res.ip_address}</span></p>
                                                )}
                                                {res.session_id && (
                                                    <p>SESSION ID : <span className="text-white/60">{res.session_id.substring(0, 20)}...</span></p>
                                                )}
                                            </div>

                                            {/* Spam Score Detail */}
                                            <div className="text-[0.58rem] text-white/40 flex items-center gap-2">
                                                <span>Spam Score :</span>
                                                <span className={`font-bold font-mono ${res.spam_score >= 30 ? 'text-red-400' : 'text-emerald-400'}`}>{res.spam_score}</span>
                                                <span className="text-white/20">|</span>
                                                <span>Tentatives sous 24h & annulations cumulées</span>
                                            </div>

                                            {res.optional_message && (
                                                <div className="bg-white/[0.01] p-3 border border-white/5 flex gap-3 mt-2">
                                                    <MessageSquare size={14} className="text-kayuba-gold mt-0.5 shrink-0" />
                                                    <p className="text-xs text-white/70 italic leading-relaxed">
                                                        "{res.optional_message}"
                                                    </p>
                                                </div>
                                            )}

                                            {res.admin_message && (
                                                <div className="bg-kayuba-gold/[0.01] p-3 border border-kayuba-gold/10 flex gap-3 mt-2">
                                                    <UserCheck size={14} className="text-kayuba-gold mt-0.5 shrink-0" />
                                                    <div className="text-xs">
                                                        <span className="text-[0.6rem] uppercase tracking-widest text-kayuba-gold block mb-1">Message Administrateur :</span>
                                                        <p className="text-white/70 italic leading-relaxed">"{res.admin_message}"</p>
                                                    </div>
                                                </div>
                                            )}

                                            <p className="text-[0.6rem] text-white/30 uppercase tracking-widest">
                                                Créée le {new Date(res.created_at).toLocaleString('fr-FR')}
                                            </p>
                                        </div>
 
                                        {/* Actions */}
                                        <div className="flex flex-row flex-wrap lg:flex-col lg:justify-center border-t lg:border-t-0 lg:border-l border-white/10 pt-4 lg:pt-0 lg:pl-6 gap-3 shrink-0 w-full lg:w-48">
                                            <button
                                                onClick={() => openStatusModal(res, 'confirmed')}
                                                disabled={res.status === 'confirmed'}
                                                className="flex-grow flex items-center justify-center gap-2 py-2.5 px-4 text-[0.6rem] uppercase tracking-widest border transition-all duration-300
                                                           border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 disabled:opacity-30 disabled:hover:bg-transparent"
                                            >
                                                <CheckCircle size={12} /> Confirmer
                                            </button>
                                            <button
                                                onClick={() => openStatusModal(res, 'rejected')}
                                                disabled={res.status === 'rejected'}
                                                className="flex-grow flex items-center justify-center gap-2 py-2.5 px-4 text-[0.6rem] uppercase tracking-widest border transition-all duration-300
                                                           border-red-500/30 text-red-400 hover:bg-red-500/10 disabled:opacity-30 disabled:hover:bg-transparent"
                                            >
                                                <XCircle size={12} /> Refuser
                                            </button>
                                            <button
                                                onClick={() => openStatusModal(res, 'cancelled')}
                                                disabled={res.status === 'cancelled'}
                                                className="flex-grow flex items-center justify-center gap-2 py-2.5 px-4 text-[0.6rem] uppercase tracking-widest border transition-all duration-300
                                                           border-white/10 text-white/50 hover:bg-white/5 disabled:opacity-30 disabled:hover:bg-transparent"
                                            >
                                                <X size={12} /> Annuler
                                            </button>
                                            
                                            {(res.ip_address || res.session_id) && (
                                                <button
                                                    onClick={() => openBlockModal(res)}
                                                    className="flex-grow flex items-center justify-center gap-2 py-2.5 px-4 text-[0.6rem] uppercase tracking-widest border transition-all duration-300
                                                               border-red-900/40 bg-red-950/20 text-red-300 hover:bg-red-900/20"
                                                >
                                                    <Ban size={12} /> Bannir
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <div className="p-16 text-center text-white/30 text-sm uppercase tracking-widest flex flex-col items-center">
                            <Calendar size={32} className="mb-4 opacity-50 text-kayuba-gold" />
                            Aucune réservation trouvée.
                        </div>
                    )}
                </div>
            </div>

            {/* Status Update Modal */}
            <AnimatePresence>
                {statusModalOpen && selectedReservation && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setStatusModalOpen(false)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        />
                        
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="w-full max-w-md bg-kayuba-black border border-kayuba-gold/20 p-6 md:p-8 relative z-10 space-y-6"
                        >
                            <div className="flex justify-between items-center pb-3 border-b border-white/10">
                                <h3 className="font-heading text-sm uppercase tracking-widest text-kayuba-gold">
                                    Mise à jour : {getStatusLabel(targetStatus)}
                                </h3>
                                <button onClick={() => setStatusModalOpen(false)} className="text-white/60 hover:text-white">
                                    <X size={18} />
                                </button>
                            </div>

                            <form onSubmit={handleUpdateStatusSubmit} className="space-y-4 text-xs">
                                <p className="text-white/60 leading-relaxed">
                                    Vous changez le statut de la réservation de <strong className="text-kayuba-cream">{selectedReservation.customer_name}</strong> en <strong className="text-kayuba-gold">{getStatusLabel(targetStatus)}</strong>.
                                </p>

                                <div className="space-y-1.5">
                                    <label className="uppercase tracking-wider text-white/50 block">Message pour le client (Optionnel)</label>
                                    <textarea 
                                        value={adminMessage} 
                                        onChange={e => setAdminMessage(e.target.value)} 
                                        rows={3}
                                        placeholder="Ex: Votre table près de la fenêtre est confirmée. À bientôt !"
                                        className="w-full bg-black/45 border border-white/10 text-white p-2.5 focus:outline-none focus:border-kayuba-gold/60 resize-none"
                                    />
                                </div>

                                <div className="flex gap-3 pt-2">
                                    <button 
                                        type="button" 
                                        onClick={() => setStatusModalOpen(false)}
                                        className="flex-1 py-3 border border-white/10 text-white uppercase tracking-widest text-[0.65rem] font-bold hover:bg-white/5 transition-all"
                                    >
                                        Annuler
                                    </button>
                                    <button 
                                        type="submit" 
                                        disabled={submittingStatus}
                                        className="flex-1 py-3 bg-kayuba-gold text-kayuba-black uppercase tracking-widest text-[0.65rem] font-bold border border-kayuba-gold hover:bg-transparent hover:text-kayuba-gold transition-all"
                                    >
                                        {submittingStatus ? 'Enregistrement...' : 'Valider'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Quick Block Modal */}
            <AnimatePresence>
                {blockModalOpen && selectedReservation && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setBlockModalOpen(false)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        />
                        
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="w-full max-w-md bg-[#0d0707] border border-red-900/30 p-6 md:p-8 relative z-10 space-y-6"
                        >
                            <div className="flex justify-between items-center pb-3 border-b border-white/10">
                                <h3 className="font-heading text-sm uppercase tracking-widest text-red-400 flex items-center gap-2">
                                    <ShieldAlert size={16} /> Bannir cet Utilisateur
                                </h3>
                                <button onClick={() => setBlockModalOpen(false)} className="text-white/60 hover:text-white">
                                    <X size={18} />
                                </button>
                            </div>

                            <form onSubmit={handleBlockSubmit} className="space-y-4 text-xs">
                                <p className="text-white/60 leading-relaxed">
                                    Vous vous apprêtez à inscrire l'adresse IP et/ou la Session de cet utilisateur sur la liste noire.
                                </p>

                                <div className="space-y-1 font-mono text-[0.65rem] text-red-200 bg-red-950/20 p-3 border border-red-900/20">
                                    {selectedReservation.ip_address && <p>IP : {selectedReservation.ip_address}</p>}
                                    {selectedReservation.session_id && <p>SESSION : {selectedReservation.session_id.substring(0, 32)}...</p>}
                                </div>

                                <div className="space-y-1">
                                    <label className="uppercase tracking-wider text-white/50">Motif du blocage</label>
                                    <textarea 
                                        value={blockReason} 
                                        onChange={e => setBlockReason(e.target.value)} 
                                        rows={2}
                                        placeholder="Spam de réservations..."
                                        className="w-full bg-black/40 border border-white/10 text-white p-2.5 focus:outline-none focus:border-red-900 resize-none"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="uppercase tracking-wider text-white/50">Type de blocage</label>
                                        <select 
                                            value={blockType} 
                                            onChange={e => setBlockType(e.target.value)} 
                                            className="w-full bg-[#0d0707] border border-white/10 text-white p-2.5 focus:outline-none focus:border-red-900"
                                        >
                                            <option value="temporary">Temporaire</option>
                                            <option value="permanent">Permanent</option>
                                        </select>
                                    </div>

                                    {blockType === 'temporary' && (
                                        <div className="space-y-1">
                                            <label className="uppercase tracking-wider text-white/50">Date d'expiration</label>
                                            <input 
                                                type="datetime-local" 
                                                value={blockExpiresAt} 
                                                onChange={e => setBlockExpiresAt(e.target.value)} 
                                                required
                                                className="w-full bg-[#0d0707] border border-white/10 text-white p-2 focus:outline-none focus:border-red-900 color-scheme-dark"
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="flex gap-3 pt-2">
                                    <button 
                                        type="button" 
                                        onClick={() => setBlockModalOpen(false)}
                                        className="flex-1 py-3 border border-white/10 text-white uppercase tracking-widest text-[0.65rem] font-bold hover:bg-white/5 transition-all"
                                    >
                                        Annuler
                                    </button>
                                    <button 
                                        type="submit" 
                                        disabled={submittingBlock}
                                        className="flex-1 py-3 bg-red-900/60 hover:bg-red-800 text-white uppercase tracking-widest text-[0.65rem] font-bold border border-red-500/20 transition-all"
                                    >
                                        {submittingBlock ? 'Traitement...' : 'Bannir'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </AdminLayout>
    );
}
