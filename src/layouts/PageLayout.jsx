import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { pageTransition } from '../utils/animations';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CartDrawer from '../components/CartDrawer';
import CustomCursor from '../components/CustomCursor';

const PageLayout = ({ children, title }) => {
    useEffect(() => {
        window.scrollTo(0, 0);
        if (title) {
            document.title = `${title} | KAYUBA RESTAURANT`;
        }
    }, [title]);

    return (
        <div className="min-h-screen flex flex-col bg-kayuba-black">
            <CustomCursor />
            <Navbar />
            <CartDrawer />
            
            <motion.main 
                className="flex-grow"
                initial="initial"
                animate="animate"
                exit="exit"
                variants={pageTransition}
            >
                {children}
            </motion.main>

            <Footer />
        </div>
    );
};

export default PageLayout;
