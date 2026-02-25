package com.placement.controller;

import com.placement.dto.AdminStatsDTO;
import com.placement.dto.common.ApiResponse;
import com.placement.model.Recruiter;
import com.placement.security.CustomUserDetails;
import com.placement.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/recruiters")
    public ResponseEntity<ApiResponse<List<Recruiter>>> getPendingRecruiters() {
        List<Recruiter> recruiters = adminService.getPendingRecruiters();
        return ResponseEntity.ok(ApiResponse.success(recruiters));
    }

    @PutMapping("/approve/{recruiterId}")
    public ResponseEntity<ApiResponse<String>> approveRecruiter(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long recruiterId) {
        adminService.approveRecruiter(recruiterId);
        return ResponseEntity.ok(ApiResponse.success("Recruiter approved successfully", null));
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<AdminStatsDTO>> getStats() {
        AdminStatsDTO stats = adminService.getStats();
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @DeleteMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<String>> deleteUser(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long userId) {
        adminService.deleteUser(userId);
        return ResponseEntity.ok(ApiResponse.success("User deleted successfully", null));
    }
}
