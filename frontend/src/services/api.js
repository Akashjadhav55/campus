import axios from 'axios';

const API_URL = 'http://localhost:8081/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    },
    timeout: 10000
});

// Request interceptor
api.interceptors.request.use(
    (config) => {
        console.log('🚀 API Request:', {
            method: config.method.toUpperCase(),
            url: config.url,
            fullURL: `${config.baseURL}${config.url}`,
            data: config.data
        });
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        console.error('❌ Request Error:', error);
        return Promise.reject(error);
    }
);

// Response interceptor
api.interceptors.response.use(
    (response) => {
        console.log('✅ API Response:', {
            url: response.config.url,
            status: response.status,
            data: response.data
        });
        if (response.data && response.data.data !== undefined) {
            return response.data.data;
        }
        return response.data;
    },
    (error) => {
        console.error('❌ API Error:', {
            url: error.config?.url,
            status: error.response?.status,
            message: error.response?.data?.message || error.message,
            fullError: error.response?.data,
            networkError: !error.response ? 'Backend server not running or network issue' : null
        });
        
        let message = error.response?.data?.message || error.message || 'An error occurred';
        
        // Handle validation errors
        if (error.response?.status === 400 && error.response?.data?.data) {
            const validationErrors = error.response.data.data;
            message = Object.entries(validationErrors)
                .map(([field, msg]) => `${field}: ${msg}`)
                .join('\n');
        }
        
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        
        return Promise.reject({ 
            message, 
            status: error.response?.status,
            response: error.response,
            validationErrors: error.response?.data?.data
        });
    }
);

// Auth API
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (credentials) => api.post('/auth/login', credentials),
    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    }
};

// Student API
export const studentAPI = {
    getProfile: () => api.get('/student/profile'),
    updateProfile: (data) => api.put('/student/profile', data),
    getJobs: (params) => api.get('/student/jobs', { params }),
    applyToJob: (jobId) => api.post(`/student/apply/${jobId}`),
    getApplications: (params) => api.get('/student/applications', { params }),
    getJobDetails: (jobId) => api.get(`/student/jobs/${jobId}`)
};

// Recruiter API
export const recruiterAPI = {
    getProfile: () => api.get('/recruiter/profile'),
    createJob: (data) => api.post('/recruiter/job', data),
    updateJob: (jobId, data) => api.put(`/recruiter/job/${jobId}`, data),
    deleteJob: (jobId) => api.delete(`/recruiter/job/${jobId}`),
    getJobs: (params) => api.get('/recruiter/jobs', { params }),
    getJobDetails: (jobId) => api.get(`/recruiter/jobs/${jobId}`),
    getApplicants: (jobId, params) => api.get(`/recruiter/applicants/${jobId}`, { params }),
    updateApplicationStatus: (applicationId, status, remarks) => 
        api.put(`/recruiter/application/${applicationId}`, { status, remarks }),
    getStats: () => api.get('/recruiter/stats')
};

// Admin API
export const adminAPI = {
    getPendingRecruiters: (params) => api.get('/admin/recruiters', { params }),
    approveRecruiter: (recruiterId) => api.put(`/admin/approve/${recruiterId}`),
    rejectRecruiter: (recruiterId) => api.put(`/admin/reject/${recruiterId}`),
    getStats: () => api.get('/admin/stats'),
    getAllUsers: (params) => api.get('/admin/users', { params }),
    deleteUser: (userId) => api.delete(`/admin/user/${userId}`),
    getAllJobs: (params) => api.get('/admin/jobs', { params }),
    getAllApplications: (params) => api.get('/admin/applications', { params })
};

export default api;
