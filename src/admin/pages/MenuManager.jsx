import { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Plus, 
    Edit2, 
    Trash2, 
    Eye, 
    EyeOff, 
    Search, 
    Image as ImageIcon,
    UploadCloud,
    X,
    Filter,
    ChevronLeft,
    ChevronRight,
    Loader2,
    Save
} from 'lucide-react';
import adminApi from '../services/auth';
import AdminLayout from '../layouts/AdminLayout';

const MenuManager = () => {
    const [items, setItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    // Menu Hero State
    const [menuHero, setMenuHero] = useState(null);
    const [menuHeroFile, setMenuHeroFile] = useState(null);
    const [savingHero, setSavingHero] = useState(false);
    
    // Pagination & Search & Filtering States
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    
    // Modal & Form States
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [uploadedFile, setUploadedFile] = useState(null);
    const [imagePreview, setImagePreview] = useState('');
    
        const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [category, setCategory] = useState('');
    const [isAvailable, setIsAvailable] = useState(true);
    const [featured, setFeatured] = useState(false);
    const [stockCount, setStockCount] = useState(0);

    // Category management states
    const [isAddingCategory, setIsAddingCategory] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [editingCategoryId, setEditingCategoryId] = useState(null);
    const [editingCategoryName, setEditingCategoryName] = useState('');
    const [categoryToDelete, setCategoryToDelete] = useState(null);

    const handleCreateCategory = async (catName) => {
        if (!catName.trim()) return;
        try {
            const res = await adminApi.post('menu/categories/', { name: catName.trim() });
            toast.success('Catégorie ajoutée !');
            await fetchCategories();
            setSelectedCategory(res.data.id);
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors de la création de la catégorie.');
        }
    };

    const handleRenameCategory = async (id, newName) => {
        if (!newName.trim()) return;
        try {
            await adminApi.patch(`menu/categories/${id}/`, { name: newName.trim() });
            toast.success('Catégorie renommée !');
            await fetchCategories();
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors du renommage.');
        }
    };

    const handleDeleteCategory = async (cat, force = false) => {
        if (cat.item_count > 0 && !force) {
            setCategoryToDelete(cat);
            return;
        }
        try {
            await adminApi.delete(`menu/categories/${cat.id}/`);
            toast.success('Catégorie supprimée.');
            setCategoryToDelete(null);
            if (selectedCategory == cat.id) {
                setSelectedCategory('');
            }
            await fetchCategories();
            await fetchItems();
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors de la suppression.');
        }
    };

    const handleDeactivateCategory = async (cat) => {
        try {
            await adminApi.patch(`menu/categories/${cat.id}/`, { is_active: false });
            toast.success('Catégorie désactivée.');
            setCategoryToDelete(null);
            await fetchCategories();
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors de la désactivation.');
        }
    };

    const itemsPerPage = 8;

    useEffect(() => {
        fetchCategories();
        fetchItems();
        fetchMenuHero();
    }, [currentPage, searchQuery, selectedCategory]);

    const fetchMenuHero = async () => {
        try {
            const res = await adminApi.get('menu/menu-hero/');
            if (res.data.results && res.data.results.length > 0) {
                setMenuHero(res.data.results[0]);
            } else {
                setMenuHero({ id: null, image: null, is_visible: true });
            }
        } catch (error) {
            console.error('Menu Hero Error:', error);
        }
    };

    const handleSaveMenuHero = async () => {
        setSavingHero(true);
        try {
            const formData = new FormData();
            if (menuHeroFile) formData.append('image', menuHeroFile);

            if (menuHero?.id) {
                await adminApi.patch(`menu/menu-hero/${menuHero.id}/`, formData, { headers: { 'Content-Type': 'multipart/form-data' }});
            } else {
                await adminApi.post('menu/menu-hero/', formData, { headers: { 'Content-Type': 'multipart/form-data' }});
            }
            toast.success('Image principale mise à jour.');
            fetchMenuHero();
            setMenuHeroFile(null);
        } catch (error) {
            toast.error('Erreur lors de la sauvegarde de l\'image principale.');
        } finally {
            setSavingHero(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await adminApi.get('menu/categories/');
            setCategories(response.data.results || response.data);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchItems = async () => {
        try {
            setLoading(true);
            const params = {
                page: currentPage,
                page_size: itemsPerPage,
                search: searchQuery,
            };
            if (selectedCategory) {
                params.category = selectedCategory;
            }
            const response = await adminApi.get('menu/items/', { params });
            setItems(response.data.results || response.data);
            
            const totalCount = response.data.count || (response.data.results || response.data).length;
            setTotalPages(Math.ceil(totalCount / itemsPerPage) || 1);
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors du chargement de la carte.');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleAvailability = async (item) => {
        const previousState = item.is_available;
        
        // Optimistic UI Update
        setItems(prevItems => 
            prevItems.map(i => i.id === item.id ? { ...i, is_available: !previousState } : i)
        );

        try {
            await adminApi.patch(`menu/items/${item.id}/`, { is_available: !previousState });
            toast.success(`${item.name} est maintenant ${!previousState ? 'disponible' : 'indisponible'}.`);
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors de la mise à jour.');
            // Revert state on error
            setItems(prevItems => 
                prevItems.map(i => i.id === item.id ? { ...i, is_available: previousState } : i)
            );
        }
    };

    const handleToggleFeatured = async (item) => {
        const previousState = item.featured;
        
        // Optimistic UI Update
        setItems(prevItems => 
            prevItems.map(i => i.id === item.id ? { ...i, featured: !previousState } : i)
        );

        try {
            await adminApi.patch(`menu/items/${item.id}/`, { featured: !previousState });
            toast.success(`${item.name} est maintenant ${!previousState ? 'mis en avant' : 'retiré des favoris'}.`);
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors de la mise à jour.');
            // Revert state on error
            setItems(prevItems => 
                prevItems.map(i => i.id === item.id ? { ...i, featured: previousState } : i)
            );
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Voulez-vous vraiment supprimer cet article ?')) return;
        try {
            await adminApi.delete(`menu/items/${id}/`);
            toast.success('Article supprimé avec succès.');
            fetchItems();
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors de la suppression.');
        }
    };

    // Client-side Image compression & format validation via Dropzone
    const onDrop = (acceptedFiles) => {
        const file = acceptedFiles[0];
        if (!file) return;

        // Validation - size (max 2MB)
        if (file.size > 2 * 1024 * 1024) {
            toast.error("L'image est trop volumineuse. Limite de 2 Mo.");
            return;
        }

        setUploadedFile(file);
        setImagePreview(URL.createObjectURL(file));
        toast.success("Image importée avec succès !");
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/jpeg': [],
            'image/png': [],
            'image/webp': []
        },
        multiple: false
    });

    const openCreateModal = () => {
        setEditingItem(null);
        setName('');
        setDescription('');
        setPrice('');
        setCategory(categories[0]?.id || '');
        setIsAvailable(true);
        setFeatured(false);
        setStockCount(10);
        setUploadedFile(null);
        setImagePreview('');
        setIsModalOpen(true);
    };

    const openEditModal = (item) => {
        setEditingItem(item);
        setName(item.name);
        setDescription(item.description);
        setPrice(item.price);
        setCategory(item.category);
        setIsAvailable(item.is_available);
        setFeatured(item.featured);
        setStockCount(item.stock_count);
        setUploadedFile(null);
        setImagePreview(item.image || '');
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('name', name);
        formData.append('description', description);
        formData.append('price', price);
        formData.append('category', category);
        formData.append('is_available', isAvailable);
        formData.append('featured', featured);
        formData.append('stock_count', stockCount);

        if (uploadedFile) {
            formData.append('image', uploadedFile);
        }

        try {
            if (editingItem) {
                await adminApi.put(`menu/items/${editingItem.id}/`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success('Menu mis à jour !');
            } else {
                await adminApi.post('menu/items/', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success('Nouveau plat ajouté au menu !');
            }
            setIsModalOpen(false);
            fetchItems();
        } catch (error) {
            console.error(error);
            const detail = error.response?.data?.image?.[0] || 'Veuillez vérifier les informations renseignées.';
            toast.error(detail);
        }
    };

    const formatPrice = (p) => {
        return Number(p).toLocaleString('fr-DZ', { style: 'currency', currency: 'DZD', maximumFractionDigits: 0 });
    };

    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* Menu Hero Section */}
                <div className="glass-dark p-6 rounded-sm border border-kayuba-gold/10 space-y-4">
                    <h3 className="font-heading text-base uppercase tracking-widest text-kayuba-gold">Image Principale du Menu</h3>
                    <div className="flex flex-col sm:flex-row gap-6 items-start">
                        <div className="flex-1 w-full space-y-2">
                            <label className="uppercase tracking-wider text-white/50 text-[10px]">Aperçu / Nouvelle Image</label>
                            {(menuHero?.image || menuHeroFile) && (
                                <img 
                                    src={menuHeroFile ? URL.createObjectURL(menuHeroFile) : menuHero?.image} 
                                    alt="Menu Hero Preview" 
                                    className="h-32 w-full max-w-sm object-cover rounded-sm border border-white/5" 
                                />
                            )}
                            <input 
                                type="file" 
                                accept="image/*" 
                                onChange={(e) => setMenuHeroFile(e.target.files[0])} 
                                className="w-full text-xs text-white/50 file:mr-4 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-[10px] file:font-bold file:bg-kayuba-gold file:text-kayuba-black mt-2" 
                            />
                        </div>
                        <div className="self-end pb-1">
                            <button 
                                onClick={handleSaveMenuHero} 
                                disabled={savingHero || (!menuHeroFile && !menuHero?.id)} 
                                className="bg-kayuba-gold text-kayuba-black px-5 py-2 rounded-sm text-xs font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-yellow-500 disabled:opacity-50 transition-colors"
                            >
                                {savingHero ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Enregistrer
                            </button>
                        </div>
                    </div>
                </div>

                {/* Header Action Row */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <h2 className="font-heading text-lg md:text-xl uppercase tracking-widest text-kayuba-gold">
                        Gestion de la Carte
                    </h2>
                    <div className="flex items-center gap-4 self-start sm:self-auto w-full sm:w-auto">
                        {/* Search */}
                        <div className="relative flex-grow sm:flex-grow-0 sm:w-64">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/45">
                                <Search size={14} />
                            </span>
                            <input
                                type="text"
                                placeholder="Rechercher..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-black/40 border border-white/10 text-kayuba-cream rounded-none py-2.5 pl-9 pr-4 text-xs focus:outline-none focus:border-kayuba-gold/60 transition-all placeholder-white/20"
                            />
                        </div>
                        {/* Add Dish Button */}
                        <button 
                            onClick={openCreateModal}
                            className="py-2.5 px-5 bg-kayuba-gold text-kayuba-black uppercase tracking-widest text-[0.65rem] font-bold border border-kayuba-gold hover:bg-transparent hover:text-kayuba-gold transition-all duration-400 flex items-center gap-2 shrink-0 animate-glow"
                        >
                            <Plus size={14} /> Ajouter un plat
                        </button>
                    </div>
                </div>

                {/* Categories Horizontal Selector */}
                <div className="flex flex-wrap items-center gap-2 pb-2">
                    {/* Tous Pill */}
                    <button
                        onClick={() => { setSelectedCategory(''); setCurrentPage(1); }}
                        className={`px-4 py-2 text-[0.65rem] uppercase tracking-widest border transition-all duration-300 ${
                            selectedCategory === '' 
                                ? 'bg-kayuba-gold text-kayuba-black border-kayuba-gold font-bold shadow-md shadow-kayuba-gold/15' 
                                : 'border-white/10 text-white/60 hover:border-white/25 hover:text-white bg-white/[0.02]'
                        }`}
                    >
                        Tous
                    </button>

                    {/* Category Pills */}
                    {categories.map((cat) => {
                        const isSelected = selectedCategory == cat.id;
                        const isEditing = editingCategoryId === cat.id;

                        return (
                            <div key={cat.id} className="relative group flex items-center">
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={editingCategoryName}
                                        onChange={(e) => setEditingCategoryName(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                handleRenameCategory(cat.id, editingCategoryName);
                                                setEditingCategoryId(null);
                                            } else if (e.key === 'Escape') {
                                                setEditingCategoryId(null);
                                            }
                                        }}
                                        onBlur={() => {
                                            if (editingCategoryName.trim()) {
                                                handleRenameCategory(cat.id, editingCategoryName);
                                            }
                                            setEditingCategoryId(null);
                                        }}
                                        autoFocus
                                        className="px-3 py-2 text-[0.65rem] uppercase tracking-widest bg-black/60 border border-kayuba-gold text-white focus:outline-none min-w-[100px]"
                                    />
                                ) : (
                                    <div className="relative">
                                        <button
                                            onClick={() => { setSelectedCategory(cat.id); setCurrentPage(1); }}
                                            onDoubleClick={() => {
                                                setEditingCategoryId(cat.id);
                                                setEditingCategoryName(cat.name);
                                            }}
                                            className={`pr-10 pl-4 py-2 text-[0.65rem] uppercase tracking-widest border transition-all duration-300 flex items-center gap-2 ${
                                                isSelected 
                                                    ? 'bg-kayuba-gold text-kayuba-black border-kayuba-gold font-bold shadow-md shadow-kayuba-gold/15' 
                                                    : 'border-white/10 text-white/60 hover:border-white/25 hover:text-white bg-white/[0.02]'
                                            }`}
                                        >
                                            <span>{cat.name}</span>
                                        </button>
                                        
                                        {/* Hover Actions */}
                                        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setEditingCategoryId(cat.id);
                                                    setEditingCategoryName(cat.name);
                                                }}
                                                className={`p-0.5 rounded hover:bg-white/10 ${isSelected ? 'text-kayuba-black hover:bg-black/10' : 'text-white/50 hover:text-white'}`}
                                                title="Renommer"
                                            >
                                                <Edit2 size={10} />
                                            </button>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteCategory(cat);
                                                }}
                                                className={`p-0.5 rounded hover:bg-white/10 ${isSelected ? 'text-kayuba-black hover:bg-black/10' : 'text-white/50 hover:text-red-400'}`}
                                                title="Supprimer"
                                            >
                                                <X size={10} />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}

                    {/* Add Category button / inline input */}
                    {isAddingCategory ? (
                        <input
                            type="text"
                            placeholder="Nom..."
                            value={newCategoryName}
                            onChange={(e) => setNewCategoryName(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    handleCreateCategory(newCategoryName);
                                    setIsAddingCategory(false);
                                    setNewCategoryName('');
                                } else if (e.key === 'Escape') {
                                    setIsAddingCategory(false);
                                    setNewCategoryName('');
                                }
                            }}
                            onBlur={() => {
                                if (newCategoryName.trim()) {
                                    handleCreateCategory(newCategoryName);
                                }
                                setIsAddingCategory(false);
                                setNewCategoryName('');
                            }}
                            autoFocus
                            className="px-3 py-2 text-[0.65rem] uppercase tracking-widest bg-black/60 border border-kayuba-gold text-white focus:outline-none min-w-[100px]"
                        />
                    ) : (
                        <button
                            onClick={() => setIsAddingCategory(true)}
                            className="px-3 py-2 text-[0.65rem] uppercase tracking-widest border border-dashed border-white/20 hover:border-kayuba-gold text-white/40 hover:text-kayuba-gold transition-all duration-300 flex items-center gap-1 bg-white/[0.01]"
                        >
                            <Plus size={10} /> Ajouter
                        </button>
                    )}
                </div>

                {/* Table / Listing */}
                <div className="glass-dark border border-kayuba-gold/10 overflow-hidden">
                    {loading ? (
                        <div className="p-8 space-y-4">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="h-16 bg-white/[0.01] animate-pulse" />
                            ))}
                        </div>
                    ) : items.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-white/5 text-[0.6rem] uppercase tracking-widest text-kayuba-cream/55 bg-black/20">
                                        <th className="py-3 px-6">Image</th>
                                        <th className="py-3 px-6">Nom</th>
                                        <th className="py-3 px-6">Catégorie</th>
                                        <th className="py-3 px-6">Prix</th>
                                        <th className="py-3 px-6">Stock</th>
                                        <th className="py-3 px-6 text-center">Favori</th>
                                        <th className="py-3 px-6 text-center">Statut</th>
                                        <th className="py-3 px-6 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/[0.02]">
                                    {items.map((item) => (
                                        <tr key={item.id} className="text-xs hover:bg-white/[0.01] transition-colors">
                                            <td className="py-3 px-6">
                                                <div className="w-12 h-12 bg-white/[0.02] border border-white/10 flex items-center justify-center overflow-hidden">
                                                    {item.image ? (
                                                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <ImageIcon size={16} className="text-white/20" />
                                                    )}
                                                </div>
                                            </td>
                                            <td className="py-3 px-6 font-semibold">{item.name}</td>
                                            <td className="py-3 px-6 text-white/50">{item.category_name}</td>
                                            <td className="py-3 px-6 text-kayuba-gold">{formatPrice(item.price)}</td>
                                            <td className="py-3 px-6 text-white/40">{item.stock_count} restants</td>
                                            <td className="py-3 px-6 text-center">
                                                <button
                                                    onClick={() => handleToggleFeatured(item)}
                                                    className={`p-1.5 rounded ${item.featured ? 'text-kayuba-gold' : 'text-white/20 hover:text-white/40'}`}
                                                >
                                                    ★
                                                </button>
                                            </td>
                                            <td className="py-3 px-6 text-center">
                                                <button 
                                                    onClick={() => handleToggleAvailability(item)}
                                                    className="p-1"
                                                >
                                                    {item.is_available ? (
                                                        <span className="flex items-center gap-1.5 justify-center text-[0.55rem] uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5">
                                                            <Eye size={10} /> En Ligne
                                                        </span>
                                                    ) : (
                                                        <span className="flex items-center gap-1.5 justify-center text-[0.55rem] uppercase tracking-wider text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5">
                                                            <EyeOff size={10} /> Hors Ligne
                                                        </span>
                                                    )}
                                                </button>
                                            </td>
                                            <td className="py-3 px-6 text-right">
                                                <div className="flex justify-end gap-3">
                                                    <button 
                                                        onClick={() => openEditModal(item)}
                                                        className="text-white/60 hover:text-kayuba-gold transition-colors p-1"
                                                    >
                                                        <Edit2 size={14} />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDelete(item.id)}
                                                        className="text-white/40 hover:text-red-400 transition-colors p-1"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="p-16 text-center text-xs text-white/30 uppercase tracking-widest">
                            Aucun plat ne correspond à vos critères.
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

                {/* CRUD Modal */}
                <AnimatePresence>
                    {isModalOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setIsModalOpen(false)}
                                className="absolute inset-0 bg-black/80"
                            />
                            
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="w-full max-w-2xl bg-kayuba-black border border-kayuba-gold/20 p-6 md:p-8 max-h-[90vh] overflow-y-auto relative z-10 space-y-6"
                            >
                                <div className="flex justify-between items-center pb-4 border-b border-white/10">
                                    <h3 className="font-heading text-base uppercase tracking-widest text-kayuba-gold">
                                        {editingItem ? 'Modifier le plat' : 'Nouveau plat'}
                                    </h3>
                                    <button onClick={() => setIsModalOpen(false)} className="text-white/60 hover:text-white">
                                        <X size={20} />
                                    </button>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-6 text-xs">
                                    {/* Name & Price */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="uppercase tracking-wider text-white/50">Nom du plat</label>
                                            <input 
                                                type="text" 
                                                value={name} 
                                                onChange={e => setName(e.target.value)} 
                                                required
                                                className="w-full bg-black/40 border border-white/10 text-white p-3 focus:outline-none focus:border-kayuba-gold"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="uppercase tracking-wider text-white/50">Prix (DZD)</label>
                                            <input 
                                                type="number" 
                                                value={price} 
                                                onChange={e => setPrice(e.target.value)} 
                                                required
                                                className="w-full bg-black/40 border border-white/10 text-white p-3 focus:outline-none focus:border-kayuba-gold"
                                            />
                                        </div>
                                    </div>

                                    {/* Category & Stock */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="uppercase tracking-wider text-white/50">Catégorie</label>
                                            <select 
                                                value={category} 
                                                onChange={e => setCategory(e.target.value)} 
                                                required
                                                className="w-full bg-black/40 border border-white/10 text-white/70 p-3 focus:outline-none focus:border-kayuba-gold"
                                            >
                                                {categories.map(cat => (
                                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="uppercase tracking-wider text-white/50">Quantité en stock</label>
                                            <input 
                                                type="number" 
                                                value={stockCount} 
                                                onChange={e => setStockCount(e.target.value)} 
                                                required
                                                className="w-full bg-black/40 border border-white/10 text-white p-3 focus:outline-none focus:border-kayuba-gold"
                                            />
                                        </div>
                                    </div>

                                    {/* Description */}
                                    <div className="space-y-2">
                                        <label className="uppercase tracking-wider text-white/50">Description</label>
                                        <textarea 
                                            value={description} 
                                            onChange={e => setDescription(e.target.value)} 
                                            rows={3}
                                            required
                                            className="w-full bg-black/40 border border-white/10 text-white p-3 focus:outline-none focus:border-kayuba-gold"
                                        />
                                    </div>

                                    {/* Image Drag and Drop */}
                                    <div className="space-y-2">
                                        <label className="uppercase tracking-wider text-white/50">Photo du plat</label>
                                        <div 
                                            {...getRootProps()} 
                                            className={`border-2 border-dashed p-6 text-center cursor-pointer transition-colors duration-300 ${
                                                isDragActive ? 'border-kayuba-gold bg-kayuba-gold/5' : 'border-white/10 hover:border-white/20'
                                            }`}
                                        >
                                            <input {...getInputProps()} />
                                            {imagePreview ? (
                                                <div className="space-y-4">
                                                    <img src={imagePreview} alt="Preview" className="h-28 mx-auto object-cover border border-white/10" />
                                                    <p className="text-[0.65rem] text-white/40">Cliquez ou déposez un nouveau fichier pour remplacer</p>
                                                </div>
                                            ) : (
                                                <div className="space-y-2 flex flex-col items-center">
                                                    <UploadCloud size={28} className="text-kayuba-gold/60" />
                                                    <p className="text-white/60">Déposez l'image ici, ou cliquez pour naviguer</p>
                                                    <p className="text-[0.55rem] text-white/35 uppercase">Formats acceptés : JPG, PNG, WEBP (Max 2 Mo)</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Toggles */}
                                    <div className="flex gap-8">
                                        <label className="flex items-center gap-2 cursor-pointer uppercase tracking-wider text-white/65">
                                            <input 
                                                type="checkbox" 
                                                checked={isAvailable} 
                                                onChange={e => setIsAvailable(e.target.checked)} 
                                                className="accent-kayuba-gold"
                                            />
                                            Disponible immédiatement
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer uppercase tracking-wider text-white/65">
                                            <input 
                                                type="checkbox" 
                                                checked={featured} 
                                                onChange={e => setFeatured(e.target.checked)} 
                                                className="accent-kayuba-gold"
                                            />
                                            Mettre en avant (Featured)
                                        </label>
                                    </div>

                                    {/* Submit action */}
                                    <button 
                                        type="submit" 
                                        className="w-full py-4 bg-kayuba-gold text-kayuba-black uppercase tracking-widest text-[0.7rem] font-bold hover:bg-transparent hover:text-kayuba-gold border border-kayuba-gold transition-all duration-400"
                                    >
                                        {editingItem ? 'Enregistrer les modifications' : 'Ajouter à la carte'}
                                    </button>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* Delete Warning Modal for Category */}
                <AnimatePresence>
                    {categoryToDelete && (
                        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                            <motion.div 
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                className="absolute inset-0 bg-black/90 backdrop-blur-sm"
                                onClick={() => setCategoryToDelete(null)}
                            />
                            <motion.div 
                                initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
                                className="bg-[#0a0505] border border-red-900/50 p-6 w-full max-w-md relative z-10 text-center space-y-4"
                            >
                                <h3 className="text-lg font-light text-white tracking-widest uppercase">
                                    Supprimer cette catégorie ?
                                </h3>
                                <p className="text-xs text-red-200/70 leading-relaxed">
                                    La catégorie <strong>{categoryToDelete.name}</strong> contient actuellement <strong>{categoryToDelete.item_count || 0} plat(s)</strong>. 
                                    Si vous la supprimez, tous ses plats seront également supprimés.
                                </p>
                                
                                <div className="flex flex-col gap-2 pt-2 text-[0.65rem] uppercase tracking-widest">
                                    <button 
                                        onClick={() => handleDeactivateCategory(categoryToDelete)}
                                        className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-white border border-white/10 transition-colors"
                                    >
                                        Désactiver au lieu de supprimer
                                    </button>
                                    <button 
                                        onClick={() => handleDeleteCategory(categoryToDelete, true)}
                                        className="w-full py-2.5 bg-red-900/50 hover:bg-red-600 text-white border border-red-500/30 transition-colors"
                                    >
                                        Supprimer définitivement (Irréversible)
                                    </button>
                                    <button 
                                        onClick={() => setCategoryToDelete(null)}
                                        className="w-full py-2.5 text-white/50 hover:text-white transition-colors"
                                    >
                                        Annuler
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </AdminLayout>
    );
};

export default MenuManager;
