import React, { useState, useEffect } from 'react';
import { studentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Button, Card, CardContent, Badge, LoadingSpinner, EmptyState } from '../components/common';
import ProfileSection from '../components/student/ProfileSection';
import toast from 'react-hot-toast';

const StudentDashboard = () => {
    const { user, logout } = useAuth();
    const [profile, setProfile] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [savedJobs, setSavedJobs] = useState(new Set());
    const [resumeFile, setResumeFile] = useState(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);

            // Load profile
            try {
                const profileRes = await studentAPI.getProfile();
                setProfile(profileRes || {});
            } catch (err) {
                console.warn('Profile not found or failed to load:', err);
                setProfile({});
            }

            // Load jobs
            try {
                const jobsRes = await studentAPI.getJobs();
                const jobList = Array.isArray(jobsRes) ? jobsRes : (jobsRes?.content || []);
                console.log('Loaded jobs:', jobList);
                setJobs(jobList);
            } catch (err) {
                console.error('Failed to load jobs:', err);
                setJobs([]);
                toast.error('Failed to load jobs');
            }

            // Load applications
            try {
                const appsRes = await studentAPI.getApplications();
                const appList = Array.isArray(appsRes) ? appsRes : (appsRes?.content || []);
                setApplications(appList);
            } catch (err) {
                console.error('Failed to load applications:', err);
                setApplications([]);
            }

        } finally {
            setLoading(false);
        }
    };

    const handleApply = async (jobId) => {
        if (!profile?.resume && !resumeFile) {
            toast.error('Please upload your resume first');
            setActiveTab('profile');
            return;
        }
        try {
            await studentAPI.applyToJob(jobId);
            toast.success('Application submitted successfully!');
            loadData();
        } catch (err) {
            toast.error(err.message || 'Failed to apply');
        }
    };

    const handleSaveJob = (jobId) => {
        setSavedJobs(prev => {
            const newSet = new Set(prev);
            if (newSet.has(jobId)) {
                newSet.delete(jobId);
                toast.success('Job removed from saved');
            } else {
                newSet.add(jobId);
                toast.success('Job saved successfully');
            }
            return newSet;
        });
    };

    const handleResumeUpload = async (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                toast.error('File size must be less than 5MB');
                return;
            }
            setResumeFile(file);
            toast.success('Resume uploaded successfully');
        }
    };

    const handleUpdateProfile = async (data) => {
        try {
            await studentAPI.updateProfile(data);
            // Only reload profile, not jobs/applications
            const profileRes = await studentAPI.getProfile();
            setProfile(profileRes || {});
        } catch (err) {
            throw err; // Re-throw to let ProfileSection handle it
        }
    };

    const filteredJobs = jobs.filter(job => {
        const matchesSearch = job.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            job.companyName?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = filterType === 'all' || job.jobType === filterType;
        return matchesSearch && matchesFilter;
    });

    const recommendedJobs = jobs.filter(job => 
        job.branch === profile?.branch || 
        (profile?.cgpa && job.cgpaRequired && profile.cgpa >= job.cgpaRequired)
    ).slice(0, 5);

    const stats = {
        totalJobs: jobs.length,
        applied: applications.length,
        shortlisted: applications.filter(a => a.status === 'SHORTLISTED').length,
        pending: applications.filter(a => a.status === 'PENDING').length
    };

    if (loading) {
        return <LoadingSpinner fullScreen />;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
            {/* Modern Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-50 backdrop-blur-lg bg-white/90">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                                {user?.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-gray-900">Campus Placement</h1>
                                <p className="text-sm text-gray-500">Welcome back, {user?.name}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <Button variant="outline" size="sm" onClick={logout}>
                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                                Logout
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Navigation Tabs */}
                <div className="flex gap-2 mb-8 bg-white p-2 rounded-xl shadow-sm border border-gray-200">
                    {[
                        { id: 'overview', label: 'Overview', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
                        { id: 'jobs', label: 'Browse Jobs', icon: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
                        { id: 'applications', label: 'My Applications', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
                        { id: 'profile', label: 'Profile', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all ${activeTab === tab.id
                                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30'
                                : 'text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
                            </svg>
                            <span className="hidden sm:inline">{tab.label}</span>
                        </button>
                    ))}
                </div>

                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            {[
                                { label: 'Available Jobs', value: stats.totalJobs, icon: '💼', color: 'from-blue-500 to-blue-600', bg: 'bg-blue-50' },
                                { label: 'Applications', value: stats.applied, icon: '📝', color: 'from-indigo-500 to-indigo-600', bg: 'bg-indigo-50' },
                                { label: 'Shortlisted', value: stats.shortlisted, icon: '⭐', color: 'from-green-500 to-green-600', bg: 'bg-green-50' },
                                { label: 'Pending', value: stats.pending, icon: '⏳', color: 'from-amber-500 to-amber-600', bg: 'bg-amber-50' }
                            ].map((stat, idx) => (
                                <Card key={idx} className="hover:shadow-xl transition-all duration-300 border border-gray-100">
                                    <CardContent>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                                                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                                            </div>
                                            <div className={`w-14 h-14 rounded-2xl ${stat.bg} flex items-center justify-center text-2xl`}>
                                                {stat.icon}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        {/* Quick Actions */}
                        <Card className="border border-gray-100">
                            <CardContent>
                                <h2 className="text-xl font-bold mb-4 flex items-center">
                                    <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white mr-3">⚡</span>
                                    Quick Actions
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <button onClick={() => setActiveTab('jobs')} className="p-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition group">
                                        <div className="text-3xl mb-2 group-hover:scale-110 transition">🔍</div>
                                        <div className="font-semibold text-gray-900">Browse Jobs</div>
                                        <div className="text-sm text-gray-500">Find your dream job</div>
                                    </button>
                                    <button onClick={() => setActiveTab('profile')} className="p-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition group">
                                        <div className="text-3xl mb-2 group-hover:scale-110 transition">📄</div>
                                        <div className="font-semibold text-gray-900">Upload Resume</div>
                                        <div className="text-sm text-gray-500">{profile?.resume ? 'Update resume' : 'Required for applying'}</div>
                                    </button>
                                    <button onClick={() => setActiveTab('applications')} className="p-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-green-500 hover:bg-green-50 transition group">
                                        <div className="text-3xl mb-2 group-hover:scale-110 transition">📊</div>
                                        <div className="font-semibold text-gray-900">Track Status</div>
                                        <div className="text-sm text-gray-500">Monitor applications</div>
                                    </button>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Recommended Jobs */}
                        {recommendedJobs.length > 0 && (
                            <Card className="border border-gray-100">
                                <CardContent>
                                    <div className="flex items-center justify-between mb-4">
                                        <h2 className="text-xl font-bold flex items-center">
                                            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white mr-3">✨</span>
                                            Recommended for You
                                        </h2>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {recommendedJobs.map(job => (
                                            <div key={job.id} className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200">
                                                <h3 className="font-bold text-gray-900 mb-1">{job.title}</h3>
                                                <p className="text-sm text-gray-600 mb-2">{job.companyName}</p>
                                                <div className="flex items-center justify-between">
                                                    <span className="text-sm font-semibold text-purple-600">₹{job.salary}L</span>
                                                    <button onClick={() => handleApply(job.id)} className="text-sm px-3 py-1 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                                                        Apply
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Recent Applications */}
                        <Card className="border border-gray-100">
                            <CardContent>
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-xl font-bold flex items-center">
                                        <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white mr-3">📋</span>
                                        Recent Applications
                                    </h2>
                                    <Button variant="ghost" size="sm" onClick={() => setActiveTab('applications')}>View All →</Button>
                                </div>
                                {applications.length === 0 ? (
                                    <EmptyState title="No applications yet" description="Start applying to jobs!" />
                                ) : (
                                    <div className="space-y-3">
                                        {applications.slice(0, 5).map(app => (
                                            <div key={app.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold">
                                                        {app.jobTitle?.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-gray-900">{app.jobTitle}</div>
                                                        <div className="text-sm text-gray-500">{new Date(app.appliedAt).toLocaleDateString()}</div>
                                                    </div>
                                                </div>
                                                <Badge variant={
                                                    app.status === 'PENDING' ? 'warning' :
                                                        app.status === 'SHORTLISTED' ? 'success' : 'danger'
                                                }>
                                                    {app.status}
                                                </Badge>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* Jobs Tab */}
                {activeTab === 'jobs' && (
                    <div className="space-y-6">
                        {/* Search & Filter Bar */}
                        <Card className="border border-gray-100">
                            <CardContent>
                                <div className="flex flex-col md:flex-row gap-4">
                                    <div className="flex-1 relative">
                                        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                        </svg>
                                        <input
                                            type="text"
                                            placeholder="Search jobs by title or company..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>
                                    <select
                                        value={filterType}
                                        onChange={(e) => setFilterType(e.target.value)}
                                        className="px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="all">All Types</option>
                                        <option value="FULL_TIME">Full Time</option>
                                        <option value="PART_TIME">Part Time</option>
                                        <option value="INTERNSHIP">Internship</option>
                                        <option value="CONTRACT">Contract</option>
                                    </select>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Jobs Grid */}
                        {filteredJobs.length === 0 ? (
                            <Card>
                                <CardContent>
                                    <EmptyState title="No jobs found" description="Try adjusting your search or filters" />
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredJobs.map(job => (
                                    <Card key={job.id} className="hover:shadow-2xl transition-all duration-300 border border-gray-100 group">
                                        <CardContent>
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold text-lg">
                                                    {(job.companyName || job.title || 'J').charAt(0)}
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleSaveJob(job.id)}
                                                        className="p-2 hover:bg-gray-100 rounded-lg transition"
                                                        title={savedJobs.has(job.id) ? 'Unsave' : 'Save job'}
                                                    >
                                                        {savedJobs.has(job.id) ? '❤️' : '🤍'}
                                                    </button>
                                                    <Badge variant="primary">
                                                        {typeof job.salary === 'number'
                                                            ? `₹${job.salary.toFixed(1)}L`
                                                            : job.salary || 'Competitive'}
                                                    </Badge>
                                                </div>
                                            </div>

                                            <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition">{job.title}</h3>
                                            <p className="text-sm text-gray-600 mb-4">{job.companyName}</p>

                                            <div className="space-y-2 mb-4">
                                                <div className="flex items-center text-sm text-gray-500">
                                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                    </svg>
                                                    {job.location || 'Remote'}
                                                </div>
                                                <div className="flex items-center text-sm text-gray-500">
                                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                                                    </svg>
                                                    Min CGPA: {job.cgpaRequired || job.minCgpa || 'N/A'}
                                                </div>
                                            </div>

                                            <p className="text-sm text-gray-600 line-clamp-2 mb-4">{job.description}</p>

                                            <Button
                                                variant="primary"
                                                fullWidth
                                                disabled={applications.some(a => a.jobId === job.id)}
                                                onClick={() => handleApply(job.id)}
                                                className="group-hover:shadow-lg transition"
                                            >
                                                {applications.some(a => a.jobId === job.id) ? '✓ Applied' : 'Apply Now'}
                                            </Button>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Applications Tab */}
                {activeTab === 'applications' && (
                    <div className="space-y-6">
                        <Card className="border border-gray-100">
                            <CardContent>
                                <h2 className="text-2xl font-bold mb-6 flex items-center">
                                    <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white mr-3">📋</span>
                                    My Applications
                                </h2>
                                {applications.length === 0 ? (
                                    <EmptyState
                                        title="No applications yet"
                                        description="Start applying to jobs to see them here"
                                    />
                                ) : (
                                    <div className="space-y-4">
                                        {applications.map(app => (
                                            <div key={app.id} className="p-6 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-200 hover:shadow-lg transition">
                                                <div className="flex items-center justify-between mb-4">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold text-xl">
                                                            {app.jobTitle?.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <h3 className="text-lg font-bold text-gray-900">{app.jobTitle}</h3>
                                                            <p className="text-sm text-gray-500">Applied on {new Date(app.appliedAt).toLocaleDateString()}</p>
                                                        </div>
                                                    </div>
                                                    <Badge variant={
                                                        app.status === 'PENDING' ? 'warning' :
                                                            app.status === 'SHORTLISTED' ? 'success' : 'danger'
                                                    } className="text-sm px-4 py-2">
                                                        {app.status}
                                                    </Badge>
                                                </div>

                                                {/* Progress Bar */}
                                                <div className="relative pt-1">
                                                    <div className="flex mb-2 items-center justify-between">
                                                        <div className="text-xs font-semibold text-gray-600">Application Progress</div>
                                                    </div>
                                                    <div className="overflow-hidden h-2 text-xs flex rounded-full bg-gray-200">
                                                        <div
                                                            className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center ${app.status === 'PENDING' ? 'bg-amber-500 w-1/3' :
                                                                app.status === 'SHORTLISTED' ? 'bg-green-500 w-2/3' :
                                                                    'bg-red-500 w-full'
                                                                }`}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* Profile Tab */}
                {activeTab === 'profile' && (
                    <ProfileSection profile={profile} onUpdate={handleUpdateProfile} />
                )}
            </div>
        </div>
    );
};

export default StudentDashboard;
