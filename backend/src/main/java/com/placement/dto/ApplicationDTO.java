package com.placement.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationDTO {
    private Long id;
    private Long jobId;
    private String jobTitle;
    private String companyName;
    private String location;
    private BigDecimal salary;
    private Long studentId;
    private String studentName;
    private String studentEmail;
    private String studentPhone;
    private BigDecimal studentCgpa;
    private String studentBranch;
    private String studentSkills;
    private String studentResume;
    private String status; // PENDING, SHORTLISTED, REJECTED, ACCEPTED
    private LocalDateTime appliedAt;
    private LocalDateTime updatedAt;
    private String remarks;
}
