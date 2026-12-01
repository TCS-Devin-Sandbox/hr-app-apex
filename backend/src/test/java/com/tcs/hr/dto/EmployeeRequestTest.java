package com.tcs.hr.dto;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;

class EmployeeRequestTest {

    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    private static <T> Set<String> invalid(Set<ConstraintViolation<T>> violations) {
        return violations.stream().map(v -> v.getPropertyPath().toString()).collect(Collectors.toSet());
    }

    private static <T> Map<String, String> messages(Set<ConstraintViolation<T>> violations) {
        return violations.stream().collect(Collectors.toMap(v -> v.getPropertyPath().toString(), ConstraintViolation::getMessage));
    }

    @Test
    void formRequiresTheItemsOfPage3() {
        EmployeeRequest empty = new EmployeeRequest(null, null, null, null, null, null, null, null, null, null, null);
        assertThat(messages(validator.validate(empty))).isEqualTo(Map.of(
                "firstName", "First Name must have some value.", "lastName", "Last Name must have some value.",
                "email", "Email must have some value.", "hireDate", "Hire Date must have some value.",
                "jobId", "Job must have some value.", "salary", "Salary must have some value.",
                "departmentId", "Department must have some value."));
    }

    @Test
    void formKeepsWhitespaceAndTreatsEmptyTextAsNull() {
        EmployeeRequest r = new EmployeeRequest(" Ann ", "", " a@b ", "", LocalDate.EPOCH, "IT_PROG", BigDecimal.ONE,
                null, null, 60, null);
        assertThat(r.firstName()).isEqualTo(" Ann ");
        assertThat(r.email()).isEqualTo(" a@b ");
        assertThat(r.lastName()).isNull();
        assertThat(r.phoneNumber()).isNull();
        assertThat(messages(validator.validate(r))).isEqualTo(Map.of("lastName", "Last Name must have some value."));
    }

    @Test
    void formEnforcesMaximumLengthsButNoEmailFormat() {
        EmployeeRequest r = new EmployeeRequest("x".repeat(21), "x".repeat(26), "not an email", "1".repeat(21),
                LocalDate.EPOCH, "IT_PROG", BigDecimal.ONE, null, null, 60, null);
        assertThat(messages(validator.validate(r))).isEqualTo(Map.of(
                "firstName", "size must be between 0 and 20", "lastName", "size must be between 0 and 25",
                "phoneNumber", "size must be between 0 and 20"));
    }

    @Test
    void gridRequiresOnlyLastNameEmailHireDateAndJob() {
        EmployeeGridRow empty = new EmployeeGridRow(null, null, null, null, null, null, null, null, null, null, null, null);
        assertThat(invalid(validator.validate(empty))).containsExactlyInAnyOrder("lastName", "email", "hireDate", "jobId");
    }

    @Test
    void gridTrimsTextColumnsBeforeValidation() {
        EmployeeGridRow r = new EmployeeGridRow(null, "  Ann ", " " + "x".repeat(25) + " ", "   ", " 555 ",
                LocalDate.EPOCH, "IT_PROG", null, null, null, null, null);
        assertThat(r.firstName()).isEqualTo("Ann");
        assertThat(r.lastName()).hasSize(25);
        assertThat(r.phoneNumber()).isEqualTo("555");
        assertThat(r.email()).isNull();
        assertThat(invalid(validator.validate(r))).containsExactly("email");
    }
}
