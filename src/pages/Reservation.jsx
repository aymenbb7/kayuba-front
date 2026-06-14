import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, Users, Phone, User, MessageSquare, CheckCircle, Search, Copy, RefreshCw, X } from 'lucide-react';
import PageLayout from '../layouts/PageLayout';
import api from '../services/api';
import { toast } from 'react-hot-toast';

export default function Reservation() {
    const [activeTab, setActiveTab] = useState('reserve'); // reserve, tracking
    const [formData, setFormData] = useState({
        customer_name: '',
        phone_number: '',
        date: '',
        time: '',
        number_of_people: 2,
        optional_message: ''
    });
    
    const [status, setStatus] = useState('idle'); // idle, loading, success, error
    const [errorMessage, setErrorMessage] = useState('');
    const [createdCode, setCreatedCode] = useState('');

    // Tracking states
    const [trackedReservations, setTrackedReservations] = useState([]);
    const [loadingTracking, setLoadingTracking] = useState(false);
    const [manualCode, setManualCode] = useState('');
    const [manualError, setManualError] = useState('');

    useEffect(() => {
        if (activeTab === 'tracking') {
            fetchSavedReservations();
        }
    }, [activeTab]);

    const fetchSavedReservations = async () => {
        const codes = JSON.parse(localStorage.getItem('kayuba_reservation_codes') || '[]');
        if (codes.length === 0) {
            setTrackedReservations([]);
            return;
        }
        setLoadingTracking(true);
        const fetched = [];
        const validCodes = [];
        
        for (const code of codes) {
            try {
                const res = await api.get(`reservations/track/${code}/`);
                fetched.push(res.data);
                validCodes.push(code);
            } catch (err) {
                console.error("Error fetching tracking code", code, err);
                // If 404, we don't save it, filtering it out from storage
                if (err.response?.status !== 404) {
                    validCodes.push(code);
                }
            }
        }
        
        localStorage.setItem('kayuba_reservation_codes', JSON.stringify(validCodes));
        setTrackedReservations(fetched);
        setLoadingTracking(false);
    };

    const handleManualTrack = async (e) => {
        e.preventDefault();
        const codeToSearch = manualCode.trim().toUpperCase();
        if (!codeToSearch) return;
        setLoadingTracking(true);
        setManualError('');
        
        try {
            const res = await api.get(`reservations/track/${codeToSearch}/`);
            // Save it to localStorage
            const codes = JSON.parse(localStorage.getItem('kayuba_reservation_codes') || '[]');
            if (!codes.includes(res.data.tracking_code)) {
                codes.push(res.data.tracking_code);
                localStorage.setItem('kayuba_reservation_codes', JSON.stringify(codes));
            }
            setManualCode('');
            await fetchSavedReservations();
            toast.success("Réservation ajoutée au suivi.");
        } catch (err) {
            setManualError(err.response?.data?.detail || "Code de réservation introuvable.");
        } finally {
            setLoadingTracking(false);
        }
    };

    const handleCancelReservation = async (code) => {
        if (!window.confirm("Êtes-vous sûr de vouloir annuler cette réservation ?")) return;
        try {
            await api.post(`reservations/track/${code}/cancel/`);
            toast.success("Réservation annulée.");
            fetchSavedReservations();
        } catch (err) {
            toast.error(err.response?.data?.detail || "Impossible d'annuler la réservation.");
        }
    };

    const handleRemoveFromTracking = (code) => {
        const codes = JSON.parse(localStorage.getItem('kayuba_reservation_codes') || '[]');
        const updated = codes.filter(c => c !== code);
        localStorage.setItem('kayuba_reservation_codes', JSON.stringify(updated));
        fetchSavedReservations();
        toast.success("Suivi retiré de la liste.");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('loading');
        setErrorMessage('');
        
        try {
            const response = await api.post('reservations/', formData);
            const trackingCode = response.data.tracking_code;
            setCreatedCode(trackingCode);
            
            // Save to localStorage
            const savedCodes = JSON.parse(localStorage.getItem('kayuba_reservation_codes') || '[]');
            if (!savedCodes.includes(trackingCode)) {
                savedCodes.push(trackingCode);
                localStorage.setItem('kayuba_reservation_codes', JSON.stringify(savedCodes));
            }
            
            setStatus('success');
        } catch (error) {
            setErrorMessage(error.response?.data?.detail || error.response?.data?.phone_number?.[0] || 'Erreur lors de la réservation. Veuillez vérifier vos informations.');
            setStatus('error');
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        toast.success("Code copié dans le presse-papiers !");
    };

    return (
        <PageLayout title="Réservation">
            <div className="min-h-screen bg-kayuba-black relative overflow-hidden flex items-center justify-center py-24">
                {/* Background Elements */}
                <div className="absolute inset-0 z-0">
                    <img src="/assets/images/editorial_1.png" alt="Decor" className="w-full h-full object-cover opacity-10" />
                    <div className="absolute inset-0 bg-gradient-to-t from-kayuba-black via-kayuba-black/85 to-transparent" />
                </div>
                
                <motion.div 
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="relative z-10 w-full max-w-2xl px-6"
                >
                    <div className="glass-dark border border-kayuba-gold/20 p-6 md:p-12 shadow-2xl relative overflow-hidden">
                        {/* Gold accent line */}
                        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-kayuba-gold/60 to-transparent" />

                        {/* Custom Tab Navigation */}
                        <div className="flex border-b border-white/10 mb-8 justify-center gap-6">
                            <button 
                                onClick={() => setActiveTab('reserve')} 
                                className={`pb-3 px-4 uppercase tracking-widest text-[0.65rem] transition-all duration-300 ${activeTab === 'reserve' ? 'text-kayuba-gold border-b border-kayuba-gold font-bold' : 'text-white/40 hover:text-white'}`}
                            >
                                Réserver une table
                            </button>
                            <button 
                                onClick={() => setActiveTab('tracking')} 
                                className={`pb-3 px-4 uppercase tracking-widest text-[0.65rem] transition-all duration-300 ${activeTab === 'tracking' ? 'text-kayuba-gold border-b border-kayuba-gold font-bold' : 'text-white/40 hover:text-white'}`}
                            >
                                Suivre mes réservations
                            </button>
                        </div>

                        <AnimatePresence mode="wait">
                            {activeTab === 'reserve' ? (
                                <motion.div
                                    key="reserve-tab"
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 10 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <div className="text-center mb-8">
                                        <h1 className="font-heading text-3xl text-kayuba-cream uppercase tracking-widest mb-3">Réserver une Table</h1>
                                        <p className="text-kayuba-cream/50 font-serif italic text-xs">Vivez une expérience gastronomique inoubliable.</p>
                                    </div>

                                    {status === 'success' ? (
                                        <motion.div
                                            key="success"
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="flex flex-col items-center justify-center py-6 text-center space-y-6"
                                        >
                                            <div className="w-16 h-16 rounded-full border border-kayuba-gold/30 flex items-center justify-center text-kayuba-gold">
                                                <CheckCircle className="w-8 h-8" />
                                            </div>
                                            <div className="space-y-2">
                                                <h3 className="font-heading text-lg text-kayuba-cream uppercase tracking-wider">Demande de Réservation Reçue</h3>
                                                <p className="text-xs text-kayuba-cream/60 max-w-sm mx-auto leading-relaxed">
                                                    Votre demande de réservation a été enregistrée avec succès. Notez votre code de suivi ci-dessous pour suivre son statut en temps réel.
                                                </p>
                                            </div>
                                            
                                            {/* Code Display Card */}
                                            <div className="w-full max-w-xs bg-black/40 border border-kayuba-gold/20 p-4 flex flex-col items-center gap-2">
                                                <span className="text-[0.55rem] uppercase tracking-widest text-white/40">Code de suivi</span>
                                                <span className="text-xl font-mono tracking-widest text-kayuba-gold font-bold">{createdCode}</span>
                                                <button 
                                                    onClick={() => copyToClipboard(createdCode)}
                                                    className="text-[0.6rem] uppercase tracking-wider text-white/50 hover:text-white transition-colors underline decoration-dotted flex items-center gap-1"
                                                >
                                                    <Copy size={10} /> Copier le code
                                                </button>
                                            </div>

                                            <div className="flex gap-4 pt-4">
                                                <button 
                                                    onClick={() => { setStatus('idle'); setFormData({...formData, customer_name: '', optional_message: ''}); }}
                                                    className="px-4 py-2 border border-white/10 hover:border-white/20 text-white/70 hover:text-white uppercase tracking-widest text-[0.6rem] transition-all"
                                                >
                                                    Nouvelle Réservation
                                                </button>
                                                <button 
                                                    onClick={() => { setActiveTab('tracking'); setStatus('idle'); }}
                                                    className="px-4 py-2 bg-kayuba-gold hover:bg-transparent text-kayuba-black hover:text-kayuba-gold border border-kayuba-gold uppercase tracking-widest text-[0.6rem] font-bold transition-all"
                                                >
                                                    Suivre l'état
                                                </button>
                                            </div>
                                        </motion.div>
                                    ) : (
                                        <form onSubmit={handleSubmit} className="space-y-6">
                                            {status === 'error' && (
                                                <div className="p-4 border border-red-500/30 bg-red-500/10 text-red-200 text-xs text-center">
                                                    {errorMessage}
                                                </div>
                                            )}

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                {/* Name */}
                                                <div className="space-y-2">
                                                    <label className="text-[0.65rem] uppercase tracking-widest text-kayuba-cream/50 flex items-center gap-2">
                                                        <User className="w-3 h-3" /> Nom Complet
                                                    </label>
                                                    <input 
                                                        required 
                                                        name="customer_name"
                                                        value={formData.customer_name}
                                                        onChange={handleChange}
                                                        className="w-full bg-white/5 border-b border-white/10 px-4 py-3 text-kayuba-cream focus:border-kayuba-gold outline-none transition-colors text-xs"
                                                        placeholder="Votre nom"
                                                    />
                                                </div>
                                                {/* Phone */}
                                                <div className="space-y-2">
                                                    <label className="text-[0.65rem] uppercase tracking-widest text-kayuba-cream/50 flex items-center gap-2">
                                                        <Phone className="w-3 h-3" /> Téléphone
                                                    </label>
                                                    <input 
                                                        required 
                                                        name="phone_number"
                                                        type="tel"
                                                        pattern="(05|06|07)[0-9]{8}"
                                                        value={formData.phone_number}
                                                        onChange={handleChange}
                                                        className="w-full bg-white/5 border-b border-white/10 px-4 py-3 text-kayuba-cream focus:border-kayuba-gold outline-none transition-colors text-xs"
                                                        placeholder="Ex: 0555123456"
                                                    />
                                                </div>
                                                {/* Date */}
                                                <div className="space-y-2">
                                                    <label className="text-[0.65rem] uppercase tracking-widest text-kayuba-cream/50 flex items-center gap-2">
                                                        <Calendar className="w-3 h-3" /> Date
                                                    </label>
                                                    <input 
                                                        required 
                                                        name="date"
                                                        type="date"
                                                        min={new Date().toISOString().split('T')[0]}
                                                        value={formData.date}
                                                        onChange={handleChange}
                                                        className="w-full bg-white/5 border-b border-white/10 px-4 py-3 text-kayuba-cream focus:border-kayuba-gold outline-none transition-colors color-scheme-dark text-xs"
                                                    />
                                                </div>
                                                {/* Time */}
                                                <div className="space-y-2">
                                                    <label className="text-[0.65rem] uppercase tracking-widest text-kayuba-cream/50 flex items-center gap-2">
                                                        <Clock className="w-3 h-3" /> Heure
                                                    </label>
                                                    <input 
                                                        required 
                                                        name="time"
                                                        type="time"
                                                        value={formData.time}
                                                        onChange={handleChange}
                                                        className="w-full bg-white/5 border-b border-white/10 px-4 py-3 text-kayuba-cream focus:border-kayuba-gold outline-none transition-colors color-scheme-dark text-xs"
                                                    />
                                                </div>
                                            </div>

                                            {/* People Count */}
                                            <div className="space-y-2">
                                                <label className="text-[0.65rem] uppercase tracking-widest text-kayuba-cream/50 flex items-center gap-2">
                                                    <Users className="w-3 h-3" /> Personnes
                                                </label>
                                                <select 
                                                    name="number_of_people"
                                                    value={formData.number_of_people}
                                                    onChange={handleChange}
                                                    className="w-full bg-white/5 border-b border-white/10 px-4 py-3 text-kayuba-cream focus:border-kayuba-gold outline-none transition-colors appearance-none text-xs"
                                                >
                                                    {[1,2,3,4,5,6,7,8,9,10].map(n => (
                                                        <option key={n} value={n} className="bg-kayuba-card text-kayuba-cream">{n} {n === 1 ? 'Personne' : 'Personnes'}</option>
                                                    ))}
                                                    <option value="11" className="bg-kayuba-card text-kayuba-cream">11+ Personnes (Contactez-nous)</option>
                                                </select>
                                            </div>

                                            {/* Message */}
                                            <div className="space-y-2">
                                                <label className="text-[0.65rem] uppercase tracking-widest text-kayuba-cream/50 flex items-center gap-2">
                                                    <MessageSquare className="w-3 h-3" /> Demandes Spéciales
                                                </label>
                                                <textarea 
                                                    name="optional_message"
                                                    rows="3"
                                                    value={formData.optional_message}
                                                    onChange={handleChange}
                                                    className="w-full bg-white/5 border-b border-white/10 px-4 py-3 text-kayuba-cream focus:border-kayuba-gold outline-none transition-colors resize-none text-xs"
                                                    placeholder="Allergies, occasion spéciale..."
                                                />
                                            </div>

                                            <button 
                                                type="submit" 
                                                disabled={status === 'loading'}
                                                className="w-full btn-gold mt-4 disabled:opacity-50 text-xs py-3"
                                            >
                                                {status === 'loading' ? 'Traitement...' : 'Confirmer la Demande'}
                                            </button>
                                        </form>
                                    )}
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="tracking-tab"
                                    initial={{ opacity: 0, x: 10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    transition={{ duration: 0.3 }}
                                    className="space-y-6"
                                >
                                    <div className="text-center mb-6">
                                        <h1 className="font-heading text-3xl text-kayuba-cream uppercase tracking-widest mb-3">Suivi de Réservation</h1>
                                        <p className="text-kayuba-cream/50 font-serif italic text-xs">Suivez en temps réel l'avancement de votre demande.</p>
                                    </div>

                                    {/* Manual tracking search */}
                                    <form onSubmit={handleManualTrack} className="flex gap-2">
                                        <div className="relative flex-grow">
                                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/40">
                                                <Search size={14} />
                                            </span>
                                            <input
                                                type="text"
                                                placeholder="Saisir code de suivi (ex: RSV-84KF29)..."
                                                value={manualCode}
                                                onChange={(e) => setManualCode(e.target.value)}
                                                className="w-full bg-black/40 border border-white/10 text-kayuba-cream rounded-none py-2.5 pl-9 pr-4 text-xs focus:outline-none focus:border-kayuba-gold/60 transition-all placeholder-white/20 uppercase"
                                            />
                                        </div>
                                        <button 
                                            type="submit"
                                            className="px-4 bg-kayuba-gold text-kayuba-black text-[0.65rem] uppercase tracking-widest font-bold hover:bg-transparent hover:text-kayuba-gold border border-kayuba-gold transition-all"
                                        >
                                            Suivre
                                        </button>
                                    </form>

                                    {manualError && (
                                        <p className="text-red-400 text-[0.7rem] text-center">{manualError}</p>
                                    )}

                                    {/* List of tracked reservations */}
                                    <div className="space-y-6 pt-4">
                                        <div className="flex justify-between items-center pb-2 border-b border-white/5">
                                            <h3 className="text-[0.65rem] uppercase tracking-widest text-white/50 font-bold">Mes demandes suivies</h3>
                                            <button 
                                                onClick={fetchSavedReservations} 
                                                disabled={loadingTracking}
                                                className="text-[0.65rem] text-kayuba-gold hover:text-white transition-colors flex items-center gap-1 disabled:opacity-30"
                                            >
                                                <RefreshCw size={10} className={loadingTracking ? "animate-spin" : ""} /> Actualiser
                                            </button>
                                        </div>

                                        {loadingTracking ? (
                                            <div className="py-12 flex justify-center">
                                                <div className="w-8 h-8 border border-t-transparent border-kayuba-gold rounded-full animate-spin"></div>
                                            </div>
                                        ) : trackedReservations.length > 0 ? (
                                            <div className="space-y-6">
                                                {trackedReservations.map((res) => {
                                                    const isPending = res.status === 'pending';
                                                    const isConfirmed = res.status === 'confirmed';
                                                    const isRejected = res.status === 'rejected';
                                                    const isCancelled = res.status === 'cancelled';
                                                    
                                                    let statusText = "En attente";
                                                    let statusColorClass = "border-kayuba-gold text-kayuba-gold bg-kayuba-gold/5";
                                                    let messageText = "Votre réservation est en attente de validation.";
                                                    
                                                    if (isConfirmed) {
                                                        statusText = "Confirmée";
                                                        statusColorClass = "border-emerald-500/40 text-emerald-400 bg-emerald-500/5 animate-pulse";
                                                        messageText = "Votre réservation a été confirmée. Nous avons hâte de vous accueillir chez KAYUBA.";
                                                    } else if (isRejected) {
                                                        statusText = "Refusée";
                                                        statusColorClass = "border-red-500/40 text-red-400 bg-red-500/5";
                                                        messageText = "Votre réservation n'a pas pu être acceptée. Veuillez choisir un autre créneau.";
                                                    } else if (isCancelled) {
                                                        statusText = "Annulée";
                                                        statusColorClass = "border-white/10 text-white/40 bg-white/[0.01]";
                                                        messageText = "Votre réservation a été annulée.";
                                                    }

                                                    return (
                                                        <div key={res.tracking_code} className="bg-black/35 border border-white/5 p-5 md:p-6 space-y-4 relative">
                                                            
                                                            {/* Close button to remove from list */}
                                                            <button 
                                                                onClick={() => handleRemoveFromTracking(res.tracking_code)}
                                                                className="absolute top-4 right-4 text-white/20 hover:text-white transition-colors"
                                                                title="Retirer de la liste"
                                                            >
                                                                <X size={14} />
                                                            </button>

                                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/5 pr-6">
                                                                <div>
                                                                    <span className="text-[0.55rem] uppercase tracking-widest text-white/40 font-mono">Code : {res.tracking_code}</span>
                                                                    <h4 className="font-heading text-sm text-kayuba-cream uppercase tracking-wider">{res.customer_name}</h4>
                                                                </div>
                                                                <span className={`px-3 py-1 text-[0.55rem] uppercase tracking-widest border font-semibold inline-block ${statusColorClass}`}>
                                                                    {statusText}
                                                                </span>
                                                            </div>

                                                            {/* Visual Steps Timeline */}
                                                            <div className="py-2 flex items-center justify-between text-[0.55rem] uppercase tracking-widest text-white/30 relative">
                                                                <div className="absolute left-0 right-0 h-[1px] bg-white/10 top-1/2 -translate-y-1/2 z-0" />
                                                                
                                                                <div className="relative z-10 bg-kayuba-black px-2 flex flex-col items-center">
                                                                    <div className="w-5 h-5 rounded-full border border-kayuba-gold bg-kayuba-gold text-kayuba-black flex items-center justify-center font-bold text-[0.5rem] mb-1">1</div>
                                                                    <span>Demande</span>
                                                                </div>

                                                                <div className="relative z-10 bg-kayuba-black px-2 flex flex-col items-center">
                                                                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center font-bold text-[0.5rem] mb-1 ${
                                                                        isConfirmed || isRejected || isCancelled 
                                                                            ? 'border-kayuba-gold bg-kayuba-gold text-kayuba-black' 
                                                                            : 'border-white/20 bg-black text-white/40'
                                                                    }`}>2</div>
                                                                    <span>Traitement</span>
                                                                </div>

                                                                <div className="relative z-10 bg-kayuba-black px-2 flex flex-col items-center">
                                                                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center font-bold text-[0.5rem] mb-1 ${
                                                                        isConfirmed 
                                                                            ? 'border-emerald-500 bg-emerald-500 text-black' 
                                                                            : isRejected 
                                                                                ? 'border-red-500 bg-red-500 text-black' 
                                                                                : isCancelled
                                                                                    ? 'border-white/20 bg-white/20 text-black'
                                                                                    : 'border-white/20 bg-black text-white/40'
                                                                    }`}>3</div>
                                                                    <span>{isRejected ? 'Refusé' : isCancelled ? 'Annulé' : 'Confirmé'}</span>
                                                                </div>
                                                            </div>

                                                            <div className="grid grid-cols-3 gap-2 text-center text-xs py-2 bg-white/[0.01] border border-white/5">
                                                                <div className="space-y-1">
                                                                    <span className="text-[0.55rem] uppercase tracking-widest text-white/30 block">Date</span>
                                                                    <span className="text-white/80 font-mono">{res.date}</span>
                                                                </div>
                                                                <div className="space-y-1">
                                                                    <span className="text-[0.55rem] uppercase tracking-widest text-white/30 block">Heure</span>
                                                                    <span className="text-white/80 font-mono">{res.time}</span>
                                                                </div>
                                                                <div className="space-y-1">
                                                                    <span className="text-[0.55rem] uppercase tracking-widest text-white/30 block">Couverts</span>
                                                                    <span className="text-white/80 font-mono">{res.number_of_people} {res.number_of_people === 1 ? 'Pers.' : 'Pers.'}</span>
                                                                </div>
                                                            </div>

                                                            <div className="space-y-2">
                                                                <p className="text-[0.65rem] text-kayuba-cream/70 font-serif italic bg-white/[0.02] p-3 border-l border-kayuba-gold/40 leading-relaxed">
                                                                    "{messageText}"
                                                                </p>
                                                                {res.admin_message && (
                                                                    <div className="p-3 bg-red-950/20 border border-red-900/25 text-[0.65rem] text-red-200/70 leading-relaxed">
                                                                        <span className="uppercase tracking-wider text-[0.55rem] text-red-400 block mb-1">Message du restaurant :</span>
                                                                        {res.admin_message}
                                                                    </div>
                                                                )}
                                                            </div>

                                                            {/* Cancel Action */}
                                                            {(isPending || isConfirmed) && (
                                                                <div className="flex justify-end pt-2">
                                                                    <button
                                                                        onClick={() => handleCancelReservation(res.tracking_code)}
                                                                        className="text-[0.55rem] uppercase tracking-widest text-red-400/60 hover:text-red-400 transition-colors flex items-center gap-1"
                                                                    >
                                                                        Annuler la réservation
                                                                    </button>
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <div className="text-center py-12 text-[0.65rem] text-white/35 uppercase tracking-widest">
                                                Aucune réservation suivie. Saisissez un code ci-dessus pour commencer.
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>
            </div>
        </PageLayout>
    );
}
