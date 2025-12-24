import React, { useState } from 'react';
import { useStore } from '../contexts/StoreContext';
import { Search, Calendar, ChevronDown, Download } from 'lucide-react';

const Transactions = () => {
    const { transactions } = useStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const filteredTransactions = transactions.filter(t => {
        const matchesSearch = t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            new Date(t.date).toLocaleDateString().includes(searchTerm);

        let matchesDate = true;
        const tDate = new Date(t.date);
        if (startDate) {
            matchesDate = matchesDate && tDate >= new Date(startDate);
        }
        if (endDate) {
            // Set end date to end of day
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            matchesDate = matchesDate && tDate <= end;
        }

        return matchesSearch && matchesDate;
    });

    const handleExportCSV = () => {
        const headers = ['Transaction ID', 'Date', 'Time', 'Items', 'Total'];
        const rows = filteredTransactions.map(t => [
            t.id,
            new Date(t.date).toLocaleDateString(),
            new Date(t.date).toLocaleTimeString(),
            t.items.map(i => `${i.quantity}x ${i.name}`).join('; '),
            t.total.toFixed(2)
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'transactions.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="animate-fade-in">
            <div className="flex-between" style={{ marginBottom: '2rem' }}>
                <div>
                    <h1>Transaction History</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>View and manage past sales records.</p>
                </div>
                <button
                    className="glass-button"
                    style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}
                    onClick={handleExportCSV}
                >
                    <Download size={18} /> Export CSV
                </button>
            </div>

            <div className="glass-panel" style={{ padding: '0', overflow: 'hidden' }}>
                {/* Toolbar */}
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <div style={{ position: 'relative', width: '300px' }}>
                        <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                        <input
                            type="text"
                            placeholder="Search by ID or Date..."
                            className="glass-input"
                            style={{ paddingLeft: '2.5rem' }}
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div style={{ marginLeft: 'auto', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>From:</span>
                            <input
                                type="date"
                                className="glass-input"
                                style={{ padding: '0.5rem' }}
                                value={startDate}
                                onChange={e => setStartDate(e.target.value)}
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>To:</span>
                            <input
                                type="date"
                                className="glass-input"
                                style={{ padding: '0.5rem' }}
                                value={endDate}
                                onChange={e => setEndDate(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                {/* Table */}
                <table style={{ width: '100%' }}>
                    <thead>
                        <tr>
                            <th style={{ paddingLeft: '1.5rem' }}>Transaction ID</th>
                            <th>Date & Time</th>
                            <th>Items Sold</th>
                            <th>Payment Method</th>
                            <th style={{ textAlign: 'right', paddingRight: '1.5rem' }}>Total Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredTransactions.map(t => (
                            <tr key={t.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }}>
                                <td style={{ padding: '1rem 1.5rem', fontFamily: 'monospace' }}>#{t.id.slice(-6)}</td>
                                <td style={{ color: 'var(--text-secondary)' }}>
                                    {new Date(t.date).toLocaleDateString()} <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>{new Date(t.date).toLocaleTimeString()}</span>
                                </td>
                                <td>
                                    <div style={{ maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {t.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                                    </div>
                                </td>
                                <td><span className="badge" style={{ background: 'rgba(255, 255, 255, 0.1)' }}>{t.paymentMethod || 'Cash'}</span></td>
                                <td style={{ textAlign: 'right', paddingRight: '1.5rem', fontWeight: 600 }}>${t.total.toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredTransactions.length === 0 && (
                    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        No transactions found
                    </div>
                )}
            </div>
        </div>
    );
};

export default Transactions;
