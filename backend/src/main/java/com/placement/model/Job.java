package com.placement.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "jobs", indexes = {
    @Index(name = "idx_recruiter_id", columnList = "recruiter_id"),
    @Index(name = "idx_is_active", columnList = "is_active"),
    @Index(name = "idx_deadline", columnList = "application_deadline")
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Job {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recruiter_id", nullable = false)
    private Recruiter recruiter;
    
    @Column(nullable = false, length = 100)
    private String title;
    
    @Column(columnDefinition = "TEXT", nullable = false)
    private String description;
    
    @Column(nullable = false, length = 100)
    private String companyName;
    
    @Column(nullable = false, length = 100)
    private String location;
    
    @Column(nullable = false)
    private BigDecimal salary;
    
    @Column(nullable = false)
    private BigDecimal cgpaRequired;
    
    @Column(nullable = false)
    private LocalDate applicationDeadline;
    
    @Column(nullable = false, length = 20)
    private String jobType; // FULL_TIME, INTERNSHIP, CONTRACT
    
    @Column(nullable = false, length = 20)
    private String experienceLevel; // ENTRY, MID, SENIOR
    
    @Column(columnDefinition = "TEXT")
    private String skills;
    
    @Column(nullable = false)
    private Integer openings = 1;
    
    @Column(nullable = false)
    private Boolean isActive = true;
    
    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
