import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, ChevronRight, Plus, Minus, ShoppingBag, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/session';
import api from '../services/api';

const CartDrawer = () => {
    const { isCartOpen, setIsCartOpen, cartItems, updateQuantity, removeFromCart, cartTotal, clearCart } = useCart();
    const navigate = useNavigate();
    const [isCheckingOut, setIsCheckingOut] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [trackingNumber, setTrackingNumber] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        customer_name: '',
        customer_email: '',
        phone_number: '',
        delivery_address: ''
    });

    const handleCheckoutSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const summary = cartItems.map(item => `${item.quantity}x ${item.name}`).join(', ');
            const payload = {
                ...formData,
                items: cartItems.map(item => ({
                    menu_item: item.id,
                    quantity: item.quantity
                }))
            };

            const response = await api.post('orders/', payload);
            const trackingNum = response.data.tracking_number;
            setTrackingNumber(trackingNum);
            
            // Save to localStorage (kayuba_orders_tracking)
            const savedOrders = JSON.parse(localStorage.getItem('kayuba_orders_tracking') || '[]');
            const newOrder = {
                tracking_code: trackingNum,
                date: new Date().toISOString(),
                summary: summary
            };
            
            // Keep only latest 10 orders
            const updatedOrders = [newOrder, ...savedOrders].slice(0, 10);
            localStorage.setItem('kayuba_orders_tracking', JSON.stringify(updatedOrders));

            setIsSuccess(true);
            clearCart();
        } catch (err) {
            const errData = err.response?.data;
            let errorMessage = 'Une erreur est survenue lors de la commande.';
            if (errData && typeof errData === 'object') {
                const firstKey = Object.keys(errData)[0];
                if (firstKey && Array.isArray(errData[firstKey])) {
                    errorMessage = errData[firstKey][0];
                } else if (errData.detail) {
                    errorMessage = errData.detail;
                }
            }
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setIsCartOpen(false);
        setTimeout(() => {
            setIsCheckingOut(false);
            setIsSuccess(false);
            setTrackingNumber('');
        }, 300);
    };

    return (
        <AnimatePresence>
            {isCartOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={handleClose}
                        className="fixed inset-0 bg-black/80 backdrop-blur-md z-[60]"
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed top-0 right-0 h-full w-full sm:w-[450px] bg-kayuba-black border-l border-white/10 z-[70] shadow-2xl flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-6 border-b border-white/10">
                            <h2 className="text-xl font-heading text-kayuba-gold uppercase tracking-widest">
                                {isSuccess ? 'Commande Confirmée' : isCheckingOut ? 'Finaliser' : 'Votre Commande'}
                            </h2>
                            <button 
                                onClick={handleClose}
                                className="text-kayuba-cream/60 hover:text-kayuba-gold transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-6 hide-scrollbar">
                            {isSuccess ? (
                                <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                                    <div className="w-20 h-20 rounded-full bg-kayuba-gold/10 border border-kayuba-gold flex items-center justify-center text-kayuba-gold">
                                        <ShoppingBag className="w-10 h-10" />
                                    </div>
                                    <h3 className="text-2xl font-heading text-kayuba-cream">Merci pour votre commande!</h3>
                                    <p className="text-kayuba-cream/60 text-sm">
                                        Votre commande a été reçue et est en cours de préparation.
                                    </p>
                                    <div className="bg-white/5 p-4 rounded-lg w-full mt-8 border border-white/10">
                                        <p className="text-xs text-kayuba-cream/40 uppercase tracking-widest mb-1">Numéro de suivi</p>
                                        <p className="text-xl font-mono text-kayuba-gold">{trackingNumber}</p>
                                    </div>
                                </div>
                            ) : isCheckingOut ? (
                                <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-6">
                                    {error && (
                                        <div className="p-3 bg-red-900/30 border border-red-500/50 text-red-200 text-sm rounded">
                                            {error}
                                        </div>
                                    )}
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-xs uppercase tracking-widest text-kayuba-cream/60 mb-2">Nom Complet *</label>
                                            <input 
                                                type="text" 
                                                value={formData.customer_name}
                                                onChange={(e) => setFormData({...formData, customer_name: e.target.value})}
                                                className="w-full bg-white/5 border border-white/10 rounded-none px-4 py-3 text-kayuba-cream focus:border-kayuba-gold focus:outline-none transition-colors"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs uppercase tracking-widest text-kayuba-cream/60 mb-2">Email (Optionnel)</label>
                                            <input 
                                                type="email" 
                                                value={formData.customer_email}
                                                onChange={(e) => setFormData({...formData, customer_email: e.target.value})}
                                                className="w-full bg-white/5 border border-white/10 rounded-none px-4 py-3 text-kayuba-cream focus:border-kayuba-gold focus:outline-none transition-colors"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs uppercase tracking-widest text-kayuba-cream/60 mb-2">Téléphone *</label>
                                            <input 
                                                type="tel" 
                                                placeholder="Ex: 0555123456"
                                                value={formData.phone_number}
                                                onChange={(e) => setFormData({...formData, phone_number: e.target.value})}
                                                className="w-full bg-white/5 border border-white/10 rounded-none px-4 py-3 text-kayuba-cream focus:border-kayuba-gold focus:outline-none transition-colors"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs uppercase tracking-widest text-kayuba-cream/60 mb-2">Adresse de Livraison *</label>
                                            <textarea 
                                                rows="3"
                                                value={formData.delivery_address}
                                                onChange={(e) => setFormData({...formData, delivery_address: e.target.value})}
                                                className="w-full bg-white/5 border border-white/10 rounded-none px-4 py-3 text-kayuba-cream focus:border-kayuba-gold focus:outline-none transition-colors resize-none"
                                            />
                                        </div>
                                    </div>
                                </form>
                            ) : cartItems.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
                                    <ShoppingBag className="w-12 h-12 text-kayuba-gold mb-4" />
                                    <p className="font-heading text-xl">Votre panier est vide.</p>
                                    <button 
                                        onClick={handleClose}
                                        className="text-sm text-kayuba-gold uppercase tracking-widest hover:underline mt-8"
                                    >
                                        Découvrir le menu
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {cartItems.map((item) => (
                                        <div key={item.id} className="flex gap-4 bg-white/5 p-4 border border-white/5 group">
                                            {item.image && (
                                                <div className="w-20 h-20 bg-black overflow-hidden flex-shrink-0">
                                                    <img src={item.image} alt={item.name} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                                                </div>
                                            )}
                                            <div className="flex-1 flex flex-col justify-between">
                                                <div className="flex justify-between items-start">
                                                    <h4 className="font-heading text-lg text-kayuba-cream">{item.name}</h4>
                                                    <button onClick={() => removeFromCart(item.id)} className="text-white/20 hover:text-red-400 transition-colors">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                                <p className="text-kayuba-gold font-medium">{formatPrice(item.price)}</p>
                                                <div className="flex items-center space-x-3 mt-2">
                                                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-6 h-6 flex items-center justify-center bg-white/10 hover:bg-kayuba-gold text-white hover:text-black transition-colors rounded-full">
                                                        <Minus className="w-3 h-3" />
                                                    </button>
                                                    <span className="text-sm w-4 text-center">{item.quantity}</span>
                                                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-6 h-6 flex items-center justify-center bg-white/10 hover:bg-kayuba-gold text-white hover:text-black transition-colors rounded-full">
                                                        <Plus className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        {cartItems.length > 0 && !isSuccess && (
                            <div className="p-6 border-t border-white/10 bg-kayuba-black">
                                <div className="flex justify-between items-center mb-6">
                                    <span className="text-sm uppercase tracking-widest text-kayuba-cream/60">Total</span>
                                    <span className="text-2xl font-heading text-kayuba-gold">{formatPrice(cartTotal)}</span>
                                </div>
                                {isCheckingOut ? (
                                    <div className="flex gap-4">
                                        <button 
                                            type="button"
                                            onClick={() => setIsCheckingOut(false)}
                                            className="flex-1 py-4 border border-white/20 text-kayuba-cream uppercase tracking-widest text-sm hover:bg-white/5 transition-colors"
                                        >
                                            Retour
                                        </button>
                                        <button 
                                            type="submit"
                                            form="checkout-form"
                                            disabled={loading}
                                            className="flex-1 py-4 bg-kayuba-gold text-kayuba-black uppercase tracking-widest text-sm font-semibold hover:bg-yellow-500 transition-colors disabled:opacity-50 flex items-center justify-center"
                                        >
                                            {loading ? (
                                                <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                                            ) : 'Confirmer'}
                                        </button>
                                    </div>
                                ) : (
                                    <button 
                                        type="button"
                                        onClick={() => setIsCheckingOut(true)}
                                        className="w-full py-4 bg-kayuba-gold text-kayuba-black uppercase tracking-widest text-sm font-semibold hover:bg-yellow-500 transition-colors flex items-center justify-center gap-2"
                                    >
                                        Passer la commande
                                        <ChevronRight className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        )}
                        {isSuccess && (
                            <div className="p-6 border-t border-white/10 bg-kayuba-black space-y-4">
                                <button 
                                    onClick={() => {
                                        setIsCartOpen(false);
                                        navigate(`/track-order/${trackingNumber}`);
                                        setTimeout(() => {
                                            setIsCheckingOut(false);
                                            setIsSuccess(false);
                                            setTrackingNumber('');
                                        }, 300);
                                    }}
                                    className="w-full py-4 bg-kayuba-gold text-kayuba-black uppercase tracking-widest text-sm font-semibold hover:bg-yellow-500 transition-colors flex items-center justify-center gap-2"
                                >
                                    Suivre ma commande
                                    <Truck className="w-4 h-4" />
                                </button>
                                <button 
                                    onClick={handleClose}
                                    className="w-full py-4 border border-white/10 text-kayuba-cream/60 uppercase tracking-widest text-sm hover:text-kayuba-cream transition-colors"
                                >
                                    Fermer
                                </button>
                            </div>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default CartDrawer;
