import React, { useState } from 'react';
import { useStore } from '../contexts/StoreContext';
import { Search, Plus, Edit2, Trash2, X, Check } from 'lucide-react';

const Inventory = () => {
    const { products, addProduct, updateProduct, deleteProduct } = useStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        category: '',
        price: '',
        stock: '',
        minStock: ''
    });

    const [categoryFilter, setCategoryFilter] = useState('All');

    const filteredProducts = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.category.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });

    const categories = ['All', ...new Set(products.map(p => p.category))];

    const handleExportInventory = () => {
        const headers = ['Product ID', 'Name', 'Category', 'Stock', 'Min Stock', 'Price'];
        const rows = filteredProducts.map(p => [
            p.id,
            p.name,
            p.category,
            p.stock,
            p.minStock,
            p.price.toFixed(2)
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'inventory.csv';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleOpenModal = (product = null) => {
        if (product) {
            setEditingId(product.id);
            setFormData({ ...product });
        } else {
            setEditingId(null);
            setFormData({ name: '', category: '', price: '', stock: '', minStock: '' });
        }
        setIsModalOpen(true);
    };

    const handleSave = (e) => {
        e.preventDefault();
        const productData = {
            ...formData,
            price: parseFloat(formData.price),
            stock: parseInt(formData.stock),
            minStock: parseInt(formData.minStock)
        };

        if (editingId) {
            updateProduct(editingId, productData);
        } else {
            addProduct(productData);
        }
        setIsModalOpen(false);
    };

    return (
        <div className="animate-fade-in">
            <div className="flex-between" style={{ marginBottom: '2rem' }}>
                <div>
                    <h1>Inventory Management</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Track stock levels and manage your catalog.</p>
                </div>
                <button className="glass-button" onClick={() => handleOpenModal()}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Plus size={18} /> Add Product
                    </span>
                </button>
            </div>

            <div className="glass-panel" style={{ padding: '0', overflow: 'hidden' }}>
                {/* Toolbar */}
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <div style={{ position: 'relative', width: '300px' }}>
                        <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                        <input
                            type="text"
                            placeholder="Search products..."
                            className="glass-input"
                            style={{ paddingLeft: '2.5rem' }}
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div style={{ marginLeft: 'auto', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <select
                            className="glass-input"
                            style={{ width: 'auto', padding: '0.5rem 2rem 0.5rem 1rem' }}
                            value={categoryFilter}
                            onChange={e => setCategoryFilter(e.target.value)}
                        >
                            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                        <button onClick={handleExportInventory} className="glass-button" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>Export</button>
                    </div>
                </div>

                {/* Table */}
                <table style={{ width: '100%' }}>
                    <thead>
                        <tr>
                            <th style={{ paddingLeft: '1.5rem' }}>Product Name</th>
                            <th>Category</th>
                            <th style={{ textAlign: 'center' }}>Stock Level</th>
                            <th style={{ textAlign: 'right' }}>Price</th>
                            <th style={{ textAlign: 'center', paddingRight: '1.5rem' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredProducts.map(product => (
                            <tr key={product.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }}>
                                <td style={{ paddingLeft: '1.5rem' }}>
                                    <div style={{ fontWeight: 600 }}>{product.name}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>ID: #{product.id}</div>
                                </td>
                                <td><span className="badge" style={{ background: 'rgba(255, 255, 255, 0.05)', color: 'var(--text-secondary)' }}>{product.category}</span></td>
                                <td style={{ textAlign: 'center' }}>
                                    <span className={`badge ${product.stock <= product.minStock ? (product.stock === 0 ? 'badge-danger' : 'badge-warning') : 'badge-success'}`}>
                                        {product.stock} in stock
                                    </span>
                                </td>
                                <td style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: '1rem' }}>${product.price.toFixed(2)}</td>
                                <td style={{ textAlign: 'center', paddingRight: '1.5rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                                        <button onClick={() => handleOpenModal(product)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.5rem', borderRadius: '0.5rem', color: 'var(--text-secondary)', transition: '0.2s' }}>
                                            <Edit2 size={16} />
                                        </button>
                                        <button onClick={() => deleteProduct(product.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.5rem', borderRadius: '0.5rem', color: 'var(--danger)', transition: '0.2s' }}>
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredProducts.length === 0 && (
                    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        No products found matching "{searchTerm}"
                    </div>
                )}
            </div>

            {/* Modal - Inline for simplicity */}
            {isModalOpen && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div className="glass-panel" style={{ width: '500px', padding: '2rem', background: '#1e293b', border: '1px solid var(--border)' }}>
                        <div className="flex-between" style={{ marginBottom: '2rem' }}>
                            <h2>{editingId ? 'Edit Product' : 'New Product'}</h2>
                            <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><X /></button>
                        </div>
                        <form onSubmit={handleSave}>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Product Name</label>
                                <input required className="glass-input" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Category</label>
                                    <input required className="glass-input" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Price ($)</label>
                                    <input required type="number" step="0.01" className="glass-input" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} />
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Initial Stock</label>
                                    <input required type="number" className="glass-input" value={formData.stock} onChange={e => setFormData({ ...formData, stock: e.target.value })} placeholder="e.g. 50" />
                                    <small style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>Current quantity available</small>
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Min Stock Alert</label>
                                    <input required type="number" className="glass-input" value={formData.minStock} onChange={e => setFormData({ ...formData, minStock: e.target.value })} placeholder="e.g. 10" />
                                    <small style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>Alert when stock is low</small>
                                </div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                                <button type="button" onClick={() => setIsModalOpen(false)} className="glass-button" style={{ background: 'transparent', border: '1px solid var(--border)' }}>Cancel</button>
                                <button type="submit" className="glass-button">Save Product</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Inventory;
