package com.placement.service;

import com.placement.dto.ApplicationDTO;
import com.placement.dto.JobDTO;
import com.placement.exception.ResourceNotFoundException;
import com.placement.model.*;
import com.placement.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RecruiterService {

    private final RecruiterRepository recruiterRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;

    public JobDTO createJob(Long userId, JobDTO dto) {
        Recruiter recruiter = recruiterRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found"));

        if (!recruiter.getApproved()) {
            throw new IllegalStateException("Your recruiter account is pending admin approval. Please wait for approval before posting jobs.");
        }

        Job job = Job.builder()
                .recruiter(recruiter)
                .title(dto.getTitle())
                .description(dto.getDescription())
                .companyName(dto.getCompanyName())
                .location(dto.getLocation())
                .salary(dto.getSalary())
                .cgpaRequired(dto.getCgpaRequired())
                .applicationDeadline(dto.getApplicationDeadline())
                .jobType(dto.getJobType())
                .experienceLevel(dto.getExperienceLevel())
                .skills(dto.getSkills())
                .openings(dto.getOpenings())
                .isActive(true)
                .build();

        Job saved = jobRepository.save(job);
        return convertToJobDTO(saved);
    }

    public List<JobDTO> getMyJobs(Long userId) {
        Recruiter recruiter = recruiterRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found"));

        List<Job> jobs = jobRepository.findByRecruiterId(recruiter.getId());
        
        return jobs.stream()
                .map(this::convertToJobDTO)
                .collect(Collectors.toList());
    }

    public List<ApplicationDTO> getApplicants(Long userId, Long jobId) {
        Recruiter recruiter = recruiterRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found"));

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        // Ensure recruiter owns this job
        if (!job.getRecruiter().getId().equals(recruiter.getId())) {
            throw new ResourceNotFoundException("You don't have access to this job");
        }

        List<Application> applications = applicationRepository.findByJobId(jobId);
        
        return applications.stream()
                .map(this::convertToApplicationDTO)
                .collect(Collectors.toList());
    }

    public ApplicationDTO updateApplicationStatus(Long userId, Long applicationId, ApplicationStatus status) {
        Recruiter recruiter = recruiterRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found"));

        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        // Ensure recruiter owns this job
        if (!application.getJob().getRecruiter().getId().equals(recruiter.getId())) {
            throw new ResourceNotFoundException("You don't have access to this application");
        }

        application.setStatus(status);
        Application saved = applicationRepository.save(application);
        return convertToApplicationDTO(saved);
    }

    public Map<String, Object> getStats(Long userId) {
        Recruiter recruiter = recruiterRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found"));

        List<Job> jobs = jobRepository.findByRecruiterId(recruiter.getId());
        List<Application> allApplications = jobs.stream()
                .flatMap(job -> applicationRepository.findByJobId(job.getId()).stream())
                .collect(Collectors.toList());

        long shortlisted = allApplications.stream()
                .filter(app -> app.getStatus() == ApplicationStatus.SHORTLISTED)
                .count();
        long rejected = allApplications.stream()
                .filter(app -> app.getStatus() == ApplicationStatus.REJECTED)
                .count();

        Map<String, Object> stats = new java.util.HashMap<>();
        stats.put("totalJobs", jobs.size());
        stats.put("totalApplicants", allApplications.size());
        stats.put("shortlisted", shortlisted);
        stats.put("rejected", rejected);
        return stats;
    }

    private JobDTO convertToJobDTO(Job job) {
        return JobDTO.builder()
                .id(job.getId())
                .title(job.getTitle())
                .description(job.getDescription())
                .companyName(job.getCompanyName())
                .location(job.getLocation())
                .salary(job.getSalary())
                .cgpaRequired(job.getCgpaRequired())
                .applicationDeadline(job.getApplicationDeadline())
                .jobType(job.getJobType())
                .experienceLevel(job.getExperienceLevel())
                .skills(job.getSkills())
                .openings(job.getOpenings())
                .isActive(job.getIsActive())
                .recruiterId(job.getRecruiter().getId())
                .recruiterName(job.getRecruiter().getUser().getName())
                .createdAt(job.getCreatedAt())
                .updatedAt(job.getUpdatedAt())
                .build();
    }

    private ApplicationDTO convertToApplicationDTO(Application application) {
        return ApplicationDTO.builder()
                .id(application.getId())
                .jobId(application.getJob().getId())
                .jobTitle(application.getJob().getTitle())
                .companyName(application.getJob().getCompanyName())
                .studentId(application.getStudent().getId())
                .studentName(application.getStudent().getUser().getName())
                .studentEmail(application.getStudent().getUser().getEmail())
                .studentCgpa(application.getStudent().getCgpa())
                .studentBranch(application.getStudent().getBranch())
                .studentSkills(application.getStudent().getSkills())
                .status(application.getStatus().name())
                .appliedAt(application.getAppliedAt())
                .build();
    }
}
