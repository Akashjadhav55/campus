package com.placement.controller;

import com.placement.dto.ApplicationDTO;
import com.placement.dto.JobDTO;
import com.placement.dto.StudentProfileDTO;
import com.placement.dto.common.ApiResponse;
import com.placement.security.CustomUserDetails;
import com.placement.service.StudentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/student")
@RequiredArgsConstructor
public class StudentController {

    private final StudentService studentService;

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<StudentProfileDTO>> getProfile(@AuthenticationPrincipal CustomUserDetails userDetails) {
        StudentProfileDTO profile = studentService.getProfile(userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<StudentProfileDTO>> updateProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody StudentProfileDTO dto) {
        StudentProfileDTO profile = studentService.updateProfile(userDetails.getUserId(), dto);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", profile));
    }

    @GetMapping("/jobs")
    public ResponseEntity<ApiResponse<List<JobDTO>>> getEligibleJobs(@AuthenticationPrincipal CustomUserDetails userDetails) {
        List<JobDTO> jobs = studentService.getEligibleJobs(userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success(jobs));
    }

    @PostMapping("/apply/{jobId}")
    public ResponseEntity<ApiResponse<ApplicationDTO>> applyToJob(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long jobId) {
        ApplicationDTO application = studentService.applyToJob(userDetails.getUserId(), jobId);
        return ResponseEntity.ok(ApiResponse.success("Application submitted successfully", application));
    }

    @GetMapping("/applications")
    public ResponseEntity<ApiResponse<List<ApplicationDTO>>> getMyApplications(@AuthenticationPrincipal CustomUserDetails userDetails) {
        List<ApplicationDTO> applications = studentService.getMyApplications(userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success(applications));
    }
}
