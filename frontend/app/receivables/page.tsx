'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { receivablesApi, Receivable } from '@/lib/api';
import { useState } from 'react';
import { DollarSign, Plus, Edit, Save, X, CheckCircle, Circle } from 'lucide-react';

export default function ReceivablesPage() {
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        amount: 0,
        description: '',
        is_settled: false,
        settled_date: null as string | null,
    });

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editData, setEditData] = useState<Omit<Receivable, 'id'>>({
        date: '',
        amount: 0,
        description: '',
        is_settled: false,
        settled_date: null,
    });

    // Fetch receivables
    const { data: receivables, isLoading } = useQuery({
        queryKey: ['receivables'],
        queryFn: async () => {
            const res = await receivablesApi.getAll();
            return res.data;
        },
    });

    // Create mutation
    const createMutation = useMutation({
        mutationFn: (data: typeof formData) => receivablesApi.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['receivables'] });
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
            receivablesApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['receivables'] });
            setEditingId(null);
        },
    });

    // Delete mutation
    const deleteMutation = useMutation({
        mutationFn: (id: string) => receivablesApi.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['receivables'] });
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        createMutation.mutate(formData);
    };

    const handleEdit = (receivable: Receivable) => {
        setEditingId(receivable.id);
        setEditData({
            date: receivable.date,
            amount: receivable.amount,
            description: receivable.description,
            is_settled: receivable.is_settled,
            settled_date: receivable.settled_date,
        });
    };

    const handleUpdate = (id: string) => {
        updateMutation.mutate({ id, data: editData });
    };

    const handleDelete = (id: string) => {
        if (confirm('確定要刪除這筆應收帳款嗎？')) {
            deleteMutation.mutate(id);
        }
    };

    const unsettledTotal = receivables
        ? receivables.filter(r => !r.is_settled).reduce((sum, r) => sum + r.amount, 0)
        : 0;

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                    <DollarSign className="text-green-400" />
                    應收帳款
                </h1>
                <p className="text-slate-400">追蹤代墊款項，管理應收金額</p>
            </div>

            {/* Summary */}
            <div className="bg-gradient-to-r from-green-900/30 to-emerald-900/30 backdrop-blur-lg rounded-xl p-6 border border-green-700/50">
                <h2 className="text-sm font-medium text-green-300 mb-2">未結清應收款總額</h2>
                <p className="text-4xl font-bold text-green-400">${unsettledTotal.toLocaleString()}</p>
            </div>

            {/* Create Form */}
            <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700/50">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                    <Plus size={20} />
                    新增應收款
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                日期
                            </label>
                            <input
                                type="date"
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500"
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
                                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500"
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
                                placeholder="例：朋友旅遊代墊"
                                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={createMutation.isPending}
                        className="w-full md:w-auto px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-medium hover:from-green-700 hover:to-emerald-700 transition-all disabled:opacity-50"
                    >
                        {createMutation.isPending ? '建立中...' : '建立應收款'}
                    </button>
                </form>
            </div>

            {/* Receivables List */}
            <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700/50">
                <h2 className="text-xl font-semibold text-white mb-4">應收款清單</h2>
                {isLoading ? (
                    <p className="text-slate-400">載入中...</p>
                ) : !receivables || receivables.length === 0 ? (
                    <p className="text-slate-400">尚無應收款記錄</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-slate-300">
                            <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
                                <tr>
                                    <th className="px-4 py-3">狀態</th>
                                    <th className="px-4 py-3">日期</th>
                                    <th className="px-4 py-3">金額</th>
                                    <th className="px-4 py-3">說明</th>
                                    <th className="px-4 py-3">結清日期</th>
                                    <th className="px-4 py-3">操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                {receivables.map((receivable: Receivable) => (
                                    <tr
                                        key={receivable.id}
                                        className={`border-b border-slate-700 ${editingId === receivable.id ? 'bg-green-900/20' : 'hover:bg-slate-700/30'
                                            } ${receivable.is_settled ? 'opacity-60' : ''}`}
                                    >
                                        {editingId === receivable.id ? (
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
                                                            onClick={() => handleUpdate(receivable.id)}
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
                                                    {receivable.is_settled ? (
                                                        <CheckCircle size={18} className="text-green-400" />
                                                    ) : (
                                                        <Circle size={18} className="text-yellow-400" />
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">{receivable.date}</td>
                                                <td className="px-4 py-3 font-semibold text-green-400">
                                                    ${receivable.amount.toLocaleString()}
                                                </td>
                                                <td className="px-4 py-3">{receivable.description || '-'}</td>
                                                <td className="px-4 py-3">{receivable.settled_date || '-'}</td>
                                                <td className="px-4 py-3">
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleEdit(receivable)}
                                                            className="text-blue-400 hover:text-blue-300"
                                                            title="編輯"
                                                        >
                                                            <Edit size={18} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(receivable.id)}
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
