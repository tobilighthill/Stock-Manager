import React from 'react';
import { useStore } from '../contexts/StoreContext';
import { TrendingUp, Package, AlertTriangle, DollarSign } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const StatCard = ({ title, value, icon: Icon, color, subtext }) => (
    <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
        <div className="flex-between" style={{ marginBottom: '1rem' }}>
            <div style={{ padding: '0.75rem', borderRadius: '1rem', background: `rgba(${color}, 0.15)` }}>
                <Icon size={24} color={`rgb(${color})`} />
            </div>
            {subtext && <span className={`badge badge-${subtext.type}`}>{subtext.label}</span>}
        </div>
        <div>
            <h3 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.25rem' }}>{value}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{title}</p>
        </div>
    </div>
);

const Dashboard = () => {
    const { getDashboardStats, transactions } = useStore();
    const stats = getDashboardStats();

    // Generate Chart Data from Transactions (Last 7 Days)
    const chartData = React.useMemo(() => {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const today = new Date();
        const last7Days = [];

        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            last7Days.push({
                dateObj: date,
                name: days[date.getDay()],
                fullDate: date.toLocaleDateString(),
                sales: 0
            });
        }

        transactions.forEach(t => {
            const tDate = new Date(t.date);
            const dayEntry = last7Days.find(d => d.dateObj.toDateString() === tDate.toDateString());
            if (dayEntry) {
                dayEntry.sales += t.total;
            }
        });

        return last7Days;
    }, [transactions]);

    const handleDownloadReport = () => {
        const reportContent = `
Ngozi Enterprise - Dashboard Report
Generated on: ${new Date().toLocaleString()}

Overview:
--------------------------------
Total Sales: $${stats.totalSales.toLocaleString()}
Total Products: ${stats.totalProducts}
Low Stock Items: ${stats.lowStockCount}

Recent Sales (Last 7 Days):
--------------------------------
${chartData.map(d => `${d.fullDate} (${d.name}): $${d.sales.toFixed(2)}`).join('\n')}
        `.trim();

        const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `dashboard_report_${new Date().toISOString().split('T')[0]}.txt`;
        link.click();
    };

    return (
        <div className="animate-fade-in">
            <div className="flex-between" style={{ marginBottom: '2rem' }}>
                <div>
                    <h1>Dashboard Overview</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Welcome back, here's what's happening today.</p>
                </div>
                <button className="glass-button" onClick={handleDownloadReport}>Download Report</button>
            </div>

            <div className="grid-cards">
                <StatCard
                    title="Total Sales"
                    value={`$${stats.totalSales.toLocaleString()}`}
                    icon={DollarSign}
                    color="34, 197, 94" // Green
                    subtext={{ label: '+12% from last week', type: 'success' }}
                />
                <StatCard
                    title="Total Products"
                    value={stats.totalProducts}
                    icon={Package}
                    color="99, 102, 241" // Indigo
                />
                <StatCard
                    title="Low Stock Alerts"
                    value={stats.lowStockCount}
                    icon={AlertTriangle}
                    color="245, 158, 11" // Orange
                    subtext={stats.lowStockCount > 0 ? { label: 'Action Needed', type: 'warning' } : null}
                />
                <StatCard
                    title="Active Orders"
                    value="12"
                    icon={TrendingUp}
                    color="236, 72, 153" // Pink
                />
            </div>

            <div className="glass-panel" style={{ padding: '2rem', height: '400px', marginBottom: '2rem' }}>
                <div className="flex-between" style={{ marginBottom: '2rem' }}>
                    <h2>Sales Analytics (Last 7 Days)</h2>
                </div>
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" vertical={false} />
                        <XAxis dataKey="name" stroke="#94a3b8" axisLine={false} tickLine={false} dy={10} />
                        <YAxis stroke="#94a3b8" axisLine={false} tickLine={false} dx={-10} prefix="$" />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#fff', borderColor: '#e2e8f0', color: '#0f172a', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                            itemStyle={{ color: '#6366f1' }}
                            formatter={(value) => [`$${value.toFixed(2)}`, 'Sales']}
                        />
                        <Area type="monotone" dataKey="sales" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            <div className="glass-panel" style={{ padding: '0', overflow: 'hidden' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)' }}>
                    <h2>Recent Transactions</h2>
                </div>
                <table style={{ width: '100%' }}>
                    <thead>
                        <tr>
                            <th style={{ paddingLeft: '1.5rem' }}>Transaction ID</th>
                            <th>Date</th>
                            <th>Items</th>
                            <th style={{ textAlign: 'right', paddingRight: '1.5rem' }}>Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.slice(0, 5).map(t => (
                            <tr key={t.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                <td style={{ padding: '1rem 1.5rem' }}>#{t.id.slice(-6)}</td>
                                <td>{new Date(t.date).toLocaleDateString()}</td>
                                <td>{t.items.length} Items</td>
                                <td style={{ textAlign: 'right', paddingRight: '1.5rem', fontWeight: 600 }}>${t.total.toFixed(2)}</td>
                            </tr>
                        ))}
                        {transactions.length === 0 && (
                            <tr>
                                <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                    No recent transactions
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Dashboard;
