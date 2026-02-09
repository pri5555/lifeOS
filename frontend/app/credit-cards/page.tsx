'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { creditCardsApi, CreditCard } from '@/lib/api';
import { useState } from 'react';
import { CreditCard as CreditCardIcon, Plus, Edit, Save, X, CheckCircle, Circle } from 'lucide-react';

export default function CreditCardsPage() {
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        amount: 0,
        description: '',
        is_settled: false,
        settled_date: null as string | null,
    });

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editData, setEditData] = useState<Omit<CreditCard, 'id'>>({
        date: '',
        amount: 0,
        description: '',
        is_settled: false,
        settled_date: null,
    });

    // Fetch credit cards
    const { data: cards, isLoading } = useQuery({
        queryKey: ['credit-cards'],
        queryFn: async () => {
            const res = await creditCardsApi.getAll();
            return res.data;
        },
    });

    // Create mutation
    const createMutation = useMutation({
        mutationFn: (data: typeof formData) => creditCardsApi.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['credit-cards'] });
            setFormData({
                date: new Date().toISOString().split('T')[0],
                amount: 0,
                description: '',
                is_settled: false,
                settled_date: null,
            });
        },
    });

    // Update mutation
    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: typeof editData }) =>
            creditCardsApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['credit-cards'] });
            setEditingId(null);
        },
    });

    // Delete mutation
    const deleteMutation = useMutation({
        mutationFn: (id: string) => creditCardsApi.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['credit-cards'] });
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        createMutation.mutate(formData);
    };

    const handleEdit = (card: CreditCard) => {
        setEditingId(card.id);
        setEditData({
            date: card.date,
            amount: card.amount,
            description: card.description,
            is_settled: card.is_settled,
            settled_date: card.settled_date,
        });
    };

    const handleUpdate = (id: string) => {
        updateMutation.mutate({ id, data: editData });
    };

    const handleDelete = (id: string) => {
        if (confirm('確定要刪除這筆信用卡帳單嗎？')) {
            deleteMutation.mutate(id);
        }
    };

    const unsettledTotal = cards
        ? cards.filter(c => !c.is_settled).reduce((sum, c) => sum + c.amount, 0)
        : 0;

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                    <CreditCardIcon className="text-blue-400" />
                    信用卡帳單
                </h1>
                <p className="text-slate-400">追蹤信用卡支出，管理未結清帳款</p>
            </div>

            {/* Summary */}
            <div className="bg-gradient-to-r from-blue-900/30 to-indigo-900/30 backdrop-blur-lg rounded-xl p-6 border border-blue-700/50">
                <h2 className="text-sm font-medium text-blue-300 mb-2">未結清帳單總額</h2>
                <p className="text-4xl font-bold text-blue-400">${unsettledTotal.toLocaleString()}</p>
            </div>

            {/* Create Form */}
            <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700/50">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                    <Plus size={20} />
                    新增帳單
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                帳單日期
                            </label>
                            <input
                                type="date"
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                金額
                            </label>
                            <input
                                type="number"
                                value={formData.amount || ''}
                                onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                min="0"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                說明
                            </label>
                            <input
                                type="text"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="例：10月帳單"
                                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={createMutation.isPending}
                        className="w-full md:w-auto px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-50"
                    >
                        {createMutation.isPending ? '建立中...' : '建立帳單'}
                    </button>
                </form>
            </div>

            {/* Credit Cards List */}
            <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700/50">
                <h2 className="text-xl font-semibold text-white mb-4">帳單清單</h2>
                {isLoading ? (
                    <p className="text-slate-400">載入中...</p>
                ) : !cards || cards.length === 0 ? (
                    <p className="text-slate-400">尚無帳單記錄</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-slate-300">
                            <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
                                <tr>
                                    <th className="px-4 py-3">狀態</th>
                                    <th className="px-4 py-3">帳單日期</th>
                                    <th className="px-4 py-3">金額</th>
                                    <th className="px-4 py-3">說明</th>
                                    <th className="px-4 py-3">結清日期</th>
                                    <th className="px-4 py-3">操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                {cards.map((card: CreditCard) => (
                                    <tr
                                        key={card.id}
                                        className={`border-b border-slate-700 ${editingId === card.id ? 'bg-blue-900/20' : 'hover:bg-slate-700/30'
                                            } ${card.is_settled ? 'opacity-60' : ''}`}
                                    >
                                        {editingId === card.id ? (
                                            <>
                                                <td className="px-4 py-3">
                                                    <label className="flex items-center gap-2">
                                                        <input
                                                            type="checkbox"
                                                            checked={editData.is_settled}
                                                            onChange={(e) => setEditData({
                                                                ...editData,
                                                                is_settled: e.target.checked,
                                                                settled_date: e.target.checked ? new Date().toISOString().split('T')[0] : null
                                                            })}
                                                            className="form-checkbox"
                                                        />
                                                        <span className="text-xs">{editData.is_settled ? '已結清' : '未結清'}</span>
                                                    </label>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="date"
                                                        value={editData.date}
                                                        onChange={(e) => setEditData({ ...editData, date: e.target.value })}
                                                        className="w-full px-2 py-1 bg-slate-700 border border-slate-600 rounded text-white text-sm"
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="number"
                                                        value={editData.amount}
                                                        onChange={(e) => setEditData({ ...editData, amount: Number(e.target.value) })}
                                                        className="w-32 px-2 py-1 bg-slate-700 border border-slate-600 rounded text-white text-sm"
                                                        min="0"
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="text"
                                                        value={editData.description}
                                                        onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                                                        className="w-full px-2 py-1 bg-slate-700 border border-slate-600 rounded text-white text-sm"
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    {editData.settled_date || '-'}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleUpdate(card.id)}
                                                            className="text-green-400 hover:text-green-300"
                                                            title="儲存"
                                                        >
                                                            <Save size={18} />
                                                        </button>
                                                        <button
                                                            onClick={() => setEditingId(null)}
                                                            className="text-slate-400 hover:text-slate-300"
                                                            title="取消"
                                                        >
                                                            <X size={18} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </>
                                        ) : (
                                            <>
                                                <td className="px-4 py-3">
                                                    {card.is_settled ? (
                                                        <CheckCircle size={18} className="text-green-400" />
                                                    ) : (
                                                        <Circle size={18} className="text-yellow-400" />
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">{card.date}</td>
                                                <td className="px-4 py-3 font-semibold text-blue-400">
                                                    ${card.amount.toLocaleString()}
                                                </td>
                                                <td className="px-4 py-3">{card.description || '-'}</td>
                                                <td className="px-4 py-3">{card.settled_date || '-'}</td>
                                                <td className="px-4 py-3">
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleEdit(card)}
                                                            className="text-blue-400 hover:text-blue-300"
                                                            title="編輯"
                                                        >
                                                            <Edit size={18} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(card.id)}
                                                            disabled={deleteMutation.isPending}
                                                            className="text-red-400 hover:text-red-300 transition-colors disabled:opacity-50"
                                                            title="刪除"
                                                        >
                                                            <X size={18} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
