import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { 
    TrendingUp, 
    ShoppingBag, 
    Star, 
    Coins, 
    ArrowUpRight,
    Loader2
} from 'lucide-react';
import { 
    ResponsiveContainer, 
    AreaChart, 
    Area, 
    BarChart, 
    Bar, 
    XAxis, 
    YAxis, 
    Tooltip 
} from 'recharts';
import adminApi from '../services/auth';
import AdminLayout from '../layouts/AdminLayout';

const Dashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const response = await adminApi.get('dashboard/analytics/');
                setData(response.data);
            } catch (error) {
                console.error(error);
                toast.error('Erreur lors du chargement des statistiques.');
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const formatPrice = (price) => {
        return Number(price).toLocaleString('fr-DZ', { style: 'currency', currency: 'DZD', maximumFractionDigits: 0 });
    };

    if (loading) {
        return (
            <AdminLayout>
                <div className="space-y-6">
                    {/* Stats skeletons */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="h-28 bg-white/[0.02] border border-kayuba-gold/10 animate-pulse" />
                        ))}
                    </div>

                    {/* Chart skeleton */}
                    <div className="h-80 bg-white/[0.02] border border-kayuba-gold/10 animate-pulse" />

                    {/* Table skeleton */}
                    <div className="space-y-3">
                        <div className="h-8 bg-white/[0.02] border border-kayuba-gold/10 w-48 rounded" />
                        <div className="h-48 bg-white/[0.02] border border-kayuba-gold/10" />
                    </div>
                </div>
            </AdminLayout>
        );
    }

    const { analytics, latest_orders, top_rated_items, most_ordered_items } = data || {};

    const stats = [
        { label: 'Revenu Total', value: formatPrice(analytics?.total_revenue || 0), icon: Coins, color: 'text-emerald-400' },
        { label: 'Commandes Totales', value: analytics?.total_orders_count || 0, icon: ShoppingBag, color: 'text-sky-400' },
        { label: 'Ventes du Jour', value: formatPrice(analytics?.daily_sales || 0), icon: TrendingUp, color: 'text-amber-400' },
        { label: 'Note Moyenne', value: `${Number(analytics?.avg_rating || 0).toFixed(1)} ★`, icon: Star, color: 'text-kayuba-gold' },
    ];

    // Dummy data for revenue trend if no daily logs, or structured from stats
    const revenueData = [
        { name: 'Lun', Revenu: (analytics?.total_revenue || 0) * 0.15 },
        { name: 'Mar', Revenu: (analytics?.total_revenue || 0) * 0.28 },
        { name: 'Mer', Revenu: (analytics?.total_revenue || 0) * 0.45 },
        { name: 'Jeu', Revenu: (analytics?.total_revenue || 0) * 0.62 },
        { name: 'Ven', Revenu: (analytics?.total_revenue || 0) * 0.78 },
        { name: 'Sam', Revenu: (analytics?.total_revenue || 0) * 0.90 },
        { name: 'Dim', Revenu: (analytics?.total_revenue || 0) },
    ];

    return (
        <AdminLayout>
            <div className="space-y-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {stats.map((stat, idx) => {
                        const Icon = stat.icon;
                        return (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: idx * 0.1 }}
                                className="glass-dark border border-kayuba-gold/15 p-6 hover:border-kayuba-gold/45 transition-all duration-300 relative group"
                            >
                                <div className="absolute top-0 right-0 w-8 h-8 bg-kayuba-gold/[0.01] group-hover:bg-kayuba-gold/[0.03] transition-colors" />
                                <div className="flex justify-between items-start">
                                    <div className="space-y-2">
                                        <p className="text-[0.6rem] uppercase tracking-widest text-kayuba-cream/50">
                                            {stat.label}
                                        </p>
                                        <h3 className="text-xl md:text-2xl font-bold font-heading text-kayuba-cream">
                                            {stat.value}
                                        </h3>
                                    </div>
                                    <div className={`p-3 bg-white/[0.02] border border-white/5 ${stat.color}`}>
                                        <Icon size={18} />
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Revenue Trends */}
                    <div className="glass-dark border border-kayuba-gold/10 p-6">
                        <h3 className="font-heading text-xs uppercase tracking-widest text-kayuba-gold mb-6">
                            Évolution des revenus (Hebdomadaire)
                        </h3>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={revenueData}>
                                    <defs>
                                        <linearGradient id="colorRevenu" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#d4af37" stopOpacity={0.2}/>
                                            <stop offset="95%" stopColor="#d4af37" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <XAxis dataKey="name" stroke="#f5efe4" opacity={0.3} fontSize={10} />
                                    <Tooltip contentStyle={{ backgroundColor: '#0a0a0a', borderColor: '#d4af37', color: '#f5efe4' }} />
                                    <Area type="monotone" dataKey="Revenu" stroke="#d4af37" strokeWidth={1.5} fillOpacity={1} fill="url(#colorRevenu)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Popular Items */}
                    <div className="glass-dark border border-kayuba-gold/10 p-6">
                        <h3 className="font-heading text-xs uppercase tracking-widest text-kayuba-gold mb-6">
                            Plats les plus populaires
                        </h3>
                        {most_ordered_items?.length > 0 ? (
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={most_ordered_items}>
                                        <XAxis dataKey="name" stroke="#f5efe4" opacity={0.3} fontSize={10} />
                                        <Tooltip contentStyle={{ backgroundColor: '#0a0a0a', borderColor: '#d4af37', color: '#f5efe4' }} />
                                        <Bar dataKey="total_ordered" fill="#d4af37" opacity={0.8} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="h-64 flex items-center justify-center text-xs text-white/35 uppercase tracking-wider">
                                Aucune commande enregistrée.
                            </div>
                        )}
                    </div>
                </div>

                {/* Bottom Row - Recent Orders & Top Rated */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Recent Orders */}
                    <div className="lg:col-span-2 glass-dark border border-kayuba-gold/10 p-6 space-y-4">
                        <h3 className="font-heading text-xs uppercase tracking-widest text-kayuba-gold">
                            Dernières Commandes
                        </h3>
                        {latest_orders?.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-white/5 text-[0.6rem] uppercase tracking-widest text-kayuba-cream/55">
                                            <th className="py-3 px-4">Client</th>
                                            <th className="py-3 px-4">Suivi</th>
                                            <th className="py-3 px-4">Total</th>
                                            <th className="py-3 px-4">Statut</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/[0.02]">
                                        {latest_orders.map((order) => {
                                            const getStatusColor = (status) => {
                                                switch (status) {
                                                    case 'pending': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
                                                    case 'confirmed': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
                                                    case 'preparing': return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
                                                    case 'on_the_way': return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
                                                    case 'delivered': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
                                                    case 'cancelled': return 'text-red-400 bg-red-500/10 border-red-500/20';
                                                    default: return 'text-white/60 bg-white/5 border-white/10';
                                                }
                                            };
                                            const getStatusLabel = (status) => {
                                                switch (status) {
                                                    case 'pending': return 'En attente';
                                                    case 'confirmed': return 'Confirmée';
                                                    case 'preparing': return 'En préparation';
                                                    case 'on_the_way': return 'En livraison';
                                                    case 'delivered': return 'Livrée';
                                                    case 'cancelled': return 'Annulée';
                                                    default: return status;
                                                }
                                            };
                                            return (
                                                <tr key={order.id} className="text-xs hover:bg-white/[0.01] transition-colors">
                                                    <td className="py-3 px-4 font-semibold">{order.customer_name}</td>
                                                    <td className="py-3 px-4 text-white/50">{order.tracking_code || order.tracking_number}</td>
                                                    <td className="py-3 px-4 text-kayuba-gold font-medium">{formatPrice(order.total_price)}</td>
                                                    <td className="py-3 px-4">
                                                        <span className={`px-2 py-0.5 text-[0.55rem] uppercase tracking-widest border transition-all duration-300 ${getStatusColor(order.status)}`}>
                                                            {getStatusLabel(order.status)}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="text-xs text-white/40 italic py-6 text-center">Aucune commande récente.</p>
                        )}
                    </div>

                    {/* Top Rated items */}
                    <div className="glass-dark border border-kayuba-gold/10 p-6 space-y-6">
                        <h3 className="font-heading text-xs uppercase tracking-widest text-kayuba-gold">
                            Spécialités les mieux notées
                        </h3>
                        {top_rated_items?.length > 0 ? (
                            <div className="space-y-4">
                                {top_rated_items.map((item, idx) => (
                                    <div key={item.id} className="flex justify-between items-center text-xs pb-3 border-b border-white/[0.02]">
                                        <div>
                                            <p className="font-medium text-kayuba-cream">{item.name}</p>
                                            <p className="text-[0.55rem] text-white/40 uppercase tracking-widest mt-0.5">
                                                {item.rating_count} avis
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-1 font-semibold text-kayuba-gold">
                                            <span>{Number(item.avg_rating).toFixed(1)}</span>
                                            <Star size={12} fill="currentColor" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-xs text-white/40 italic py-6 text-center">Aucune note enregistrée.</p>
                        )}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
};

export default Dashboard;
