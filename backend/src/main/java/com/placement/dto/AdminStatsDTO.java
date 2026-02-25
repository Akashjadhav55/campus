package com.placement.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminStatsDTO {
    private Long totalStudents;
    private Long totalRecruiters;
    private Long activeRecruiters;
    private Long pendingRecruiters;
    private Long totalJobs;
    private Long activeJobs;
    private Long totalApplications;
    private Long pendingApplications;
    private Long shortlistedApplications;
    private Long rejectedApplications;
    private Double averageCgpa;
    private Map<String, Long> applicationsByStatus;
    private Map<String, Long> jobsByType;
    private Map<String, Long> studentsByBranch;
    private Map<Integer, Long> studentsByYear;
}
