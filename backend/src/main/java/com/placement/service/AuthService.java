package com.placement.service;

import com.placement.dto.AuthRequest;
import com.placement.dto.AuthResponse;
import com.placement.model.Recruiter;
import com.placement.model.Role;
import com.placement.model.Student;
import com.placement.model.User;
import com.placement.repository.RecruiterRepository;
import com.placement.repository.StudentRepository;
import com.placement.repository.UserRepository;
import com.placement.security.CustomUserDetails;
import com.placement.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final RecruiterRepository recruiterRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public AuthResponse register(AuthRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        Role role = request.getRole() != null ? request.getRole() : Role.STUDENT;

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);
        
        User savedUser = userRepository.save(user);

        if (role == Role.STUDENT) {
            Student student = new Student();
            student.setUser(savedUser);
            student.setBranch(request.getBranch());
            student.setGraduationYear(request.getGraduationYear());
            studentRepository.save(student);
        } else if (role == Role.RECRUITER) {
            Recruiter recruiter = new Recruiter();
            recruiter.setUser(savedUser);
            recruiter.setCompanyName(request.getCompanyName());
            recruiter.setApproved(false);
            recruiterRepository.save(recruiter);
        }

        CustomUserDetails userDetails = new CustomUserDetails(savedUser);
        String token = jwtUtil.generateToken(userDetails);

        return new AuthResponse(token, savedUser.getEmail(), savedUser.getId(), savedUser.getRole(), savedUser.getName());
    }

    public AuthResponse login(String email, String password) {
        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(email, password)
        );

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        String token = jwtUtil.generateToken(userDetails);

        return new AuthResponse(
            token,
            userDetails.getEmail(),
            userDetails.getUserId(),
            userDetails.getRole(),
            userDetails.getName()
        );
    }
}
