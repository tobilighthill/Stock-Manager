import React, { createContext, useContext, useState, useEffect } from 'react';

const StoreContext = createContext();

export const useStore = () => useContext(StoreContext);

const INITIAL_PRODUCTS = [
    { id: 1, name: 'Premium Leather Wallet', category: 'Accessories', price: 45.00, stock: 120, minStock: 20 },
    { id: 2, name: 'Wireless Noise-Canceling Headphones', category: 'Electronics', price: 299.99, stock: 45, minStock: 10 },
    { id: 3, name: 'Mechanical Keyboard (RGB)', category: 'Electronics', price: 150.00, stock: 8, minStock: 15 },
    { id: 4, name: 'Ergonomic Office Chair', category: 'Furniture', price: 450.00, stock: 12, minStock: 5 },
    { id: 5, name: 'Stainless Steel Water Bottle', category: 'Accessories', price: 25.00, stock: 200, minStock: 30 },
    { id: 6, name: 'Smart Watch Series 5', category: 'Electronics', price: 399.00, stock: 25, minStock: 10 },
    { id: 7, name: 'Designer Sunglasses', category: 'Accessories', price: 180.00, stock: 60, minStock: 15 },
    { id: 8, name: 'Ceramic Coffee Mug Set', category: 'Home', price: 40.00, stock: 85, minStock: 20 },
    { id: 9, name: 'Bluetooth Speaker', category: 'Electronics', price: 89.99, stock: 0, minStock: 10 },
    { id: 10, name: 'Yoga Mat', category: 'Fitness', price: 35.00, stock: 50, minStock: 10 }
];

export const StoreProvider = ({ children }) => {
    const [products, setProducts] = useState(() => {
        const saved = localStorage.getItem('products');
        return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
    });

    const [transactions, setTransactions] = useState(() => {
        const saved = localStorage.getItem('transactions');
        return saved ? JSON.parse(saved) : [];
    });

    const [cart, setCart] = useState([]);

    useEffect(() => {
        localStorage.setItem('products', JSON.stringify(products));
    }, [products]);

    useEffect(() => {
        localStorage.setItem('transactions', JSON.stringify(transactions));
    }, [transactions]);

    const addProduct = (product) => {
        setProducts([...products, { ...product, id: Date.now() }]);
    };

    const updateProduct = (id, updatedProduct) => {
        setProducts(products.map(p => p.id === id ? { ...p, ...updatedProduct } : p));
    };

    const deleteProduct = (id) => {
        setProducts(products.filter(p => p.id !== id));
    };

    const addToCart = (product) => {
        if (product.stock <= 0) return false;

        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                if (existing.quantity >= product.stock) return prev; // Cannot exceed stock
                return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
            }
            return [...prev, { ...product, quantity: 1 }];
        });
        return true;
    };

    const removeFromCart = (productId) => {
        setCart(prev => prev.filter(item => item.id !== productId));
    };

    const updateCartQuantity = (productId, delta) => {
        setCart(prev => {
            return prev.map(item => {
                if (item.id === productId) {
                    const newQty = item.quantity + delta;
                    if (newQty <= 0) return item; // Should allow remove? or just min 1
                    // Check stock limit logic slightly simplified here for brevity, usually check vs product.stock
                    const product = products.find(p => p.id === productId);
                    if (newQty > product.stock) return item;
                    return { ...item, quantity: newQty };
                }
                return item;
            });
        });
    };

    const clearCart = () => setCart([]);

    const processSale = (finalAmount = null) => {
        if (cart.length === 0) return false;

        // 1. Deduct stock
        const newProducts = products.map(p => {
            const cartItem = cart.find(c => c.id === p.id);
            if (cartItem) {
                return { ...p, stock: p.stock - cartItem.quantity };
            }
            return p;
        });

        // 2. Create transaction record
        // If finalAmount is passed (e.g. includes tax), use it. Otherwise sum items.
        const calculatedTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const total = finalAmount !== null ? finalAmount : calculatedTotal;

        const transaction = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            items: [...cart],
            total,
            paymentMethod: 'Cash' // Simplified
        };

        setProducts(newProducts);
        setTransactions([transaction, ...transactions]);
        setCart([]);
        return transaction;
    };

    const getLowStockAlerts = () => {
        return products.filter(p => p.stock <= p.minStock);
    };

    const getDashboardStats = () => {
        const totalSales = transactions.reduce((sum, t) => sum + t.total, 0);
        const totalProducts = products.length;
        const lowStockCount = getLowStockAlerts().length;
        return { totalSales, totalProducts, lowStockCount };
    };

    return (
        <StoreContext.Provider value={{
            products,
            transactions,
            cart,
            addProduct,
            updateProduct,
            deleteProduct,
            addToCart,
            removeFromCart,
            updateCartQuantity,
            clearCart,
            processSale,
            getLowStockAlerts,
            getDashboardStats
        }}>
            {children}
        </StoreContext.Provider>
    );
};
