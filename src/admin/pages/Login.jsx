import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { Lock, User, ArrowRight } from 'lucide-react';
import { login } from '../services/auth';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!username || !password) {
            toast.error('Veuillez remplir tous les champs.');
            return;
        }

        setLoading(true);
        try {
            await login(username, password);
            toast.success('Connexion réussie !');
            navigate('/admin/dashboard');
        } catch (err) {
            console.error(err);
            toast.error('Identifiants invalides ou erreur serveur.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen bg-[#06100b] flex items-center justify-center overflow-hidden px-4">
            {/* Ambient Lighting (Elegant fine-dining emerald/amber glows) */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                {/* Large soft gold center-back glow */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[radial-gradient(circle,rgba(212,175,55,0.04)_0%,transparent_70%)] rounded-full blur-[120px]" />
                
                {/* Soft emerald side light */}
                <div className="absolute -top-[10%] -left-[10%] w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(13,43,28,0.25)_0%,transparent_70%)] rounded-full blur-[130px]" />
                
                {/* Deep charcoal shadows */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-md p-10 bg-gradient-to-br from-white/[0.03] to-white/[0.005] backdrop-blur-md border border-white/[0.06] shadow-[0_30px_70px_rgba(0,0,0,0.8)] relative z-10 rounded-sm"
            >
                {/* Logo / Header */}
                <div className="text-center mb-10">
                    <span className="font-heading text-3xl font-bold uppercase tracking-[0.25em] text-kayuba-gold text-glow-sm">
                        KAYUBA
                    </span>
                    <p className="text-[0.6rem] tracking-[0.4em] uppercase text-kayuba-cream/50 mt-2">
                        Espace Administration
                    </p>
                    <div className="w-12 h-[1px] bg-kayuba-gold/30 mx-auto mt-5" />
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Username Input */}
                    <div className="space-y-2">
                        <label className="text-[0.6rem] uppercase tracking-[0.25em] text-kayuba-cream/60 block">
                            Nom d'utilisateur
                        </label>
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-kayuba-gold/60">
                                <User size={14} />
                            </span>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full bg-white/[0.02] border border-white/[0.08] focus:border-kayuba-gold/60 text-kayuba-cream rounded-none py-3.5 pl-11 pr-4 text-xs tracking-wider focus:outline-none transition-all duration-300 placeholder-white/10"
                                placeholder="Entrez votre identifiant"
                                required
                            />
                        </div>
                    </div>

                    {/* Password Input */}
                    <div className="space-y-2">
                        <label className="text-[0.6rem] uppercase tracking-[0.25em] text-kayuba-cream/60 block">
                            Mot de passe
                        </label>
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-kayuba-gold/60">
                                <Lock size={14} />
                            </span>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-white/[0.02] border border-white/[0.08] focus:border-kayuba-gold/60 text-kayuba-cream rounded-none py-3.5 pl-11 pr-4 text-xs tracking-wider focus:outline-none transition-all duration-300 placeholder-white/10"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 mt-4 bg-kayuba-gold text-kayuba-black uppercase tracking-[0.2em] text-[0.7rem] font-bold border border-kayuba-gold hover:bg-transparent hover:text-kayuba-gold transition-all duration-400 flex items-center justify-center gap-2"
                    >
                        {loading ? (
                            <span className="w-4 h-4 border-2 border-kayuba-black border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <>
                                Connexion <ArrowRight size={12} />
                            </>
                        )}
                    </button>
                </form>
            </motion.div>
        </div>
    );
};

export default Login;
