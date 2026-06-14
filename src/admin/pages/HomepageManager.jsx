import { useState, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { 
    LayoutTemplate, Image as ImageIcon, Save, Plus, Edit2, Trash2, 
    GripVertical, Eye, EyeOff, Search, X, Loader2
} from 'lucide-react';
import adminApi from '../services/auth';
import AdminLayout from '../layouts/AdminLayout';

export default function HomepageManager() {
    const [activeTab, setActiveTab] = useState('hero');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Hero State
    const [hero, setHero] = useState(null);
    const [heroImageFile, setHeroImageFile] = useState(null);
    const [heroBgImageFile, setHeroBgImageFile] = useState(null);

    // Vision State
    const [vision, setVision] = useState(null);
    const [visionImageFile, setVisionImageFile] = useState(null);

    // Sections State
    const [sections, setSections] = useState([]);
    const [menuItems, setMenuItems] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentSection, setCurrentSection] = useState(null);
    const [sectionImageFile, setSectionImageFile] = useState(null);

    useEffect(() => {
        fetchData();
        fetchMenuItems();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [heroRes, sectionsRes, visionRes] = await Promise.all([
                adminApi.get('menu/homepage-hero/'),
                adminApi.get('menu/homepage-sections/'),
                adminApi.get('menu/homepage-vision/')
            ]);
            
            // Hero
            if (heroRes.data.results && heroRes.data.results.length > 0) {
                setHero(heroRes.data.results[0]);
            } else {
                setHero({
                    title: 'KAYUBA', subtitle: '', primary_button_text: 'Explorer le Menu',
                    primary_button_link: '/menu', secondary_button_text: 'Réserver une table',
                    secondary_button_link: '/reservation', is_visible: true
                });
            }

            // Vision
            const vData = visionRes.data.results || visionRes.data;
            if (vData && vData.length > 0) {
                setVision(vData[0]);
            } else {
                setVision({
                    tag: 'Notre Vision', title: 'L\'Élégance', description: '',
                    stat1_value: '12+', stat1_label: 'Années\nd\'excellence',
                    stat2_value: '80+', stat2_label: 'Plats\ncréatifs',
                    stat3_value: '4.9★', stat3_label: 'Note\nmoyenne',
                    is_visible: true
                });
            }

            // Sections
            setSections(sectionsRes.data.results || sectionsRes.data);
        } catch (error) {
            toast.error('Erreur de chargement des données.');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchMenuItems = async () => {
        try {
            const res = await adminApi.get('menu/items/', { params: { page_size: 1000 } });
            setMenuItems(res.data.results || res.data);
        } catch (error) {
            console.error('Erreur items:', error);
        }
    };

    // --- Hero Management ---
    const handleHeroChange = (e) => {
        const { name, value, type, checked } = e.target;
        setHero(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const saveHero = async () => {
        setSaving(true);
        try {
            const formData = new FormData();
            Object.keys(hero).forEach(key => {
                if (key !== 'image' && key !== 'background_image' && hero[key] !== null) {
                    formData.append(key, hero[key]);
                }
            });
            if (heroImageFile) formData.append('image', heroImageFile);
            if (heroBgImageFile) formData.append('background_image', heroBgImageFile);

            if (hero.id) {
                await adminApi.patch(`menu/homepage-hero/${hero.id}/`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            } else {
                const res = await adminApi.post('menu/homepage-hero/', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                setHero(res.data);
            }
            toast.success('Hero sauvegardé avec succès.');
        } catch (error) {
            toast.error('Erreur lors de la sauvegarde du hero.');
            console.error(error);
        } finally {
            setSaving(false);
        }
    };

    // --- Vision Management ---
    const handleVisionChange = (e) => {
        const { name, value, type, checked } = e.target;
        setVision(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const saveVision = async () => {
        setSaving(true);
        try {
            const formData = new FormData();
            Object.keys(vision).forEach(key => {
                if (key !== 'image' && vision[key] !== null) {
                    formData.append(key, vision[key]);
                }
            });
            if (visionImageFile) formData.append('image', visionImageFile);

            if (vision.id) {
                await adminApi.patch(`menu/homepage-vision/${vision.id}/`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            } else {
                const res = await adminApi.post('menu/homepage-vision/', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                setVision(res.data);
            }
            toast.success('Vision sauvegardée avec succès.');
        } catch (error) {
            toast.error('Erreur lors de la sauvegarde de la vision.');
            console.error(error);
        } finally {
            setSaving(false);
        }
    };

    // --- Section Management ---
    const openSectionModal = (section = null) => {
        if (section) {
            setCurrentSection({ ...section, items: section.items_detail ? section.items_detail.map(i => i.id) : section.items || [] });
        } else {
            setCurrentSection({
                title: '', subtitle: '', description: '', button_text: '', button_link: '',
                is_visible: true, display_order: sections.length, items: []
            });
        }
        setSectionImageFile(null);
        setIsModalOpen(true);
    };

    const closeSectionModal = () => {
        setIsModalOpen(false);
        setCurrentSection(null);
        setSectionImageFile(null);
    };

    const handleSectionChange = (e) => {
        const { name, value, type, checked } = e.target;
        setCurrentSection(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const toggleSectionItem = (itemId) => {
        setCurrentSection(prev => {
            const items = prev.items.includes(itemId)
                ? prev.items.filter(id => id !== itemId)
                : [...prev.items, itemId];
            return { ...prev, items };
        });
    };

    const saveSection = async () => {
        setSaving(true);
        try {
            const formData = new FormData();
            Object.keys(currentSection).forEach(key => {
                if (key === 'items') {
                    currentSection.items.forEach(id => formData.append('items', id));
                } else if (key !== 'image' && key !== 'items_detail' && currentSection[key] !== null) {
                    formData.append(key, currentSection[key]);
                }
            });
            if (sectionImageFile) formData.append('image', sectionImageFile);

            if (currentSection.id) {
                await adminApi.patch(`menu/homepage-sections/${currentSection.id}/`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success('Section mise à jour.');
            } else {
                await adminApi.post('menu/homepage-sections/', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success('Nouvelle section créée.');
            }
            closeSectionModal();
            fetchData();
        } catch (error) {
            toast.error('Erreur lors de la sauvegarde.');
            console.error(error);
        } finally {
            setSaving(false);
        }
    };

    const deleteSection = async (id) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette section ?')) return;
        try {
            await adminApi.delete(`menu/homepage-sections/${id}/`);
            toast.success('Section supprimée.');
            fetchData();
        } catch (error) {
            toast.error('Erreur lors de la suppression.');
        }
    };

    const toggleSectionVisibility = async (section) => {
        try {
            await adminApi.patch(`menu/homepage-sections/${section.id}/`, { is_visible: !section.is_visible });
            setSections(prev => prev.map(s => s.id === section.id ? { ...s, is_visible: !s.is_visible } : s));
        } catch (error) {
            toast.error('Erreur de mise à jour.');
        }
    };

    // --- Drag and Drop ---
    const dragItem = useRef(null);
    const dragOverItem = useRef(null);

    const handleSort = async () => {
        const _sections = [...sections];
        const draggedItemContent = _sections.splice(dragItem.current, 1)[0];
        _sections.splice(dragOverItem.current, 0, draggedItemContent);
        
        // Update display_order based on new index
        const updatedSections = _sections.map((s, index) => ({ ...s, display_order: index }));
        setSections(updatedSections);
        dragItem.current = null;
        dragOverItem.current = null;

        // Save order to API
        try {
            const updates = updatedSections.map(s => ({ id: s.id, display_order: s.display_order }));
            await adminApi.patch('menu/homepage-sections/reorder/', updates);
        } catch (error) {
            toast.error('Erreur lors de la réorganisation.');
        }
    };

    if (loading) return <AdminLayout><div className="flex justify-center p-20"><Loader2 className="animate-spin text-kayuba-gold" /></div></AdminLayout>;

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <h2 className="font-heading text-lg md:text-xl uppercase tracking-widest text-kayuba-gold flex items-center gap-2">
                        <LayoutTemplate size={20} /> Gestionnaire d'Accueil
                    </h2>
                </div>

                {/* Tabs */}
                <div className="flex space-x-1 border-b border-white/10">
                    <button
                        onClick={() => setActiveTab('hero')}
                        className={`px-6 py-3 text-xs font-bold uppercase tracking-widest transition-colors ${activeTab === 'hero' ? 'border-b-2 border-kayuba-gold text-kayuba-gold' : 'text-white/50 hover:text-white'}`}
                    >
                        Hero (En-tête)
                    </button>
                    <button
                        onClick={() => setActiveTab('vision')}
                        className={`px-6 py-3 text-xs font-bold uppercase tracking-widest transition-colors ${activeTab === 'vision' ? 'border-b-2 border-kayuba-gold text-kayuba-gold' : 'text-white/50 hover:text-white'}`}
                    >
                        Vision (Histoire)
                    </button>
                    <button
                        onClick={() => setActiveTab('sections')}
                        className={`px-6 py-3 text-xs font-bold uppercase tracking-widest transition-colors ${activeTab === 'sections' ? 'border-b-2 border-kayuba-gold text-kayuba-gold' : 'text-white/50 hover:text-white'}`}
                    >
                        Sections Dynamiques
                    </button>
                </div>

                {/* HERO TAB */}
                {activeTab === 'hero' && hero && (
                    <div className="glass-dark p-6 rounded-sm border border-kayuba-gold/10 space-y-6 animate-fade-in">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs uppercase tracking-widest text-kayuba-gold/70 mb-2">Titre Principal</label>
                                    <input type="text" name="title" value={hero.title} onChange={handleHeroChange} className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-2 text-kayuba-cream focus:border-kayuba-gold outline-none" />
                                </div>
                                <div>
                                    <label className="block text-xs uppercase tracking-widest text-kayuba-gold/70 mb-2">Sous-titre</label>
                                    <textarea name="subtitle" value={hero.subtitle} onChange={handleHeroChange} rows="3" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-2 text-kayuba-cream focus:border-kayuba-gold outline-none" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] uppercase tracking-widest text-kayuba-gold/70 mb-2">Bouton Primaire (Texte)</label>
                                        <input type="text" name="primary_button_text" value={hero.primary_button_text} onChange={handleHeroChange} className="w-full bg-black/40 border border-white/10 rounded-sm px-3 py-2 text-sm text-kayuba-cream focus:border-kayuba-gold outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] uppercase tracking-widest text-kayuba-gold/70 mb-2">Bouton Primaire (Lien)</label>
                                        <input type="text" name="primary_button_link" value={hero.primary_button_link} onChange={handleHeroChange} className="w-full bg-black/40 border border-white/10 rounded-sm px-3 py-2 text-sm text-kayuba-cream focus:border-kayuba-gold outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] uppercase tracking-widest text-kayuba-gold/70 mb-2">Bouton Secondaire (Texte)</label>
                                        <input type="text" name="secondary_button_text" value={hero.secondary_button_text} onChange={handleHeroChange} className="w-full bg-black/40 border border-white/10 rounded-sm px-3 py-2 text-sm text-kayuba-cream focus:border-kayuba-gold outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] uppercase tracking-widest text-kayuba-gold/70 mb-2">Bouton Secondaire (Lien)</label>
                                        <input type="text" name="secondary_button_link" value={hero.secondary_button_link} onChange={handleHeroChange} className="w-full bg-black/40 border border-white/10 rounded-sm px-3 py-2 text-sm text-kayuba-cream focus:border-kayuba-gold outline-none" />
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs uppercase tracking-widest text-kayuba-gold/70 mb-2">Image Principale (Avant-plan)</label>
                                    {hero.image && !heroImageFile && <img src={hero.image} alt="Hero" className="h-24 object-contain mb-2 bg-black/30 p-2 rounded border border-white/5" />}
                                    <input type="file" accept="image/*" onChange={(e) => setHeroImageFile(e.target.files[0])} className="w-full text-xs text-white/50 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-kayuba-gold file:text-kayuba-black" />
                                </div>
                                <div>
                                    <label className="block text-xs uppercase tracking-widest text-kayuba-gold/70 mb-2">Image de Fond (Parallax)</label>
                                    {hero.background_image && !heroBgImageFile && <img src={hero.background_image} alt="Hero BG" className="h-24 w-full object-cover mb-2 border border-white/5" />}
                                    <input type="file" accept="image/*" onChange={(e) => setHeroBgImageFile(e.target.files[0])} className="w-full text-xs text-white/50 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-kayuba-gold file:text-kayuba-black" />
                                </div>
                                <div className="flex items-center space-x-3 pt-4">
                                    <input type="checkbox" name="is_visible" checked={hero.is_visible} onChange={handleHeroChange} className="w-4 h-4 accent-kayuba-gold" id="heroVisible" />
                                    <label htmlFor="heroVisible" className="text-sm text-kayuba-cream cursor-pointer">Afficher le Hero sur l'accueil</label>
                                </div>
                            </div>
                        </div>
                        <div className="pt-4 border-t border-white/10 flex justify-end">
                            <button onClick={saveHero} disabled={saving} className="bg-kayuba-gold text-kayuba-black px-6 py-2.5 rounded-sm text-xs font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-yellow-500 disabled:opacity-50">
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Sauvegarder Hero
                            </button>
                        </div>
                    </div>
                )}

                {/* VISION TAB */}
                {activeTab === 'vision' && vision && (
                    <div className="glass-dark p-6 rounded-sm border border-kayuba-gold/10 space-y-6 animate-fade-in">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs uppercase tracking-widest text-kayuba-gold/70 mb-2">Label (Tag)</label>
                                        <input type="text" name="tag" value={vision.tag} onChange={handleVisionChange} className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-2 text-sm text-kayuba-cream focus:border-kayuba-gold outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-xs uppercase tracking-widest text-kayuba-gold/70 mb-2">Titre Principal</label>
                                        <input type="text" name="title" value={vision.title} onChange={handleVisionChange} className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-2 text-sm text-kayuba-cream focus:border-kayuba-gold outline-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs uppercase tracking-widest text-kayuba-gold/70 mb-2">Description</label>
                                    <textarea name="description" value={vision.description} onChange={handleVisionChange} rows="6" className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-2 text-sm text-kayuba-cream focus:border-kayuba-gold outline-none" />
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs uppercase tracking-widest text-kayuba-gold/70 mb-2">Image Principale</label>
                                    {vision.image && !visionImageFile && <img src={vision.image} alt="Vision" className="h-32 object-cover mb-2 border border-white/5" />}
                                    <input type="file" accept="image/*" onChange={(e) => setVisionImageFile(e.target.files[0])} className="w-full text-xs text-white/50 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-kayuba-gold file:text-kayuba-black" />
                                </div>
                                
                                <label className="block text-xs uppercase tracking-widest text-kayuba-gold/70 mb-2 mt-4">Statistiques</label>
                                <div className="grid grid-cols-3 gap-2">
                                    <div className="space-y-2">
                                        <input type="text" name="stat1_value" value={vision.stat1_value} onChange={handleVisionChange} placeholder="Valeur" className="w-full bg-black/40 border border-white/10 rounded-sm px-2 py-1.5 text-xs text-kayuba-cream focus:border-kayuba-gold outline-none text-center" />
                                        <textarea name="stat1_label" value={vision.stat1_label} onChange={handleVisionChange} placeholder="Label" rows="2" className="w-full bg-black/40 border border-white/10 rounded-sm px-2 py-1.5 text-[10px] text-white/50 focus:border-kayuba-gold outline-none text-center resize-none" />
                                    </div>
                                    <div className="space-y-2">
                                        <input type="text" name="stat2_value" value={vision.stat2_value} onChange={handleVisionChange} placeholder="Valeur" className="w-full bg-black/40 border border-white/10 rounded-sm px-2 py-1.5 text-xs text-kayuba-cream focus:border-kayuba-gold outline-none text-center" />
                                        <textarea name="stat2_label" value={vision.stat2_label} onChange={handleVisionChange} placeholder="Label" rows="2" className="w-full bg-black/40 border border-white/10 rounded-sm px-2 py-1.5 text-[10px] text-white/50 focus:border-kayuba-gold outline-none text-center resize-none" />
                                    </div>
                                    <div className="space-y-2">
                                        <input type="text" name="stat3_value" value={vision.stat3_value} onChange={handleVisionChange} placeholder="Valeur" className="w-full bg-black/40 border border-white/10 rounded-sm px-2 py-1.5 text-xs text-kayuba-cream focus:border-kayuba-gold outline-none text-center" />
                                        <textarea name="stat3_label" value={vision.stat3_label} onChange={handleVisionChange} placeholder="Label" rows="2" className="w-full bg-black/40 border border-white/10 rounded-sm px-2 py-1.5 text-[10px] text-white/50 focus:border-kayuba-gold outline-none text-center resize-none" />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="pt-4 border-t border-white/10 flex justify-end">
                            <button onClick={saveVision} disabled={saving} className="bg-kayuba-gold text-kayuba-black px-6 py-2.5 rounded-sm text-xs font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-yellow-500 disabled:opacity-50">
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Sauvegarder Vision
                            </button>
                        </div>
                    </div>
                )}

                {/* SECTIONS TAB */}
                {activeTab === 'sections' && (
                    <div className="space-y-6 animate-fade-in">
                        <div className="flex justify-between items-center">
                            <p className="text-sm text-white/50">Gérez les sections qui s'affichent sur la page d'accueil. Glissez-déposez pour réorganiser.</p>
                            <button onClick={() => openSectionModal()} className="bg-kayuba-gold text-kayuba-black px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-yellow-500">
                                <Plus size={16} /> Ajouter une Section
                            </button>
                        </div>

                        <div className="space-y-3">
                            {sections.length === 0 ? (
                                <div className="text-center py-10 text-white/40 border border-dashed border-white/10 rounded-sm">Aucune section trouvée. Créez-en une nouvelle.</div>
                            ) : (
                                sections.map((section, index) => (
                                    <div 
                                        key={section.id}
                                        draggable
                                        onDragStart={(e) => dragItem.current = index}
                                        onDragEnter={(e) => dragOverItem.current = index}
                                        onDragEnd={handleSort}
                                        onDragOver={(e) => e.preventDefault()}
                                        className={`flex items-center gap-4 p-4 rounded-sm border transition-all ${section.is_visible ? 'bg-black/40 border-kayuba-gold/20' : 'bg-black/20 border-white/5 opacity-60'} hover:border-kayuba-gold/50 cursor-move`}
                                    >
                                        <div className="text-white/20"><GripVertical size={20} /></div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-heading text-lg text-kayuba-cream">{section.title}</h3>
                                                {section.subtitle && <span className="text-xs text-kayuba-gold/70 px-2 py-0.5 bg-kayuba-gold/10 rounded-full">{section.subtitle}</span>}
                                            </div>
                                            <p className="text-xs text-white/40 mt-1">{section.items_detail?.length || 0} produits associés</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button onClick={() => toggleSectionVisibility(section)} className={`p-2 rounded-full ${section.is_visible ? 'text-emerald-400 bg-emerald-400/10' : 'text-white/30 bg-white/5'}`} title="Visibilité">
                                                {section.is_visible ? <Eye size={16} /> : <EyeOff size={16} />}
                                            </button>
                                            <button onClick={() => openSectionModal(section)} className="p-2 rounded-full text-kayuba-gold bg-kayuba-gold/10 hover:bg-kayuba-gold/20" title="Modifier">
                                                <Edit2 size={16} />
                                            </button>
                                            <button onClick={() => deleteSection(section.id)} className="p-2 rounded-full text-red-400 bg-red-400/10 hover:bg-red-400/20" title="Supprimer">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* SECTION MODAL */}
            {isModalOpen && currentSection && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-[#0a0a0a] border border-kayuba-gold/20 rounded-sm w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
                        <div className="p-5 border-b border-white/10 flex justify-between items-center bg-black/40">
                            <h3 className="font-heading text-xl text-kayuba-cream">{currentSection.id ? 'Modifier la Section' : 'Nouvelle Section'}</h3>
                            <button onClick={closeSectionModal} className="text-white/50 hover:text-white"><X size={20} /></button>
                        </div>
                        
                        <div className="p-6 overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 custom-scrollbar">
                            {/* Left Col: Info */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-bold uppercase tracking-widest text-kayuba-gold border-b border-kayuba-gold/20 pb-2 mb-4">Informations</h4>
                                <div>
                                    <label className="block text-[10px] uppercase tracking-widest text-white/50 mb-1">Titre <span className="text-red-500">*</span></label>
                                    <input type="text" name="title" value={currentSection.title} onChange={handleSectionChange} className="w-full bg-black/40 border border-white/10 rounded-sm px-3 py-2 text-sm text-kayuba-cream focus:border-kayuba-gold outline-none" required />
                                </div>
                                <div>
                                    <label className="block text-[10px] uppercase tracking-widest text-white/50 mb-1">Sous-titre (Tag)</label>
                                    <input type="text" name="subtitle" value={currentSection.subtitle} onChange={handleSectionChange} className="w-full bg-black/40 border border-white/10 rounded-sm px-3 py-2 text-sm text-kayuba-cream focus:border-kayuba-gold outline-none" />
                                </div>
                                <div>
                                    <label className="block text-[10px] uppercase tracking-widest text-white/50 mb-1">Description (Optionnel)</label>
                                    <textarea name="description" value={currentSection.description} onChange={handleSectionChange} rows="2" className="w-full bg-black/40 border border-white/10 rounded-sm px-3 py-2 text-sm text-kayuba-cream focus:border-kayuba-gold outline-none" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] uppercase tracking-widest text-white/50 mb-1">Texte Bouton</label>
                                        <input type="text" name="button_text" value={currentSection.button_text} onChange={handleSectionChange} placeholder="ex: Voir la carte" className="w-full bg-black/40 border border-white/10 rounded-sm px-3 py-2 text-sm text-kayuba-cream focus:border-kayuba-gold outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] uppercase tracking-widest text-white/50 mb-1">Lien Bouton</label>
                                        <input type="text" name="button_link" value={currentSection.button_link} onChange={handleSectionChange} placeholder="ex: /menu" className="w-full bg-black/40 border border-white/10 rounded-sm px-3 py-2 text-sm text-kayuba-cream focus:border-kayuba-gold outline-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[10px] uppercase tracking-widest text-white/50 mb-1">Image Associée (Optionnel)</label>
                                    <input type="file" accept="image/*" onChange={(e) => setSectionImageFile(e.target.files[0])} className="w-full text-xs text-white/50 file:mr-4 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-[10px] file:font-bold file:bg-kayuba-gold file:text-kayuba-black" />
                                </div>
                            </div>

                            {/* Right Col: Items selection */}
                            <div className="space-y-4 flex flex-col h-full max-h-[500px]">
                                <h4 className="text-xs font-bold uppercase tracking-widest text-kayuba-gold border-b border-kayuba-gold/20 pb-2 mb-4">
                                    Produits ({currentSection.items.length} sélectionnés)
                                </h4>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                                    <input 
                                        type="text" 
                                        placeholder="Rechercher un produit..." 
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full bg-black/40 border border-white/10 rounded-sm py-2 pl-9 pr-3 text-xs text-kayuba-cream focus:border-kayuba-gold outline-none"
                                    />
                                </div>
                                <div className="flex-1 overflow-y-auto border border-white/5 rounded-sm bg-black/20 p-2 space-y-1 custom-scrollbar">
                                    {menuItems
                                        .filter(i => i.name.toLowerCase().includes(searchQuery.toLowerCase()))
                                        .map(item => {
                                            const isSelected = currentSection.items.includes(item.id);
                                            return (
                                                <div 
                                                    key={item.id} 
                                                    onClick={() => toggleSectionItem(item.id)}
                                                    className={`flex items-center gap-3 p-2 rounded-sm cursor-pointer transition-colors ${isSelected ? 'bg-kayuba-gold/10 border border-kayuba-gold/30' : 'hover:bg-white/5 border border-transparent'}`}
                                                >
                                                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? 'border-kayuba-gold bg-kayuba-gold' : 'border-white/30'}`}>
                                                        {isSelected && <div className="w-1.5 h-1.5 bg-black rounded-full" />}
                                                    </div>
                                                    <img src={item.image || 'https://via.placeholder.com/50'} alt="" className="w-8 h-8 object-cover rounded bg-black/50" />
                                                    <div className="flex-1 min-w-0">
                                                        <div className="text-xs text-kayuba-cream truncate font-medium">{item.name}</div>
                                                        <div className="text-[10px] text-white/40">{item.category_name}</div>
                                                    </div>
                                                </div>
                                            );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="p-5 border-t border-white/10 bg-black/40 flex justify-end gap-3">
                            <button onClick={closeSectionModal} className="px-5 py-2 text-xs font-bold uppercase tracking-widest text-white/50 hover:text-white transition-colors">
                                Annuler
                            </button>
                            <button onClick={saveSection} disabled={saving || !currentSection.title} className="bg-kayuba-gold text-kayuba-black px-6 py-2 rounded-sm text-xs font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-yellow-500 disabled:opacity-50 transition-colors">
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Enregistrer la section
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
