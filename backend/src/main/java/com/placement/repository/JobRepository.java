package com.placement.repository;

import com.placement.model.Job;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface JobRepository extends JpaRepository<Job, Long> {
    List<Job> findByRecruiterId(Long recruiterId);
    List<Job> findByIsActiveTrueAndCgpaRequiredLessThanEqualOrderByCreatedAtDesc(BigDecimal cgpa);
    List<Job> findByIsActiveTrueOrderByCreatedAtDesc();
}
