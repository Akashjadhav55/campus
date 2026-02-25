package com.placement.service;

import com.placement.dto.AdminStatsDTO;
import com.placement.dto.ApplicationDTO;
import com.placement.exception.ResourceNotFoundException;
import com.placement.model.Application;
import com.placement.model.ApplicationStatus;
import com.placement.model.Recruiter;
import com.placement.model.User;
import com.placement.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final RecruiterRepository recruiterRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;

    public List<Recruiter> getPendingRecruiters() {
        return recruiterRepository.findByApprovedFalse();
    }

    public void approveRecruiter(Long recruiterId) {
        Recruiter recruiter = recruiterRepository.findById(recruiterId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));
        recruiter.setApproved(true);
        recruiterRepository.save(recruiter);
    }

    public AdminStatsDTO getStats() {
        long totalStudents = studentRepository.count();
        long totalRecruiters = recruiterRepository.count();
        long totalJobs = jobRepository.count();
        long totalApplications = applicationRepository.count();

        return AdminStatsDTO.builder()
                .totalStudents(totalStudents)
                .totalRecruiters(totalRecruiters)
                .totalJobs(totalJobs)
                .totalApplications(totalApplications)
                .build();
    }

    public void deleteUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        userRepository.delete(user);
    }
}
