import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { studentAPI, recruiterAPI, adminAPI } from '../services/api';
import { toast } from 'react-hot-toast';

// Student Hooks
export const useStudentProfile = () => {
    return useQuery({
        queryKey: ['studentProfile'],
        queryFn: studentAPI.getProfile,
        staleTime: 5 * 60 * 1000
    });
};

export const useJobs = (filters) => {
    return useQuery({
        queryKey: ['jobs', filters],
        queryFn: () => studentAPI.getJobs(filters),
        keepPreviousData: true
    });
};

export const useApplications = (filters) => {
    return useQuery({
        queryKey: ['applications', filters],
        queryFn: () => studentAPI.getApplications(filters)
    });
};

export const useApplyToJob = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: studentAPI.applyToJob,
        onSuccess: () => {
            queryClient.invalidateQueries(['applications']);
            queryClient.invalidateQueries(['jobs']);
            toast.success('Application submitted successfully!');
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to apply');
        }
    });
};

export const useUpdateProfile = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: studentAPI.updateProfile,
        onSuccess: () => {
            queryClient.invalidateQueries(['studentProfile']);
            toast.success('Profile updated successfully!');
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to update profile');
        }
    });
};

// Recruiter Hooks
export const useRecruiterJobs = (filters) => {
    return useQuery({
        queryKey: ['recruiterJobs', filters],
        queryFn: () => recruiterAPI.getJobs(filters)
    });
};

export const useCreateJob = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: recruiterAPI.createJob,
        onSuccess: () => {
            queryClient.invalidateQueries(['recruiterJobs']);
            toast.success('Job posted successfully!');
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to create job');
        }
    });
};

export const useApplicants = (jobId, filters) => {
    return useQuery({
        queryKey: ['applicants', jobId, filters],
        queryFn: () => recruiterAPI.getApplicants(jobId, filters),
        enabled: !!jobId
    });
};

export const useUpdateApplicationStatus = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ applicationId, status, remarks }) => 
            recruiterAPI.updateApplicationStatus(applicationId, status, remarks),
        onSuccess: () => {
            queryClient.invalidateQueries(['applicants']);
            toast.success('Application status updated!');
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to update status');
        }
    });
};

// Admin Hooks
export const useAdminStats = () => {
    return useQuery({
        queryKey: ['adminStats'],
        queryFn: adminAPI.getStats,
        refetchInterval: 30000
    });
};

export const usePendingRecruiters = (filters) => {
    return useQuery({
        queryKey: ['pendingRecruiters', filters],
        queryFn: () => adminAPI.getPendingRecruiters(filters)
    });
};

export const useApproveRecruiter = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: adminAPI.approveRecruiter,
        onSuccess: () => {
            queryClient.invalidateQueries(['pendingRecruiters']);
            queryClient.invalidateQueries(['adminStats']);
            toast.success('Recruiter approved!');
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to approve recruiter');
        }
    });
};
