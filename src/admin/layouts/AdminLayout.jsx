import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    LayoutDashboard, 
    UtensilsCrossed, 
    ClipboardList, 
    Star, 
    LogOut, 
    Menu, 
    X,
    User,
    Calendar,
    Home,
    UserX
} from 'lucide-react';
import { logout, getCurrentUser } from '../services/auth';
import { toast } from 'react-hot-toast';

const AdminLayout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const user = getCurrentUser();

    const menuItems = [
        { label: 'Tableau de bord', icon: LayoutDashboard, path: '/admin/dashboard' },
        { label: "Page d'accueil", icon: Home, path: '/admin/homepage' },
        { label: 'Menu KAYUBA', icon: UtensilsCrossed, path: '/admin/menu' },
        { label: 'Commandes', icon: ClipboardList, path: '/admin/orders' },
        { label: 'Réservations', icon: Calendar, path: '/admin/reservations' },
        { label: 'Clients Bloqués', icon: UserX, path: '/admin/blocked-clients' },
        { label: 'Avis & Notes', icon: Star, path: '/admin/ratings' },
    ];
 
    const handleLogout = () => {
        logout();
        toast.success('Déconnexion réussie.');
        navigate('/admin/login');
    };
 
    const isActive = (path) => {
        if (path === '/admin/dashboard') {
            return location.pathname === '/admin/dashboard';
        }
        return location.pathname.startsWith(path);
    };

    return (
        <div className="min-h-screen bg-kayuba-black text-kayuba-cream flex">
            {/* Ambient Background Gold Glow */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-kayuba-gold/[0.015] rounded-full blur-[120px] pointer-events-none" />

            {/* Sidebar Desktop */}
            <aside className="hidden md:flex flex-col w-64 bg-black/60 border-r border-kayuba-gold/10 z-20 shrink-0">
                {/* Brand Header */}
                <div className="p-6 border-b border-kayuba-gold/10">
                    <Link to="/" className="flex flex-col leading-none">
                        <span className="font-heading text-2xl font-bold uppercase tracking-[0.2em] text-kayuba-gold">
                            KAYUBA
                        </span>
                        <span className="text-[0.55rem] tracking-[0.4em] uppercase text-kayuba-cream/50 mt-1">
                            Administration
                        </span>
                    </Link>
                </div>

                {/* Sidebar Navigation */}
                <nav className="flex-1 p-4 space-y-2 mt-6">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.path);
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center gap-4 px-4 py-3 text-xs uppercase tracking-widest transition-all duration-300 relative ${
                                    active 
                                        ? 'text-kayuba-gold' 
                                        : 'text-kayuba-cream/65 hover:text-kayuba-gold hover:bg-white/[0.02]'
                                }`}
                            >
                                {active && (
                                    <motion.div 
                                        layoutId="sidebar-active-indicator"
                                        className="absolute left-0 top-0 bottom-0 w-[2px] bg-kayuba-gold" 
                                    />
                                )}
                                <Icon size={16} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Sidebar Footer / User Profile */}
                <div className="p-4 border-t border-kayuba-gold/10">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-kayuba-gold/10 border border-kayuba-gold/30 flex items-center justify-center text-kayuba-gold">
                                <User size={14} />
                            </div>
                            <div className="leading-tight">
                                <p className="text-[0.65rem] uppercase tracking-wider font-semibold text-kayuba-cream">
                                    {user?.username || 'Admin'}
                                </p>
                                <p className="text-[0.55rem] uppercase tracking-widest text-kayuba-gold">
                                    Administrateur
                                </p>
                            </div>
                        </div>
                        <button 
                            onClick={handleLogout}
                            className="text-kayuba-cream/50 hover:text-red-400 transition-colors p-1"
                            title="Se déconnecter"
                        >
                            <LogOut size={16} />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Sidebar Mobile Toggle & Sidebar Drawer */}
            <div className="md:hidden">
                <button 
                    onClick={() => setSidebarOpen(true)}
                    className="fixed top-4 left-4 z-30 p-2 bg-black/60 border border-kayuba-gold/20 text-kayuba-gold"
                >
                    <Menu size={20} />
                </button>

                <AnimatePresence>
                    {sidebarOpen && (
                        <>
                            {/* Backdrop */}
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setSidebarOpen(false)}
                                className="fixed inset-0 bg-black/80 z-40"
                            />

                            {/* Sidebar Drawer */}
                            <motion.aside 
                                initial={{ x: '-100%' }}
                                animate={{ x: 0 }}
                                exit={{ x: '-100%' }}
                                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                                className="fixed inset-y-0 left-0 w-64 bg-kayuba-black border-r border-kayuba-gold/10 z-50 flex flex-col"
                            >
                                <div className="p-6 border-b border-kayuba-gold/10 flex items-center justify-between">
                                    <div className="flex flex-col leading-none">
                                        <span className="font-heading text-2xl font-bold uppercase tracking-[0.2em] text-kayuba-gold">
                                            KAYUBA
                                        </span>
                                    </div>
                                    <button 
                                        onClick={() => setSidebarOpen(false)}
                                        className="text-kayuba-gold"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>

                                <nav className="flex-1 p-4 space-y-2 mt-6">
                                    {menuItems.map((item) => {
                                        const Icon = item.icon;
                                        const active = isActive(item.path);
                                        return (
                                            <Link
                                                key={item.path}
                                                to={item.path}
                                                onClick={() => setSidebarOpen(false)}
                                                className={`flex items-center gap-4 px-4 py-3 text-xs uppercase tracking-widest transition-all duration-300 ${
                                                    active ? 'text-kayuba-gold' : 'text-kayuba-cream/65'
                                                }`}
                                            >
                                                <Icon size={16} />
                                                <span>{item.label}</span>
                                            </Link>
                                        );
                                    })}
                                </nav>

                                <div className="p-4 border-t border-kayuba-gold/10 flex items-center justify-between">
                                    <span className="text-[0.65rem] uppercase tracking-wider font-semibold">
                                        {user?.username || 'Admin'}
                                    </span>
                                    <button onClick={handleLogout} className="text-red-400">
                                        <LogOut size={16} />
                                    </button>
                                </div>
                            </motion.aside>
                        </>
                    )}
                </AnimatePresence>
            </div>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col min-w-0 min-h-screen">
                {/* Header Topbar */}
                <header className="h-16 bg-black/40 border-b border-kayuba-gold/10 flex items-center justify-between px-6 md:px-10 z-10 shrink-0">
                    <div className="flex items-center">
                        {/* Empty placeholder on mobile to preserve balance */}
                        <div className="w-8 md:hidden" />
                        <h1 className="font-heading text-lg md:text-xl uppercase tracking-widest text-kayuba-cream/95">
                            KAYUBA Admin System
                        </h1>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="hidden md:flex items-center gap-2 text-xs text-kayuba-cream/60">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span>Serveur Connecté</span>
                        </div>
                    </div>
                </header>

                {/* Route Page Container */}
                <div className="flex-1 overflow-y-auto p-6 md:p-10 relative z-10">
                    <motion.div
                        key={location.pathname}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        className="h-full"
                    >
                        {children}
                    </motion.div>
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
