import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Search, 
    Filter,
    ChevronDown,
    ChevronUp,
    ChevronLeft,
    ChevronRight,
    CheckCircle,
    XCircle,
    Truck,
    Clock,
    Flame,
    ShoppingBag
} from 'lucide-react';
import adminApi from '../services/auth';
import AdminLayout from '../layouts/AdminLayout';

const OrderManager = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Search, Filter, Pagination
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    
    // Expanded Order details drawer
    const [expandedOrder, setExpandedOrder] = useState(null);

    const ordersPerPage = 6;

    useEffect(() => {
        fetchOrders();
    }, [currentPage, searchQuery, statusFilter]);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const params = {
                page: currentPage,
                page_size: ordersPerPage,
                search: searchQuery,
            };
            if (statusFilter) {
                params.status = statusFilter;
            }
            const response = await adminApi.get('orders/', { params });
            setOrders(response.data.results || response.data);
            
            const totalCount = response.data.count || (response.data.results || response.data).length;
            setTotalPages(Math.ceil(totalCount / ordersPerPage) || 1);
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors du chargement des commandes.');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (order, newStatus) => {
        const previousStatus = order.status;
        
        // Optimistic UI Update
        setOrders(prevOrders => 
            prevOrders.map(o => o.id === order.id ? { ...o, status: newStatus } : o)
        );

        try {
            await adminApi.patch(`orders/${order.id}/`, { status: newStatus });
            toast.success(`Commande ${order.tracking_number} marquée comme "${newStatus}".`);
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors de la mise à jour.');
            // Revert state on error
            setOrders(prevOrders => 
                prevOrders.map(o => o.id === order.id ? { ...o, status: previousStatus } : o)
            );
        }
    };

    const toggleExpandOrder = (orderId) => {
        setExpandedOrder(prev => (prev === orderId ? null : orderId));
    };

    const formatPrice = (p) => {
        return Number(p).toLocaleString('fr-DZ', { style: 'currency', currency: 'DZD', maximumFractionDigits: 0 });
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
            case 'confirmed': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
            case 'preparing': return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
            case 'on_the_way': return 'text-sky-400 bg-sky-500/10 border-sky-500/20';
            case 'delivered': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
            case 'cancelled': return 'text-red-400 bg-red-500/10 border-red-500/20';
            default: return 'text-white/60 bg-white/5 border-white/10';
        }
    };

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h2 className="font-heading text-lg md:text-xl uppercase tracking-widest text-kayuba-gold">
                        Gestion des Commandes
                    </h2>
                </div>

                {/* Filter and Search Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Search */}
                    <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/40">
                            <Search size={16} />
                        </span>
                        <input
                            type="text"
                            placeholder="Client, N° de suivi, téléphone..."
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
                            <option value="pending">En attente (Pending)</option>
                            <option value="confirmed">Confirmée (Confirmed)</option>
                            <option value="preparing">En préparation (Preparing)</option>
                            <option value="on_the_way">En cours de livraison (On the way)</option>
                            <option value="delivered">Livrée (Delivered)</option>
                            <option value="cancelled">Annulée (Cancelled)</option>
                        </select>
                        <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-white/40">
                            <Filter size={14} />
                        </span>
                    </div>
                </div>

                {/* Listing of Orders */}
                <div className="glass-dark border border-kayuba-gold/10 overflow-hidden">
                    {loading ? (
                        <div className="p-8 space-y-4">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="h-20 bg-white/[0.01] animate-pulse" />
                            ))}
                        </div>
                    ) : orders.length > 0 ? (
                        <div className="divide-y divide-white/5">
                            {orders.map((order) => {
                                const isExpanded = expandedOrder === order.id;
                                return (
                                    <div key={order.id} className="p-6 transition-colors hover:bg-white/[0.01]">
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                            <div className="space-y-1.5">
                                                <div className="flex items-center gap-3 flex-wrap">
                                                    <span className="text-[0.65rem] uppercase tracking-widest text-kayuba-gold font-semibold">
                                                        N° {order.tracking_number}
                                                    </span>
                                                    <span className="text-white/30 text-xs">|</span>
                                                    <span className="text-xs text-white/60 font-semibold">
                                                        {order.customer_name}
                                                    </span>
                                                    <span className="text-white/30 text-xs">|</span>
                                                    <span className="text-xs text-white/50">
                                                        {order.phone_number}
                                                    </span>
                                                </div>
                                                <p className="text-[0.65rem] text-white/40 uppercase tracking-widest">
                                                    Reçue le : {new Date(order.created_at).toLocaleString('fr-FR')}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-4 flex-wrap md:justify-end">
                                                <span className="text-xs font-semibold text-kayuba-cream pr-4 border-r border-white/10">
                                                    Total : {formatPrice(order.total_price)}
                                                </span>
                                                <span className={`px-2 py-0.5 text-[0.55rem] uppercase tracking-widest border ${getStatusColor(order.status)}`}>
                                                    {order.status}
                                                </span>
                                                <button 
                                                    onClick={() => toggleExpandOrder(order.id)}
                                                    className="text-white/40 hover:text-white transition-colors"
                                                >
                                                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                                </button>
                                            </div>
                                        </div>

                                        {/* Expanded Details Drawer */}
                                        <AnimatePresence>
                                            {isExpanded && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    transition={{ duration: 0.3 }}
                                                    className="overflow-hidden mt-6 pt-6 border-t border-white/5 grid grid-cols-1 lg:grid-cols-3 gap-6"
                                                >
                                                    {/* Delivery and Client specs */}
                                                    <div className="space-y-4 text-xs">
                                                        <h4 className="font-heading text-xs uppercase tracking-widest text-kayuba-gold">Adresse de livraison</h4>
                                                        <p className="text-white/60 leading-relaxed italic">{order.delivery_address}</p>
                                                    </div>

                                                    {/* Ordered Items summary list */}
                                                    <div className="space-y-4 text-xs">
                                                        <h4 className="font-heading text-xs uppercase tracking-widest text-kayuba-gold">Articles Commandés</h4>
                                                        <div className="space-y-3">
                                                            {order.items?.map((item, idx) => (
                                                                <div key={idx} className="flex justify-between items-center text-xs pb-2 border-b border-white/[0.02]">
                                                                    <div className="flex gap-2">
                                                                        <span className="text-kayuba-gold font-semibold">{item.quantity}x</span>
                                                                        <span className="text-white/70">{item.menu_item_name || 'Article supprimé'}</span>
                                                                    </div>
                                                                    <span className="text-white/40 font-semibold">{formatPrice(item.price)}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>

                                                    {/* Action center to modify status */}
                                                    <div className="space-y-4 text-xs lg:border-l lg:border-white/5 lg:pl-6">
                                                        <h4 className="font-heading text-xs uppercase tracking-widest text-kayuba-gold">Changer le statut</h4>
                                                        <div className="grid grid-cols-2 gap-2">
                                                            <button
                                                                onClick={() => handleUpdateStatus(order, 'confirmed')}
                                                                disabled={order.status === 'confirmed'}
                                                                className="py-2.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 text-[0.55rem] uppercase tracking-widest font-semibold border border-blue-500/20 transition-all flex items-center justify-center gap-1.5 disabled:opacity-30"
                                                            >
                                                                Confirmer
                                                            </button>
                                                            <button
                                                                onClick={() => handleUpdateStatus(order, 'preparing')}
                                                                disabled={order.status === 'preparing'}
                                                                className="py-2.5 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 text-[0.55rem] uppercase tracking-widest font-semibold border border-purple-500/20 transition-all flex items-center justify-center gap-1.5 disabled:opacity-30"
                                                            >
                                                                Préparer
                                                            </button>
                                                            <button
                                                                onClick={() => handleUpdateStatus(order, 'on_the_way')}
                                                                disabled={order.status === 'on_the_way'}
                                                                className="py-2.5 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 text-[0.55rem] uppercase tracking-widest font-semibold border border-sky-500/20 transition-all flex items-center justify-center gap-1.5 disabled:opacity-30"
                                                            >
                                                                Livrer
                                                            </button>
                                                            <button
                                                                onClick={() => handleUpdateStatus(order, 'delivered')}
                                                                disabled={order.status === 'delivered'}
                                                                className="py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-[0.55rem] uppercase tracking-widest font-semibold border border-emerald-500/20 transition-all flex items-center justify-center gap-1.5 disabled:opacity-30"
                                                            >
                                                                Livré
                                                            </button>
                                                            <button
                                                                onClick={() => handleUpdateStatus(order, 'cancelled')}
                                                                disabled={order.status === 'cancelled'}
                                                                className="col-span-2 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-[0.55rem] uppercase tracking-widest font-semibold border border-red-500/20 transition-all flex items-center justify-center gap-1.5 disabled:opacity-30"
                                                            >
                                                                Annuler
                                                            </button>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="p-16 text-center text-xs text-white/30 uppercase tracking-widest">
                            Aucune commande trouvée.
                        </div>
                    )}
                </div>

                {/* Pagination footer */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between pt-4">
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            className="p-2 border border-white/10 hover:border-kayuba-gold hover:text-kayuba-gold disabled:opacity-30 disabled:border-white/5 transition-all text-xs flex items-center gap-1"
                        >
                            <ChevronLeft size={14} /> Précédent
                        </button>
                        <span className="text-[0.65rem] uppercase tracking-widest text-white/50">
                            Page {currentPage} sur {totalPages}
                        </span>
                        <button
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                            className="p-2 border border-white/10 hover:border-kayuba-gold hover:text-kayuba-gold disabled:opacity-30 disabled:border-white/5 transition-all text-xs flex items-center gap-1"
                        >
                            Suivant <ChevronRight size={14} />
                        </button>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};

export default OrderManager;
