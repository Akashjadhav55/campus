package com.placement.validation;

import com.placement.dto.AuthRequest;
import com.placement.model.Role;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class RoleSpecificFieldsValidator implements ConstraintValidator<ValidRoleFields, AuthRequest> {

    @Override
    public boolean isValid(AuthRequest request, ConstraintValidatorContext context) {
        if (request == null || request.getRole() == null) {
            return true;
        }

        context.disableDefaultConstraintViolation();

        if (request.getRole() == Role.STUDENT) {
            if (request.getBranch() == null || request.getBranch().trim().isEmpty()) {
                context.buildConstraintViolationWithTemplate("Branch is required for students")
                        .addPropertyNode("branch")
                        .addConstraintViolation();
                return false;
            }
            if (request.getGraduationYear() == null) {
                context.buildConstraintViolationWithTemplate("Graduation year is required for students")
                        .addPropertyNode("graduationYear")
                        .addConstraintViolation();
                return false;
            }
        }

        if (request.getRole() == Role.RECRUITER) {
            if (request.getCompanyName() == null || request.getCompanyName().trim().isEmpty()) {
                context.buildConstraintViolationWithTemplate("Company name is required for recruiters")
                        .addPropertyNode("companyName")
                        .addConstraintViolation();
                return false;
            }
        }

        return true;
    }
}
