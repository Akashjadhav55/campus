package com.placement.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Table(name = "students", indexes = {
        @Index(name = "idx_cgpa", columnList = "cgpa"),
        @Index(name = "idx_branch", columnList = "branch"),
        @Index(name = "idx_graduation_year", columnList = "graduation_year")
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(length = 15)
    private String phone;

    @Column(precision = 3, scale = 2)
    private BigDecimal cgpa;

    @Column(columnDefinition = "TEXT")
    private String skills;

    @Column(length = 50)
    private String branch;

    private Integer graduationYear;

    @Column(length = 255)
    private String resume;

    @Column(length = 255)
    private String github;

    @Column(length = 255)
    private String linkedin;

    @Column(length = 255)
    private String portfolio;
}
