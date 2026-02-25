package com.placement.controller;

import com.placement.dto.ApplicationDTO;
import com.placement.dto.JobDTO;
import com.placement.dto.common.ApiResponse;
import com.placement.model.ApplicationStatus;
import com.placement.security.CustomUserDetails;
import com.placement.service.RecruiterService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recruiter")
@RequiredArgsConstructor
public class RecruiterController {

    private final RecruiterService recruiterService;

    @PostMapping("/job")
    public ResponseEntity<ApiResponse<JobDTO>> createJob(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody JobDTO dto) {
        JobDTO job = recruiterService.createJob(userDetails.getUserId(), dto);
        return ResponseEntity.ok(ApiResponse.success("Job created successfully", job));
    }

    @GetMapping("/jobs")
    public ResponseEntity<ApiResponse<List<JobDTO>>> getMyJobs(@AuthenticationPrincipal CustomUserDetails userDetails) {
        List<JobDTO> jobs = recruiterService.getMyJobs(userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success(jobs));
    }

    @GetMapping("/applicants/{jobId}")
    public ResponseEntity<ApiResponse<List<ApplicationDTO>>> getApplicants(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long jobId) {
        List<ApplicationDTO> applicants = recruiterService.getApplicants(userDetails.getUserId(), jobId);
        return ResponseEntity.ok(ApiResponse.success(applicants));
    }

    @PutMapping("/application/{applicationId}")
    public ResponseEntity<ApiResponse<ApplicationDTO>> updateApplicationStatus(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long applicationId,
            @RequestBody Map<String, String> request) {
        ApplicationStatus status = ApplicationStatus.valueOf(request.get("status"));
        ApplicationDTO application = recruiterService.updateApplicationStatus(userDetails.getUserId(), applicationId, status);
        return ResponseEntity.ok(ApiResponse.success("Application status updated", application));
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStats(@AuthenticationPrincipal CustomUserDetails userDetails) {
        Map<String, Object> stats = recruiterService.getStats(userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success(stats));
    }
}
