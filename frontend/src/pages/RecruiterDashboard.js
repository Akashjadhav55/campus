import React, { useState, useEffect } from 'react';
import { recruiterAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const RecruiterDashboard = () => {
    const { user, logout } = useAuth();
    const [activeTab, setActiveTab] = useState('overview');
    const [jobs, setJobs] = useState([]);
    const [applicants, setApplicants] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showJobForm, setShowJobForm] = useState(false);
    const [stats, setStats] = useState({ totalJobs: 0, totalApplicants: 0, shortlisted: 0, rejected: 0 });
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [formData, setFormData] = useState({
        title: '', companyName: '', jobType: 'FULL_TIME', description: '', minCgpa: '',
        experienceLevel: 'FRESHER', location: '', openings: '',
        skills: '', salary: '', deadline: ''
    });
    const [formErrors, setFormErrors] = useState({});

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [jobsRes, statsRes] = await Promise.all([
                recruiterAPI.getJobs().catch(() => []),
                recruiterAPI.getStats().catch(() => ({}))
            ]);
            setJobs(Array.isArray(jobsRes) ? jobsRes : jobsRes?.content || []);
            setStats(statsRes || { totalJobs: 0, totalApplicants: 0, shortlisted: 0, rejected: 0 });
        } finally {
            setLoading(false);
        }
    };

    const loadApplicants = async (jobId) => {
        try {
            const res = await recruiterAPI.getApplicants(jobId);
            setApplicants(Array.isArray(res) ? res : res?.content || []);
        } catch (err) {
            setApplicants([]);
        }
    };

    const validateForm = () => {
        const errors = {};
        if (!formData.title?.trim() || formData.title.length < 3) errors.title = 'Title must be at least 3 characters';
        if (!formData.description?.trim() || formData.description.length < 10) errors.description = 'Description must be at least 10 characters';
        if (!formData.companyName?.trim()) errors.companyName = 'Company name is required';
        if (!formData.location?.trim()) errors.location = 'Location is required';
        if (!formData.salary || parseFloat(formData.salary) <= 0) errors.salary = 'Valid salary is required';
        if (!formData.minCgpa || parseFloat(formData.minCgpa) < 0 || parseFloat(formData.minCgpa) > 10) errors.cgpa = 'CGPA must be between 0 and 10';
        if (!formData.openings || parseInt(formData.openings) < 1) errors.openings = 'At least 1 opening required';
        if (!formData.skills?.trim()) errors.skills = 'Skills are required';
        if (!formData.deadline) errors.deadline = 'Deadline is required';
        return errors;
    };

    const handleCreateJob = async (e) => {
        e.preventDefault();
        setFormErrors({});
        
        const errors = validateForm();
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            alert('Please fix form errors');
            return;
        }

        try {
            const payload = {
                title: formData.title.trim(),
                description: formData.description.trim(),
                companyName: formData.companyName.trim(),
                location: formData.location.trim(),
                salary: parseFloat(formData.salary),
                cgpaRequired: parseFloat(formData.minCgpa),
                applicationDeadline: formData.deadline,
                jobType: formData.jobType,
                experienceLevel: formData.experienceLevel,
                skills: formData.skills.trim(),
                openings: parseInt(formData.openings)
            };
            console.log('Creating job with payload:', payload);
            await recruiterAPI.createJob(payload);
            setShowJobForm(false);
            setFormData({ title: '', companyName: '', jobType: 'FULL_TIME', description: '', minCgpa: '', experienceLevel: 'FRESHER', location: '', openings: '', skills: '', salary: '', deadline: '' });
            setFormErrors({});
            loadData();
            alert('Job posted successfully!');
        } catch (err) {
            console.error('Job creation error:', err);
            const errorMsg = err.validationErrors 
                ? Object.entries(err.validationErrors).map(([k,v]) => `${k}: ${v}`).join('\n')
                : err.message || 'Failed to create job';
            alert('Error creating job:\n' + errorMsg);
        }
    };

    const handleViewApplicants = (job) => {
        setSelectedJob(job);
        loadApplicants(job.id);
        setActiveTab('applicants');
    };

    const handleUpdateStatus = async (applicationId, status) => {
        try {
            await recruiterAPI.updateApplicationStatus(applicationId, status);
            loadApplicants(selectedJob.id);
            loadData();
        } catch (err) {
            alert('Failed to update status');
        }
    };

    const filteredApplicants = applicants.filter(app => {
        const matchSearch = !searchTerm || 
            app.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            app.studentEmail?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchStatus = statusFilter === 'ALL' || app.status === statusFilter;
        return matchSearch && matchStatus;
    });

    if (loading) return <div style={s.loading}>Loading...</div>;

    return (
        <div style={s.page}>
            <header style={s.header}>
                <div style={s.headerContent}>
                    <h1 style={s.logo}>🎯 Recruiter Hub</h1>
                    <div style={s.userSection}>
                        <span style={s.userName}>{user?.name}</span>
                        <button onClick={logout} style={s.logoutBtn}>Logout</button>
                    </div>
                </div>
            </header>

            <div style={s.sidebar}>
                <button onClick={() => setActiveTab('overview')} style={{...s.sidebarBtn, ...(activeTab === 'overview' ? s.sidebarBtnActive : {})}}>
                    📊 Overview
                </button>
                <button onClick={() => setActiveTab('jobs')} style={{...s.sidebarBtn, ...(activeTab === 'jobs' ? s.sidebarBtnActive : {})}}>
                    💼 Jobs
                </button>
                <button onClick={() => setActiveTab('applicants')} style={{...s.sidebarBtn, ...(activeTab === 'applicants' ? s.sidebarBtnActive : {})}}>
                    👥 Applicants
                </button>
            </div>

            <div style={s.main}>
                {activeTab === 'overview' && (
                    <div>
                        <h2 style={s.pageTitle}>Dashboard Overview</h2>
                        <div style={s.statsGrid}>
                            <div style={{...s.statCard, ...s.statBlue}}>
                                <div style={s.statIcon}>💼</div>
                                <div style={s.statValue}>{stats.totalJobs || jobs.length}</div>
                                <div style={s.statLabel}>Active Jobs</div>
                            </div>
                            <div style={{...s.statCard, ...s.statGreen}}>
                                <div style={s.statIcon}>👥</div>
                                <div style={s.statValue}>{stats.totalApplicants || 0}</div>
                                <div style={s.statLabel}>Total Applicants</div>
                            </div>
                            <div style={{...s.statCard, ...s.statOrange}}>
                                <div style={s.statIcon}>⭐</div>
                                <div style={s.statValue}>{stats.shortlisted || 0}</div>
                                <div style={s.statLabel}>Shortlisted</div>
                            </div>
                            <div style={{...s.statCard, ...s.statRed}}>
                                <div style={s.statIcon}>❌</div>
                                <div style={s.statValue}>{stats.rejected || 0}</div>
                                <div style={s.statLabel}>Rejected</div>
                            </div>
                        </div>

                        <div style={s.recentSection}>
                            <h3 style={s.sectionTitle}>Recent Jobs</h3>
                            {jobs.slice(0, 3).map(job => (
                                <div key={job.id} style={s.recentJobCard}>
                                    <div>
                                        <h4 style={s.recentJobTitle}>{job.title}</h4>
                                        <p style={s.recentJobMeta}>{job.companyName} • {job.location}</p>
                                    </div>
                                    <button onClick={() => handleViewApplicants(job)} style={s.viewBtn}>View</button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'jobs' && (
                    <div>
                        <div style={s.pageHeader}>
                            <h2 style={s.pageTitle}>Job Postings</h2>
                            <button onClick={() => setShowJobForm(!showJobForm)} style={s.primaryBtn}>
                                {showJobForm ? '✕ Cancel' : '+ Post New Job'}
                            </button>
                        </div>

                        {showJobForm && (
                            <form onSubmit={handleCreateJob} style={s.jobForm}>
                                <div style={s.formGrid}>
                                    <div style={s.formGroup}>
                                        <label style={s.label}>Job Title *</label>
                                        <input type="text" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required minLength="3" maxLength="100" style={s.input} placeholder="e.g. Software Engineer" />
                                    </div>
                                    <div style={s.formGroup}>
                                        <label style={s.label}>Company Name *</label>
                                        <input type="text" value={formData.companyName} onChange={(e) => setFormData({...formData, companyName: e.target.value})} required style={s.input} />
                                    </div>
                                    <div style={s.formGroup}>
                                        <label style={s.label}>Job Type *</label>
                                        <select value={formData.jobType} onChange={(e) => setFormData({...formData, jobType: e.target.value})} style={s.input}>
                                            <option value="FULL_TIME">Full Time</option>
                                            <option value="PART_TIME">Part Time</option>
                                            <option value="INTERNSHIP">Internship</option>
                                            <option value="CONTRACT">Contract</option>
                                        </select>
                                    </div>
                                    <div style={s.formGroup}>
                                        <label style={s.label}>Location *</label>
                                        <input type="text" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} required style={s.input} placeholder="e.g. Mumbai, Remote" />
                                    </div>
                                    <div style={s.formGroup}>
                                        <label style={s.label}>Experience Level *</label>
                                        <select value={formData.experienceLevel} onChange={(e) => setFormData({...formData, experienceLevel: e.target.value})} style={s.input}>
                                            <option value="FRESHER">Fresher</option>
                                            <option value="INTERNSHIP">Internship</option>
                                            <option value="ENTRY_LEVEL">Entry Level</option>
                                            <option value="MID_LEVEL">Mid Level</option>
                                            <option value="SENIOR_LEVEL">Senior Level</option>
                                        </select>
                                    </div>
                                    <div style={s.formGroup}>
                                        <label style={s.label}>Min CGPA *</label>
                                        <input type="number" step="0.01" min="0.0" max="10.0" value={formData.minCgpa} onChange={(e) => setFormData({...formData, minCgpa: e.target.value})} required style={s.input} placeholder="e.g. 7.0" />
                                    </div>
                                    <div style={s.formGroup}>
                                        <label style={s.label}>Openings *</label>
                                        <input type="number" min="1" value={formData.openings} onChange={(e) => setFormData({...formData, openings: e.target.value})} required style={s.input} placeholder="e.g. 5" />
                                    </div>
                                    <div style={s.formGroup}>
                                        <label style={s.label}>Salary (LPA) *</label>
                                        <input type="number" step="0.1" min="0.1" value={formData.salary} onChange={(e) => setFormData({...formData, salary: e.target.value})} required style={s.input} placeholder="e.g. 5" />
                                    </div>
                                    <div style={s.formGroup}>
                                        <label style={s.label}>Deadline *</label>
                                        <input type="date" value={formData.deadline} onChange={(e) => setFormData({...formData, deadline: e.target.value})} required style={s.input} />
                                    </div>
                                    <div style={{...s.formGroup, gridColumn: '1 / -1'}}>
                                        <label style={s.label}>Skills Required *</label>
                                        <input type="text" value={formData.skills} onChange={(e) => setFormData({...formData, skills: e.target.value})} required style={s.input} placeholder="e.g. Java, Spring Boot, React" />
                                    </div>
                                    <div style={{...s.formGroup, gridColumn: '1 / -1'}}>
                                        <label style={s.label}>Description *</label>
                                        <textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} required minLength="10" maxLength="2000" style={s.textarea} placeholder="Job description..." />
                                    </div>
                                </div>
                                <button type="submit" style={s.submitBtn}>Create Job Posting</button>
                            </form>
                        )}

                        <div style={s.jobsGrid}>
                            {jobs.length === 0 ? (
                                <div style={s.empty}>No jobs posted yet. Create your first job posting!</div>
                            ) : (
                                jobs.map(job => (
                                    <div key={job.id} style={s.jobCard}>
                                        <div style={s.jobCardHeader}>
                                            <div>
                                                <h3 style={s.jobCardTitle}>{job.title}</h3>
                                                <p style={s.jobCardCompany}>{job.companyName}</p>
                                            </div>
                                            <span style={s.jobTypeBadge}>{job.jobType}</span>
                                        </div>
                                        <div style={s.jobCardMeta}>
                                            <span style={s.metaItem}>📍 {job.location || 'Remote'}</span>
                                            <span style={s.metaItem}>🎓 CGPA: {job.cgpaRequired || job.minCgpa || 'N/A'}</span>
                                            <span style={s.metaItem}>💰 {job.salary || 'Not disclosed'}</span>
                                        </div>
                                        <p style={s.jobCardDesc}>{job.description?.substring(0, 120)}...</p>
                                        <div style={s.jobCardFooter}>
                                            <span style={s.jobCardDate}>Posted {new Date(job.postedDate || Date.now()).toLocaleDateString()}</span>
                                            <button onClick={() => handleViewApplicants(job)} style={s.viewApplicantsBtn}>View Applicants →</button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'applicants' && (
                    <div>
                        <div style={s.pageHeader}>
                            <div>
                                <h2 style={s.pageTitle}>Applicants</h2>
                                {selectedJob && <p style={s.subtitle}>{selectedJob.title} at {selectedJob.companyName}</p>}
                            </div>
                            {selectedJob && (
                                <button onClick={() => { setSelectedJob(null); setApplicants([]); }} style={s.secondaryBtn}>← Back to Jobs</button>
                            )}
                        </div>

                        {!selectedJob ? (
                            <div style={s.empty}>Select a job to view applicants</div>
                        ) : (
                            <>
                                <div style={s.filterBar}>
                                    <input type="text" placeholder="Search by name or email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={s.searchInput} />
                                    <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={s.filterSelect}>
                                        <option value="ALL">All Status</option>
                                        <option value="APPLIED">Applied</option>
                                        <option value="SHORTLISTED">Shortlisted</option>
                                        <option value="REJECTED">Rejected</option>
                                    </select>
                                </div>

                                {filteredApplicants.length === 0 ? (
                                    <div style={s.empty}>No applicants found</div>
                                ) : (
                                    <div style={s.applicantsGrid}>
                                        {filteredApplicants.map(app => (
                                            <div key={app.id} style={s.applicantCard}>
                                                <div style={s.applicantHeader}>
                                                    <div style={s.applicantAvatar}>{app.studentName?.charAt(0).toUpperCase()}</div>
                                                    <div style={s.applicantInfo}>
                                                        <h4 style={s.applicantName}>{app.studentName}</h4>
                                                        <p style={s.applicantEmail}>{app.studentEmail}</p>
                                                    </div>
                                                    <span style={{...s.statusBadge, ...s[`status${app.status}`]}}>{app.status}</span>
                                                </div>
                                                <div style={s.applicantDetails}>
                                                    <div style={s.detailItem}>
                                                        <span style={s.detailLabel}>CGPA:</span>
                                                        <span style={s.detailValue}>{app.studentCgpa || 'N/A'}</span>
                                                    </div>
                                                    <div style={s.detailItem}>
                                                        <span style={s.detailLabel}>Branch:</span>
                                                        <span style={s.detailValue}>{app.studentBranch || 'N/A'}</span>
                                                    </div>
                                                    <div style={{...s.detailItem, gridColumn: '1 / -1'}}>
                                                        <span style={s.detailLabel}>Skills:</span>
                                                        <span style={s.detailValue}>{app.studentSkills || 'Not provided'}</span>
                                                    </div>
                                                </div>
                                                {app.status === 'APPLIED' && (
                                                    <div style={s.applicantActions}>
                                                        <button onClick={() => handleUpdateStatus(app.id, 'SHORTLISTED')} style={s.shortlistBtn}>✓ Shortlist</button>
                                                        <button onClick={() => handleUpdateStatus(app.id, 'REJECTED')} style={s.rejectBtn}>✕ Reject</button>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

const s = {
    page: { minHeight: '100vh', backgroundColor: '#f8f9fa', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
    header: { backgroundColor: '#fff', borderBottom: '1px solid #e5e7eb', position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' },
    headerContent: { maxWidth: '1400px', margin: '0 auto', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    logo: { fontSize: '24px', fontWeight: '700', color: '#1f2937', margin: 0 },
    userSection: { display: 'flex', alignItems: 'center', gap: '16px' },
    userName: { fontSize: '14px', color: '#6b7280', fontWeight: '500' },
    logoutBtn: { padding: '8px 16px', backgroundColor: '#ef4444', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: '500' },
    sidebar: { position: 'fixed', left: 0, top: '65px', width: '240px', height: 'calc(100vh - 65px)', backgroundColor: '#fff', borderRight: '1px solid #e5e7eb', padding: '24px 0' },
    sidebarBtn: { width: '100%', padding: '12px 24px', border: 'none', backgroundColor: 'transparent', textAlign: 'left', cursor: 'pointer', fontSize: '15px', color: '#6b7280', fontWeight: '500', transition: 'all 0.2s' },
    sidebarBtnActive: { backgroundColor: '#eff6ff', color: '#2563eb', borderLeft: '3px solid #2563eb' },
    main: { marginLeft: '240px', padding: '32px', maxWidth: '1200px' },
    loading: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: '18px', color: '#6b7280' },
    pageTitle: { fontSize: '28px', fontWeight: '700', color: '#1f2937', margin: '0 0 24px 0' },
    subtitle: { fontSize: '14px', color: '#6b7280', margin: '8px 0 0 0' },
    pageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
    primaryBtn: { padding: '10px 20px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
    secondaryBtn: { padding: '10px 20px', backgroundColor: '#fff', color: '#374151', border: '1px solid #d1d5db', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' },
    statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' },
    statCard: { backgroundColor: '#fff', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderLeft: '4px solid' },
    statBlue: { borderLeftColor: '#2563eb' },
    statGreen: { borderLeftColor: '#10b981' },
    statOrange: { borderLeftColor: '#f59e0b' },
    statRed: { borderLeftColor: '#ef4444' },
    statIcon: { fontSize: '32px', marginBottom: '8px' },
    statValue: { fontSize: '32px', fontWeight: '700', color: '#1f2937', marginBottom: '4px' },
    statLabel: { fontSize: '14px', color: '#6b7280', fontWeight: '500' },
    recentSection: { backgroundColor: '#fff', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
    sectionTitle: { fontSize: '18px', fontWeight: '600', color: '#1f2937', marginBottom: '16px' },
    recentJobCard: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderBottom: '1px solid #e5e7eb', ':last-child': { borderBottom: 'none' } },
    recentJobTitle: { fontSize: '16px', fontWeight: '600', color: '#1f2937', margin: '0 0 4px 0' },
    recentJobMeta: { fontSize: '14px', color: '#6b7280', margin: 0 },
    viewBtn: { padding: '6px 16px', backgroundColor: '#eff6ff', color: '#2563eb', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: '500' },
    jobForm: { backgroundColor: '#fff', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '24px' },
    formGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' },
    formGroup: { display: 'flex', flexDirection: 'column' },
    label: { fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '6px' },
    input: { padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none', transition: 'border 0.2s' },
    textarea: { padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', minHeight: '100px', outline: 'none', resize: 'vertical' },
    submitBtn: { padding: '12px 24px', backgroundColor: '#10b981', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', width: '100%' },
    jobsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' },
    jobCard: { backgroundColor: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', transition: 'transform 0.2s, box-shadow 0.2s', ':hover': { transform: 'translateY(-2px)', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' } },
    jobCardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' },
    jobCardTitle: { fontSize: '18px', fontWeight: '600', color: '#1f2937', margin: '0 0 4px 0' },
    jobCardCompany: { fontSize: '14px', color: '#6b7280', margin: 0 },
    jobTypeBadge: { padding: '4px 12px', backgroundColor: '#dbeafe', color: '#1e40af', borderRadius: '12px', fontSize: '12px', fontWeight: '600' },
    jobCardMeta: { display: 'flex', gap: '12px', marginBottom: '12px', flexWrap: 'wrap' },
    metaItem: { fontSize: '13px', color: '#6b7280' },
    jobCardDesc: { fontSize: '14px', color: '#4b5563', lineHeight: '1.5', marginBottom: '16px' },
    jobCardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '16px', borderTop: '1px solid #e5e7eb' },
    jobCardDate: { fontSize: '12px', color: '#9ca3af' },
    viewApplicantsBtn: { padding: '6px 14px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '500' },
    filterBar: { display: 'flex', gap: '12px', marginBottom: '24px' },
    searchInput: { flex: 1, padding: '10px 16px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none' },
    filterSelect: { padding: '10px 16px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', outline: 'none', minWidth: '150px' },
    applicantsGrid: { display: 'grid', gap: '16px' },
    applicantCard: { backgroundColor: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
    applicantHeader: { display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' },
    applicantAvatar: { width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#dbeafe', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: '600' },
    applicantInfo: { flex: 1 },
    applicantName: { fontSize: '16px', fontWeight: '600', color: '#1f2937', margin: '0 0 4px 0' },
    applicantEmail: { fontSize: '14px', color: '#6b7280', margin: 0 },
    statusBadge: { padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '600' },
    statusAPPLIED: { backgroundColor: '#dbeafe', color: '#1e40af' },
    statusSHORTLISTED: { backgroundColor: '#d1fae5', color: '#065f46' },
    statusREJECTED: { backgroundColor: '#fee2e2', color: '#991b1b' },
    applicantDetails: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '16px', padding: '16px', backgroundColor: '#f9fafb', borderRadius: '8px' },
    detailItem: { display: 'flex', flexDirection: 'column', gap: '4px' },
    detailLabel: { fontSize: '12px', color: '#6b7280', fontWeight: '500' },
    detailValue: { fontSize: '14px', color: '#1f2937', fontWeight: '600' },
    applicantActions: { display: 'flex', gap: '12px' },
    shortlistBtn: { flex: 1, padding: '10px', backgroundColor: '#10b981', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' },
    rejectBtn: { flex: 1, padding: '10px', backgroundColor: '#ef4444', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' },
    empty: { textAlign: 'center', padding: '60px 20px', color: '#9ca3af', fontSize: '16px', backgroundColor: '#fff', borderRadius: '12px' },
    error: { fontSize: '12px', color: '#ef4444', marginTop: '4px' }
};

export default RecruiterDashboard;
