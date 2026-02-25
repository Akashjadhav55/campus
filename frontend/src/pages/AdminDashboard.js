import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
    const { user, logout } = useAuth();
    const [stats, setStats] = useState(null);
    const [recruiters, setRecruiters] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [statsRes, recruitersRes] = await Promise.all([
                adminAPI.getStats(),
                adminAPI.getPendingRecruiters()
            ]);
            setStats(statsRes || {});
            setRecruiters(Array.isArray(recruitersRes) ? recruitersRes : (recruitersRes?.content || []));
        } catch (err) {
            toast.error('Failed to load data');
            setRecruiters([]);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (recruiterId) => {
        try {
            await adminAPI.approveRecruiter(recruiterId);
            toast.success('Recruiter approved!');
            loadData();
        } catch (err) {
            toast.error('Failed to approve');
        }
    };

    const handleDeleteUser = async (userId) => {
        if (!window.confirm('Delete this user?')) return;
        try {
            await adminAPI.deleteUser(userId);
            toast.success('User deleted!');
            loadData();
        } catch (err) {
            toast.error('Failed to delete');
        }
    };

    if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="text-xl">Loading...</div></div>;

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
            <header className="bg-white border-b sticky top-0 z-50 shadow-sm">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white font-bold text-lg">👑</div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
                            <p className="text-sm text-gray-500">Welcome, {user?.name}</p>
                        </div>
                    </div>
                    <button onClick={logout} className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition">
                        Logout
                    </button>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {[
                        { label: 'Students', value: stats?.totalStudents || 0, icon: '👨‍🎓', color: 'from-blue-500 to-cyan-500' },
                        { label: 'Recruiters', value: stats?.totalRecruiters || 0, icon: '💼', color: 'from-purple-500 to-pink-500' },
                        { label: 'Jobs', value: stats?.totalJobs || 0, icon: '📋', color: 'from-green-500 to-emerald-500' },
                        { label: 'Applications', value: stats?.totalApplications || 0, icon: '📊', color: 'from-orange-500 to-red-500' }
                    ].map((stat, i) => (
                        <div key={i} className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                                    <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                                </div>
                                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-2xl`}>
                                    {stat.icon}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h2 className="text-2xl font-bold mb-6 flex items-center">
                        <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white mr-3">✓</span>
                        Recruiter Approvals
                    </h2>
                    {recruiters.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">No pending recruiters</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b">
                                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Company</th>
                                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recruiters.map(r => (
                                        <tr key={r.id} className="border-b hover:bg-gray-50">
                                            <td className="py-3 px-4">{r.user?.name}</td>
                                            <td className="py-3 px-4 text-gray-600">{r.user?.email}</td>
                                            <td className="py-3 px-4 font-medium">{r.companyName}</td>
                                            <td className="py-3 px-4">
                                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${r.approved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                    {r.approved ? '✓ Approved' : '⏳ Pending'}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="flex gap-2">
                                                    {!r.approved && (
                                                        <button onClick={() => handleApprove(r.id)} className="px-3 py-1 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm">
                                                            Approve
                                                        </button>
                                                    )}
                                                    <button onClick={() => handleDeleteUser(r.user?.id)} className="px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 text-sm">
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
