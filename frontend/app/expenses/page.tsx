'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { transactionsApi, Transaction } from '@/lib/api';
import { useState } from 'react';
import { Wallet, Plus, Edit, Save, X, Trash2 } from 'lucide-react';

export default function ExpensesPage() {
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        amount: 0,
        expense_type: '例外' as '專案' | '固定' | '例外',
        description: '',
        project_name: '',
        is_personal: true,
    });

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editData, setEditData] = useState<Omit<Transaction, 'id'>>({
        date: '',
        amount: 0,
        expense_type: '例外',
        description: '',
        project_name: '',
        is_personal: true,
    });

    // Fetch all expenses
    const { data: expenses, isLoading } = useQuery({
        queryKey: ['expenses'],
        queryFn: async () => {
            const res = await transactionsApi.getAll();
            return res.data;
        },
    });

    // Create mutation
    const createMutation = useMutation({
        mutationFn: (data: typeof formData) => transactionsApi.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['expenses'] });
            queryClient.invalidateQueries({ queryKey: ['intervals'] });
            setFormData({
                date: new Date().toISOString().split('T')[0],
                amount: 0,
                expense_type: '例外',
                description: '',
                project_name: '',
                is_personal: true,
            });
        },
    });

    // Update mutation
    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: typeof editData }) =>
            transactionsApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['expenses'] });
            queryClient.invalidateQueries({ queryKey: ['intervals'] });
            setEditingId(null);
        },
    });

    // Delete mutation
    const deleteMutation = useMutation({
        mutationFn: (id: string) => transactionsApi.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['expenses'] });
            queryClient.invalidateQueries({ queryKey: ['intervals'] });
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        createMutation.mutate(formData);
    };

    const handleEdit = (expense: Transaction) => {
        setEditingId(expense.id);
        setEditData({
            date: expense.date,
            amount: expense.amount,
            expense_type: expense.expense_type,
            description: expense.description,
            project_name: expense.project_name,
            is_personal: expense.is_personal,
        });
    };

    const handleUpdate = (id: string) => {
        updateMutation.mutate({ id, data: editData });
    };

    const handleDelete = (id: string) => {
        if (confirm('確定要刪除這筆支出嗎？')) {
            deleteMutation.mutate(id);
        }
    };

    const typeColors: Record<string, string> = {
        專案: 'bg-blue-900/50 text-blue-300',
        固定: 'bg-purple-900/50 text-purple-300',
        例外: 'bg-amber-900/50 text-amber-300',
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                    <Wallet className="text-purple-400" />
                    支出管理
                </h1>
                <p className="text-slate-400">記錄所有支出（專案 / 固定 / 例外）</p>
            </div>

            {/* Create Expense Form */}
            <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700/50">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                    <Plus size={20} />
                    快速新增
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
                                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                                min="0"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                類型
                            </label>
                            <select
                                value={formData.expense_type}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        expense_type: e.target.value as any,
                                    })
                                }
                                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                            >
                                <option value="例外">例外</option>
                                <option value="固定">固定</option>
                                <option value="專案">專案</option>
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                說明
                            </label>
                            <input
                                type="text"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="例：午餐、房租、旅遊基金"
                                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                專案名稱 (僅專案類型)
                            </label>
                            <input
                                type="text"
                                value={formData.project_name}
                                onChange={(e) => setFormData({ ...formData, project_name: e.target.value })}
                                placeholder="例：2026暑假出國"
                                disabled={formData.expense_type !== '專案'}
                                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
                            />
                        </div>
                    </div>
                    <div className="flex items-center gap-2 p-3 bg-slate-700/30 rounded-lg border border-slate-600/50">
                        <input
                            type="checkbox"
                            id="is_personal_new"
                            checked={formData.is_personal}
                            onChange={(e) => setFormData({ ...formData, is_personal: e.target.checked })}
                            className="w-4 h-4 text-purple-600 bg-slate-700 border-slate-600 rounded focus:ring-purple-500"
                        />
                        <label htmlFor="is_personal_new" className="text-sm text-slate-300 cursor-pointer">
                            個人支出 <span className="text-slate-500">(取消勾選表示代付等非個人開銷)</span>
                        </label>
                    </div>
                    <button
                        type="submit"
                        disabled={createMutation.isPending}
                        className="w-full md:w-auto px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50"
                    >
                        {createMutation.isPending ? '記錄中...' : '記錄支出'}
                    </button>
                </form>
            </div>

            {/* Expenses List */}
            <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700/50">
                <h2 className="text-xl font-semibold text-white mb-4">支出記錄</h2>
                {isLoading ? (
                    <p className="text-slate-400">載入中...</p>
                ) : !expenses || expenses.length === 0 ? (
                    <p className="text-slate-400">尚無支出記錄</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-slate-300">
                            <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
                                <tr>
                                    <th className="px-4 py-3">日期</th>
                                    <th className="px-4 py-3">金額</th>
                                    <th className="px-4 py-3">類型</th>
                                    <th className="px-4 py-3">說明</th>
                                    <th className="px-4 py-3">專案</th>
                                    <th className="px-4 py-3">個人開銷</th>
                                    <th className="px-4 py-3">操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                {expenses.map((expense: Transaction) => (
                                    <tr
                                        key={expense.id}
                                        className={`border-b border-slate-700 ${editingId === expense.id ? 'bg-purple-900/20' : 'hover:bg-slate-700/30'
                                            }`}
                                    >
                                        {editingId === expense.id ? (
                                            <>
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
                                                        className="w-24 px-2 py-1 bg-slate-700 border border-slate-600 rounded text-white text-sm"
                                                        min="0"
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <select
                                                        value={editData.expense_type}
                                                        onChange={(e) => setEditData({ ...editData, expense_type: e.target.value as any })}
                                                        className="w-full px-2 py-1 bg-slate-700 border border-slate-600 rounded text-white text-sm"
                                                    >
                                                        <option value="專案">專案</option>
                                                        <option value="固定">固定</option>
                                                        <option value="例外">例外</option>
                                                    </select>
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
                                                    <input
                                                        type="text"
                                                        value={editData.project_name}
                                                        onChange={(e) => setEditData({ ...editData, project_name: e.target.value })}
                                                        className="w-full px-2 py-1 bg-slate-700 border border-slate-600 rounded text-white text-sm"
                                                        disabled={editData.expense_type !== '專案'}
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="checkbox"
                                                        checked={editData.is_personal}
                                                        onChange={(e) => setEditData({ ...editData, is_personal: e.target.checked })}
                                                        className="w-4 h-4 text-purple-600 bg-slate-700 border-slate-600 rounded"
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleUpdate(expense.id)}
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
                                                <td className="px-4 py-3">{expense.date}</td>
                                                <td className="px-4 py-3 font-semibold">${expense.amount.toLocaleString()}</td>
                                                <td className="px-4 py-3">
                                                    <span className={`px-2 py-1 rounded text-xs ${typeColors[expense.expense_type]}`}>
                                                        {expense.expense_type}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3">{expense.description || '-'}</td>
                                                <td className="px-4 py-3 text-purple-400">{expense.project_name || '-'}</td>
                                                <td className="px-4 py-3">
                                                    {expense.is_personal ? (
                                                        <span className="text-green-400">✓ 是</span>
                                                    ) : (
                                                        <span className="text-amber-400">× 非個人</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleEdit(expense)}
                                                            className="text-blue-400 hover:text-blue-300"
                                                            title="編輯"
                                                        >
                                                            <Edit size={18} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(expense.id)}
                                                            className="text-red-400 hover:text-red-300"
                                                            title="刪除"
                                                        >
                                                            <Trash2 size={18} />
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
