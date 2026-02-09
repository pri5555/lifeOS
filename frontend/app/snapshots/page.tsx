'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { snapshotsApi, Snapshot } from '@/lib/api';
import { useState } from 'react';
import { Camera, Plus, Trash2, Edit, Save, X } from 'lucide-react';

export default function SnapshotsPage() {
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        total_assets: 0,
        income_received: 0,
        note: '',
    });

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editData, setEditData] = useState<Omit<Snapshot, 'id' | 'calculated_expense'>>({
        date: '',
        total_assets: 0,
        income_received: 0,
        note: '',
    });

    // Fetch snapshots
    const { data: snapshots, isLoading } = useQuery({
        queryKey: ['snapshots'],
        queryFn: async () => {
            const res = await snapshotsApi.getAll();
            return res.data;
        },
    });

    // Create snapshot mutation
    const createMutation = useMutation({
        mutationFn: (data: typeof formData) => snapshotsApi.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['snapshots'] });
            queryClient.invalidateQueries({ queryKey: ['intervals'] });
            queryClient.invalidateQueries({ queryKey: ['latest-metrics'] });
            setFormData({
                date: new Date().toISOString().split('T')[0],
                total_assets: 0,
                income_received: 0,
                note: '',
            });
        },
    });

    // Update snapshot mutation
    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: typeof editData }) =>
            snapshotsApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['snapshots'] });
            queryClient.invalidateQueries({ queryKey: ['intervals'] });
            setEditingId(null);
        },
    });

    // Delete snapshot mutation
    const deleteMutation = useMutation({
        mutationFn: (id: string) => snapshotsApi.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['snapshots'] });
            queryClient.invalidateQueries({ queryKey: ['intervals'] });
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        createMutation.mutate(formData);
    };

    const handleEdit = (snapshot: Snapshot) => {
        setEditingId(snapshot.id);
        setEditData({
            date: snapshot.date,
            total_assets: snapshot.total_assets,
            income_received: snapshot.income_received,
            note: snapshot.note,
        });
    };

    const handleUpdate = (id: string) => {
        updateMutation.mutate({ id, data: editData });
    };

    const handleDelete = (id: string) => {
        if (confirm('確定要刪除這個快照嗎？這將影響自動計算的區間支出。')) {
            deleteMutation.mutate(id);
        }
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                    <Camera className="text-purple-400" />
                    資產快照
                </h1>
                <p className="text-slate-400">記錄您的帳戶總餘額，系統將自動計算區間支出</p>
            </div>

            {/* Create Snapshot Form */}
            <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700/50">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                    <Plus size={20} />
                    新增快照
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                快照日期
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
                                當下總資產
                            </label>
                            <input
                                type="number"
                                value={formData.total_assets || ''}
                                onChange={(e) => setFormData({ ...formData, total_assets: Number(e.target.value) })}
                                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                                min="0"
                                required
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                區間收入
                            </label>
                            <input
                                type="number"
                                value={formData.income_received || ''}
                                onChange={(e) => setFormData({ ...formData, income_received: Number(e.target.value) })}
                                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                                min="0"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                備註
                            </label>
                            <input
                                type="text"
                                value={formData.note}
                                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                                placeholder="例：發薪日快照"
                                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={createMutation.isPending}
                        className="w-full md:w-auto px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50"
                    >
                        {createMutation.isPending ? '建立中...' : '建立快照'}
                    </button>
                </form>
            </div>

            {/* Snapshots List */}
            <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700/50">
                <h2 className="text-xl font-semibold text-white mb-4">快照記錄</h2>
                {isLoading ? (
                    <p className="text-slate-400">載入中...</p>
                ) : !snapshots || snapshots.length === 0 ? (
                    <p className="text-slate-400">尚無快照記錄</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-slate-300">
                            <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
                                <tr>
                                    <th className="px-4 py-3">日期</th>
                                    <th className="px-4 py-3">總資產</th>
                                    <th className="px-4 py-3">區間收入</th>
                                    <th className="px-4 py-3">計算支出</th>
                                    <th className="px-4 py-3">備註</th>
                                    <th className="px-4 py-3">操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                {snapshots.map((snapshot: Snapshot) => (
                                    <tr
                                        key={snapshot.id}
                                        className={`border-b border-slate-700 ${editingId === snapshot.id ? 'bg-purple-900/20' : 'hover:bg-slate-700/30'
                                            }`}
                                    >
                                        {editingId === snapshot.id ? (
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
                                                        value={editData.total_assets}
                                                        onChange={(e) => setEditData({ ...editData, total_assets: Number(e.target.value) })}
                                                        className="w-32 px-2 py-1 bg-slate-700 border border-slate-600 rounded text-white text-sm"
                                                        min="0"
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="number"
                                                        value={editData.income_received}
                                                        onChange={(e) => setEditData({ ...editData, income_received: Number(e.target.value) })}
                                                        className="w-32 px-2 py-1 bg-slate-700 border border-slate-600 rounded text-white text-sm"
                                                        min="0"
                                                    />
                                                </td>
                                                <td className="px-4 py-3 text-slate-500">
                                                    ${snapshot.calculated_expense.toLocaleString()}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="text"
                                                        value={editData.note}
                                                        onChange={(e) => setEditData({ ...editData, note: e.target.value })}
                                                        className="w-full px-2 py-1 bg-slate-700 border border-slate-600 rounded text-white text-sm"
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleUpdate(snapshot.id)}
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
                                                <td className="px-4 py-3">{snapshot.date}</td>
                                                <td className="px-4 py-3 font-semibold text-green-400">
                                                    ${snapshot.total_assets.toLocaleString()}
                                                </td>
                                                <td className="px-4 py-3 text-blue-400">
                                                    ${snapshot.income_received.toLocaleString()}
                                                </td>
                                                <td className="px-4 py-3 text-red-400">
                                                    ${snapshot.calculated_expense.toLocaleString()}
                                                </td>
                                                <td className="px-4 py-3">{snapshot.note || '-'}</td>
                                                <td className="px-4 py-3">
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleEdit(snapshot)}
                                                            className="text-blue-400 hover:text-blue-300"
                                                            title="編輯"
                                                        >
                                                            <Edit size={18} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(snapshot.id)}
                                                            disabled={deleteMutation.isPending}
                                                            className="text-red-400 hover:text-red-300 transition-colors disabled:opacity-50"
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
