package com.placement.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.*;

@Target({ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = RoleSpecificFieldsValidator.class)
@Documented
public @interface ValidRoleFields {
    String message() default "Invalid role-specific fields";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
