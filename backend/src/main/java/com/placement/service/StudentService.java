package com.placement.service;

import com.placement.dto.ApplicationDTO;
import com.placement.dto.JobDTO;
import com.placement.dto.StudentProfileDTO;
import com.placement.exception.DuplicateApplicationException;
import com.placement.exception.ResourceNotFoundException;
import com.placement.model.*;
import com.placement.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StudentService {

        private final StudentRepository studentRepository;
        private final UserRepository userRepository;
        private final JobRepository jobRepository;
        private final ApplicationRepository applicationRepository;

        public StudentProfileDTO getProfile(Long userId) {
                Student student = studentRepository.findByUserId(userId)
                                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));

                User user = student.getUser();
                return StudentProfileDTO.builder()
                                .id(student.getId())
                                .name(user.getName())
                                .email(user.getEmail())
                                .phone(student.getPhone())
                                .cgpa(student.getCgpa())
                                .skills(student.getSkills())
                                .branch(student.getBranch())
                                .graduationYear(student.getGraduationYear())
                                .resume(student.getResume())
                                .github(student.getGithub())
                                .linkedin(student.getLinkedin())
                                .portfolio(student.getPortfolio())
                                .build();
        }

        public StudentProfileDTO updateProfile(Long userId, StudentProfileDTO dto) {
                Student student = studentRepository.findByUserId(userId)
                                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));

                if (dto.getPhone() != null)
                        student.setPhone(dto.getPhone());
                if (dto.getCgpa() != null)
                        student.setCgpa(dto.getCgpa());
                if (dto.getSkills() != null)
                        student.setSkills(dto.getSkills());
                if (dto.getBranch() != null)
                        student.setBranch(dto.getBranch());
                if (dto.getGraduationYear() != null)
                        student.setGraduationYear(dto.getGraduationYear());
                if (dto.getResume() != null)
                        student.setResume(dto.getResume());
                if (dto.getGithub() != null)
                        student.setGithub(dto.getGithub());
                if (dto.getLinkedin() != null)
                        student.setLinkedin(dto.getLinkedin());
                if (dto.getPortfolio() != null)
                        student.setPortfolio(dto.getPortfolio());

                studentRepository.save(student);
                return getProfile(userId);
        }

        public List<JobDTO> getEligibleJobs(Long userId) {
                Student student = studentRepository.findByUserId(userId)
                                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));

                BigDecimal cgpa = student.getCgpa();
                if (cgpa == null)
                        return List.of();

                List<Job> jobs = jobRepository.findByIsActiveTrueAndCgpaRequiredLessThanEqualOrderByCreatedAtDesc(cgpa);
                return jobs.stream().map(this::convertToJobDTO).collect(Collectors.toList());
        }

        public ApplicationDTO applyToJob(Long userId, Long jobId) {
                Student student = studentRepository.findByUserId(userId)
                                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));

                Job job = jobRepository.findById(jobId)
                                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

                if (applicationRepository.existsByJobIdAndStudentId(jobId, student.getId())) {
                        throw new DuplicateApplicationException("You have already applied to this job");
                }

                Application application = Application.builder()
                                .job(job)
                                .student(student)
                                .status(ApplicationStatus.PENDING)
                                .build();

                Application saved = applicationRepository.save(application);
                return convertToApplicationDTO(saved);
        }

        public List<ApplicationDTO> getMyApplications(Long userId) {
                Student student = studentRepository.findByUserId(userId)
                                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));

                List<Application> applications = applicationRepository.findByStudentId(student.getId());

                return applications.stream()
                                .map(this::convertToApplicationDTO)
                                .collect(Collectors.toList());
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
                                .location(application.getJob().getLocation())
                                .salary(application.getJob().getSalary())
                                .studentId(application.getStudent().getId())
                                .studentName(application.getStudent().getUser().getName())
                                .studentEmail(application.getStudent().getUser().getEmail())
                                .studentPhone(application.getStudent().getPhone())
                                .studentCgpa(application.getStudent().getCgpa())
                                .studentBranch(application.getStudent().getBranch())
                                .studentSkills(application.getStudent().getSkills())
                                .studentResume(application.getStudent().getResume())
                                .status(application.getStatus().name())
                                .appliedAt(application.getAppliedAt())
                                .updatedAt(application.getUpdatedAt())
                                .remarks(application.getRemarks())
                                .build();
        }
}
