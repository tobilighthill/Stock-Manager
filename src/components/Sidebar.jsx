import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Receipt, Settings, LogOut } from 'lucide-react';

const Sidebar = () => {
    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        { icon: ShoppingCart, label: 'Point of Sale', path: '/pos' },
        { icon: Package, label: 'Inventory', path: '/inventory' },
        { icon: Receipt, label: 'Transactions', path: '/transactions' },
        // { icon: Settings, label: 'Settings', path: '/settings' },
    ];

    return (
        <aside className="sidebar">
            <div className="flex items-center gap-3 mb-10" style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
                <div style={{ width: 40, height: 40, background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Package color="white" size={24} />
                </div>
                <div>
                    <h2 style={{ fontSize: '1.25rem', marginBottom: 0, lineHeight: 1 }}>StockMaster</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Management System</p>
                </div>
            </div>

            <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `nav-link ${isActive ? 'active' : ''}`
                        }
                        style={({ isActive }) => ({
                            display: 'flex',
                            alignItems: 'center',
                            gap: '1rem',
                            padding: '0.8rem 1rem',
                            borderRadius: '0.8rem',
                            color: isActive ? 'white' : 'var(--text-secondary)',
                            background: isActive ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                            textDecoration: 'none',
                            transition: 'all 0.2s',
                            border: isActive ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid transparent'
                        })}
                    >
                        <item.icon size={20} color={window.location.pathname === item.path ? '#818cf8' : 'currentColor'} />
                        {/* Note: In NavLink render prop, we can't easily access isActive for the icon prop without logic, but CSS color handles text. For icon color, I'll rely on text color mainly or explicit style. */}
                        <span style={{ fontWeight: 500 }}>{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                <button style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '0.8rem 1rem',
                    width: '100%',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    borderRadius: '0.8rem'
                }}>
                    <LogOut size={20} />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
