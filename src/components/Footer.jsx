import React from 'react';

const Footer = () => {
    return (
        <footer className="bg-kayuba-black border-t border-white/10 pt-16 pb-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left">
                    
                    {/* Brand */}
                    <div className="flex flex-col items-center md:items-start space-y-4">
                        <div className="flex flex-col items-center group cursor-pointer">
                            <span className="text-3xl font-heading font-bold text-kayuba-gold tracking-widest uppercase">
                                Kayuba
                            </span>
                            <span className="text-xs tracking-[0.3em] text-kayuba-cream/70 uppercase">
                                Restaurant
                            </span>
                        </div>
                        <p className="text-sm text-kayuba-cream/60 max-w-xs mt-4">
                            Une nouvelle expérience culinaire au cœur de l'élégance méditerranéenne.
                        </p>
                    </div>

                    {/* Contact */}
                    <div className="flex flex-col space-y-4">
                        <h3 className="text-kayuba-gold font-heading text-xl uppercase tracking-widest">Contact</h3>
                        <div className="text-sm text-kayuba-cream/60 space-y-2">
                            <p>
                                <a 
                                    href="https://maps.app.goo.gl/EKUwjG7j4xGUousB6" 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="hover:text-kayuba-gold transition-colors"
                                >
                                    Alger, Algérie
                                </a>
                            </p>
                            <p className="mt-4 text-kayuba-cream hover:text-kayuba-gold transition-colors">
                                <a href="tel:+213563053618">+213 563 053 618</a>
                            </p>
                            <p className="hover:text-kayuba-gold transition-colors">
                                <a href="mailto:contact@kayuba.dz">contact@kayuba.dz</a>
                            </p>
                        </div>
                    </div>
 
                    {/* Socials */}
                    <div className="flex flex-col space-y-4">
                        <h3 className="text-kayuba-gold font-heading text-xl uppercase tracking-widest">Suivez-nous</h3>
                        <div className="flex space-x-6 justify-center md:justify-start">
                            {/* Instagram */}
                            <a 
                                href="https://www.instagram.com/kayuba_restaurant/" 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="text-kayuba-cream/60 hover:text-kayuba-gold transition-colors duration-300"
                                aria-label="Instagram"
                            >
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                    <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" />
                                </svg>
                            </a>
                            {/* Facebook */}
                            <a 
                                href="https://www.facebook.com/kayuba_restaurant" 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="text-kayuba-cream/60 hover:text-kayuba-gold transition-colors duration-300"
                                aria-label="Facebook"
                            >
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                    <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
                                </svg>
                            </a>
                            {/* TikTok */}
                            <a 
                                href="https://www.tiktok.com/@kayuba_restaurant" 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="text-kayuba-cream/60 hover:text-kayuba-gold transition-colors duration-300"
                                aria-label="TikTok"
                            >
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.02 1.59 4.23.97 1.2 2.27 2.05 3.73 2.45v3.94c-1.36-.07-2.71-.49-3.9-1.25-.79-.51-1.48-1.19-2-2v7.14c-.03 2.04-.64 4.02-1.78 5.66-1.12 1.63-2.73 2.85-4.6 3.51-1.89.67-3.95.73-5.88.19-1.92-.54-3.64-1.68-4.9-3.26-1.28-1.6-1.99-3.6-2.03-5.67-.03-2.07.61-4.1 1.83-5.74C3.76 7.42 5.43 6.2 7.33 5.56c1.37-.46 2.82-.57 4.25-.33v4.03c-.88-.24-1.81-.19-2.65.17-.83.35-1.54.96-2.01 1.77-.47.8-.68 1.73-.62 2.67.06.94.46 1.83 1.12 2.5.67.66 1.55 1.07 2.49 1.13.94.06 1.88-.17 2.68-.65.79-.47 1.4-1.18 1.75-2.02.26-.64.38-1.33.35-2.02V.02z" />
                                </svg>
                            </a>
                        </div>
                    </div>
                </div>

                <div className="mt-16 pt-8 border-t border-white/5 text-center flex flex-col md:flex-row justify-between items-center text-xs text-kayuba-cream/40 uppercase tracking-widest">
                    <p>&copy; {new Date().getFullYear()} KAYUBA RESTAURANT. Tous droits réservés.</p>
                    <div className="space-x-4 mt-4 md:mt-0">
                        <a href="#" className="hover:text-kayuba-gold transition-colors">Mentions Légales</a>
                        <a href="#" className="hover:text-kayuba-gold transition-colors">Confidentialité</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
