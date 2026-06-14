import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Search, 
    Trash2, 
    Plus,
    X,
    ShieldAlert,
    Clock,
    UserMinus
} from 'lucide-react';
import adminApi from '../services/auth';
import AdminLayout from '../layouts/AdminLayout';

const BlockedClients = () => {
    const [blockedList, setBlockedList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Form fields
    const [ipAddress, setIpAddress] = useState('');
    const [sessionId, setSessionId] = useState('');
    const [reason, setReason] = useState('');
    const [blockType, setBlockType] = useState('temporary');
    const [expiresAt, setExpiresAt] = useState('');

    useEffect(() => {
        fetchBlockedClients();
    }, []);

    const fetchBlockedClients = async () => {
        try {
            setLoading(true);
            const response = await adminApi.get('reservations/blocked-clients/');
            setBlockedList(response.data.results || response.data);
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors du chargement de la liste noire.');
        } finally {
            setLoading(false);
        }
    };

    const handleBlockClient = async (e) => {
        e.preventDefault();
        if (!ipAddress && !sessionId) {
            toast.error('Veuillez renseigner au moins une adresse IP ou un ID de Session.');
            return;
        }

        const payload = {
            ip_address: ipAddress || null,
            session_id: sessionId || null,
            reason: reason || null,
            block_type: blockType,
            expires_at: blockType === 'temporary' && expiresAt ? new Date(expiresAt).toISOString() : null
        };

        try {
            await adminApi.post('reservations/blocked-clients/', payload);
            toast.success('Client bloqué avec succès.');
            setIsModalOpen(false);
            resetForm();
            fetchBlockedClients();
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors du blocage du client.');
        }
    };

    const handleUnblock = async (id) => {
        if (!window.confirm("Voulez-vous vraiment débloquer ce client ?")) return;
        try {
            await adminApi.delete(`reservations/blocked-clients/${id}/`);
            toast.success("Client débloqué.");
            setBlockedList(prev => prev.filter(c => c.id !== id));
        } catch (error) {
            console.error(error);
            toast.error("Erreur lors du déblocage.");
        }
    };

    const resetForm = () => {
        setIpAddress('');
        setSessionId('');
        setReason('');
        setBlockType('temporary');
        setExpiresAt('');
    };

    const filteredList = blockedList.filter(item => {
        const query = searchQuery.toLowerCase();
        return (
            (item.ip_address && item.ip_address.toLowerCase().includes(query)) ||
            (item.session_id && item.session_id.toLowerCase().includes(query)) ||
            (item.reason && item.reason.toLowerCase().includes(query))
        );
    });

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <h2 className="font-heading text-lg md:text-xl uppercase tracking-widest text-kayuba-gold">
                        Clients Bloqués (Liste Noire)
                    </h2>
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="py-2.5 px-5 bg-red-950/60 text-red-200 uppercase tracking-widest text-[0.65rem] font-bold border border-red-900/50 hover:bg-red-900/40 hover:text-white transition-all flex items-center gap-2 self-start sm:self-auto"
                    >
                        <Plus size={14} /> Bloquer un client
                    </button>
                </div>

                {/* Filter and Search Bar */}
                <div className="relative max-w-md">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/40">
                        <Search size={14} />
                    </span>
                    <input
                        type="text"
                        placeholder="Rechercher par IP, Session ou Raison..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 text-kayuba-cream rounded-none py-2.5 pl-9 pr-4 text-xs focus:outline-none focus:border-kayuba-gold/60 transition-all placeholder-white/20"
                    />
                </div>

                {/* List / Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {loading ? (
                        [1, 2].map(i => (
                            <div key={i} className="h-36 bg-white/[0.01] border border-red-900/10 animate-pulse" />
                        ))
                    ) : filteredList.length > 0 ? (
                        filteredList.map((blocked) => {
                            const isTemp = blocked.block_type === 'temporary';
                            const hasExpired = isTemp && blocked.expires_at && new Date(blocked.expires_at) < new Date();

                            return (
                                <motion.div
                                    key={blocked.id}
                                    layout
                                    className={`glass-dark border p-6 flex flex-col justify-between hover:border-red-500/20 transition-all duration-300 relative group ${
                                        hasExpired ? 'border-white/5 opacity-50' : 'border-red-950/30'
                                    }`}
                                >
                                    <div className="space-y-3 text-xs">
                                        <div className="flex justify-between items-start gap-4">
                                            <div className="space-y-1">
                                                {blocked.ip_address && (
                                                    <p className="font-mono text-red-200">
                                                        <span className="text-white/40 text-[0.6rem] uppercase mr-2 font-sans">IP :</span>
                                                        {blocked.ip_address}
                                                    </p>
                                                )}
                                                {blocked.session_id && (
                                                    <p className="font-mono text-red-300">
                                                        <span className="text-white/40 text-[0.6rem] uppercase mr-2 font-sans">Session :</span>
                                                        {blocked.session_id.substring(0, 18)}...
                                                    </p>
                                                )}
                                            </div>
                                            <span className={`px-2 py-0.5 text-[0.55rem] uppercase tracking-widest border font-semibold ${
                                                isTemp 
                                                    ? 'border-amber-500/30 text-amber-400 bg-amber-500/5' 
                                                    : 'border-red-500/30 text-red-400 bg-red-500/5'
                                            }`}>
                                                {isTemp ? 'Temporaire' : 'Permanent'}
                                            </span>
                                        </div>

                                        <p className="text-white/70 italic bg-black/20 p-2.5 border-l border-red-500/20 leading-relaxed text-[0.7rem]">
                                            "{blocked.reason || 'Aucun motif renseigné.'}"
                                        </p>
                                    </div>

                                    <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/[0.03] text-[0.6rem] text-white/35 uppercase tracking-wider">
                                        <div className="space-y-0.5">
                                            <p>Créé le : {new Date(blocked.created_at).toLocaleDateString('fr-FR')}</p>
                                            {isTemp && blocked.expires_at && (
                                                <p className="text-amber-400/80 flex items-center gap-1">
                                                    <Clock size={10} /> Expire : {new Date(blocked.expires_at).toLocaleString('fr-FR')}
                                                </p>
                                            )}
                                        </div>
                                        <button 
                                            onClick={() => handleUnblock(blocked.id)}
                                            className="text-white/30 hover:text-green-400 hover:border-green-500/20 transition-all p-2 rounded bg-white/[0.02] border border-white/5 flex items-center gap-1.5 uppercase tracking-widest text-[0.55rem]"
                                            title="Lever le blocage"
                                        >
                                            <UserMinus size={12} /> Débloquer
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })
                    ) : (
                        <div className="col-span-full p-16 text-center text-xs text-white/30 uppercase tracking-widest border border-white/5 glass-dark">
                            Aucun client bloqué.
                        </div>
                    )}
                </div>

                {/* Block Modal */}
                <AnimatePresence>
                    {isModalOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setIsModalOpen(false)}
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
                                        <ShieldAlert size={16} /> Bloquer un Client
                                    </h3>
                                    <button onClick={() => setIsModalOpen(false)} className="text-white/60 hover:text-white">
                                        <X size={18} />
                                    </button>
                                </div>

                                <form onSubmit={handleBlockClient} className="space-y-4 text-xs">
                                    <div className="space-y-1">
                                        <label className="uppercase tracking-wider text-white/50">Adresse IP</label>
                                        <input 
                                            type="text" 
                                            value={ipAddress} 
                                            onChange={e => setIpAddress(e.target.value)} 
                                            placeholder="Ex: 197.234.12.98"
                                            className="w-full bg-black/40 border border-white/10 text-white p-2.5 focus:outline-none focus:border-red-900"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <label className="uppercase tracking-wider text-white/50">ID de Session</label>
                                        <input 
                                            type="text" 
                                            value={sessionId} 
                                            onChange={e => setSessionId(e.target.value)} 
                                            placeholder="ID de session du suspect"
                                            className="w-full bg-black/40 border border-white/10 text-white p-2.5 focus:outline-none focus:border-red-900"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <label className="uppercase tracking-wider text-white/50">Motif du blocage</label>
                                        <textarea 
                                            value={reason} 
                                            onChange={e => setReason(e.target.value)} 
                                            rows={2}
                                            placeholder="Spam de réservations, comportement abusif..."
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
                                                    value={expiresAt} 
                                                    onChange={e => setExpiresAt(e.target.value)} 
                                                    required
                                                    className="w-full bg-[#0d0707] border border-white/10 text-white p-2 focus:outline-none focus:border-red-900 color-scheme-dark"
                                                />
                                            </div>
                                        )}
                                    </div>

                                    <button 
                                        type="submit" 
                                        className="w-full py-3 bg-red-900/60 hover:bg-red-800 text-white uppercase tracking-widest text-[0.65rem] font-bold border border-red-500/20 transition-all pt-3"
                                    >
                                        Inscrire sur liste noire
                                    </button>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </AdminLayout>
    );
};

export default BlockedClients;
