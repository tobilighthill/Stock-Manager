import React, { useState } from 'react';
import { useStore } from '../contexts/StoreContext';
import { Search, ShoppingCart, Plus, Minus, Trash2, CreditCard, Printer, CheckCircle } from 'lucide-react';

const POS = () => {
    const { products, cart, addToCart, removeFromCart, updateCartQuantity, clearCart, processSale } = useStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');
    const [receiptData, setReceiptData] = useState(null); // If set, show receipt modal

    const categories = ['All', ...new Set(products.map(p => p.category))];

    const filteredProducts = products.filter(p =>
        (categoryFilter === 'All' || p.category === categoryFilter) &&
        (p.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    // Tax removed
    const finalTotal = cartTotal;

    const handleCheckout = () => {
        const transaction = processSale(finalTotal);
        if (transaction) {
            setReceiptData(transaction);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="animate-fade-in" style={{ height: 'calc(100vh - 4rem)', display: 'grid', gridTemplateColumns: '1fr 380px', gap: '2rem' }}>

            {/* Left: Product Grid */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', overflow: 'hidden' }}>
                <div className="flex-between">
                    <div>
                        <h1>Point of Sale</h1>
                        <p style={{ color: 'var(--text-secondary)' }}>Select products to add to cart</p>
                    </div>
                    <div style={{ position: 'relative', width: '300px' }}>
                        <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                        <input
                            className="glass-input"
                            style={{ paddingLeft: '2.5rem' }}
                            placeholder="Search products..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* Categories */}
                <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setCategoryFilter(cat)}
                            className="glass-button"
                            style={{
                                background: categoryFilter === cat ? 'var(--accent-primary)' : 'var(--bg-card)',
                                padding: '0.5rem 1rem',
                                fontSize: '0.875rem',
                                whiteSpace: 'nowrap',
                                color: categoryFilter === cat ? 'white' : 'var(--text-secondary)'
                            }}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', overflowY: 'auto', paddingRight: '0.5rem' }}>
                    {filteredProducts.map(p => (
                        <div
                            key={p.id}
                            className="glass-panel"
                            style={{
                                padding: '1rem',
                                cursor: p.stock > 0 ? 'pointer' : 'not-allowed',
                                opacity: p.stock > 0 ? 1 : 0.6,
                                transition: 'transform 0.2s',
                                display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '180px'
                            }}
                            onClick={() => p.stock > 0 && addToCart(p)}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--accent-primary)', marginBottom: '0.5rem', fontWeight: 600 }}>{p.category}</div>
                                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', lineHeight: 1.3 }}>{p.name}</h3>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Stock: {p.stock}</div>
                            </div>
                            <div className="flex-between">
                                <span style={{ fontWeight: 700, fontSize: '1.2rem' }}>${p.price.toFixed(2)}</span>
                                <span style={{
                                    width: 32, height: 32, borderRadius: '50%', background: 'rgba(255,255,255,0.1)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                                }}>
                                    <Plus size={16} />
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Right: Cart */}
            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)' }}>
                    <div className="flex-between">
                        <h2>Current Order</h2>
                        <button onClick={clearCart} style={{ color: 'var(--danger)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.9rem' }}>Clear All</button>
                    </div>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
                    {cart.length === 0 ? (
                        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                            <ShoppingCart size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                            <p>Cart is empty</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {cart.map(item => (
                                <div key={item.id} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.name}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>${item.price.toFixed(2)}</div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '0.5rem', padding: '0.25rem' }}>
                                        <button onClick={() => updateCartQuantity(item.id, -1)} style={{ padding: '0.25rem', border: 'none', background: 'none', color: 'white', cursor: 'pointer' }}><Minus size={14} /></button>
                                        <span style={{ fontSize: '0.9rem', width: '20px', textAlign: 'center' }}>{item.quantity}</span>
                                        <button onClick={() => updateCartQuantity(item.id, 1)} style={{ padding: '0.25rem', border: 'none', background: 'none', color: 'white', cursor: 'pointer' }}><Plus size={14} /></button>
                                    </div>
                                    <button onClick={() => removeFromCart(item.id)} style={{ padding: '0.25rem', border: 'none', background: 'none', color: 'var(--text-secondary)', cursor: 'pointer', marginLeft: '0.5rem' }}>
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div style={{ padding: '1.5rem', background: 'rgba(0,0,0,0.2)', backdropFilter: 'blur(10px)' }}>
                    <div className="flex-between" style={{ marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        <span>Subtotal</span>
                        <span>${cartTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex-between" style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: 700 }}>
                        <span>Total</span>
                        <span>${finalTotal.toFixed(2)}</span>
                    </div>
                    <button
                        className="glass-button"
                        style={{ width: '100%', fontSize: '1.1rem', justifyContent: 'center' }}
                        disabled={cart.length === 0}
                        onClick={handleCheckout}
                    >
                        Charge ${finalTotal.toFixed(2)}
                    </button>
                </div>
            </div>

            {/* Receipt Modal */}
            {receiptData && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 2000
                }}>
                    <div id="printable-receipt" className="glass-panel" style={{ width: '400px', background: 'white', color: 'black', borderRadius: '0' }}>
                        <div style={{ padding: '2rem', textAlign: 'center' }}>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <CheckCircle size={48} color="#22c55e" style={{ margin: '0 auto 1rem' }} className="no-print" />
                                <h2 style={{ color: 'black', fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>PAYMENT RECEIPT</h2>
                                <p style={{ fontSize: '1.1rem', fontWeight: 600 }}>Ngozi Enterprise</p>
                                <p style={{ color: '#666', fontSize: '0.9rem' }}>123 Market Street, Lagos</p>
                                <p style={{ color: '#666', fontSize: '0.9rem' }}>Tel: +234 800 123 4567</p>
                                <p style={{ color: '#666', marginTop: '1rem', fontSize: '0.8rem' }}>
                                    {new Date(receiptData.date).toLocaleString()}
                                </p>
                                <p style={{ color: '#666', fontSize: '0.8rem' }}>Tx #{receiptData.id.slice(-8).toUpperCase()}</p>
                            </div>

                            <div style={{ borderTop: '2px dashed #ddd', borderBottom: '2px dashed #ddd', padding: '1.5rem 0', marginBottom: '1.5rem', textAlign: 'left' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: 'min-content 1fr min-content', gap: '0.5rem', fontWeight: 600, borderBottom: '1px solid #eee', paddingBottom: '0.5rem', marginBottom: '0.5rem', fontSize: '0.8rem' }}>
                                    <span>Qty</span>
                                    <span>Item</span>
                                    <span>Price</span>
                                </div>
                                {receiptData.items.map(item => (
                                    <div key={item.id} style={{ display: 'grid', gridTemplateColumns: 'min-content 1fr min-content', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                                        <span style={{ minWidth: '30px' }}>{item.quantity}</span>
                                        <span>{item.name}</span>
                                        <span>${(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                ))}
                                <div style={{ marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '2px solid black', fontWeight: 700, display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem' }}>
                                    <span>TOTAL</span>
                                    <span>${receiptData.total.toFixed(2)}</span>
                                </div>
                            </div>

                            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                                <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>Thank you for your patronage!</p>
                                <p style={{ fontSize: '0.8rem', color: '#666' }}>No refunds after 7 days</p>
                            </div>

                            <div className="no-print" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <button onClick={handlePrint} style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                                    padding: '0.75rem', border: '1px solid #ddd', background: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: 600
                                }}>
                                    <Printer size={18} /> Print
                                </button>
                                <button onClick={() => setReceiptData(null)} style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                                    padding: '0.75rem', border: 'none', background: 'var(--accent-primary)', color: 'white', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: 600
                                }}>
                                    New Order
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default POS;
