package com.hrapp.hr.employee;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Set;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;

class EmployeeRequestTest {

    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    private static <T> Set<String> invalid(Set<ConstraintViolation<T>> violations) {
        return violations.stream().map(v -> v.getPropertyPath().toString()).collect(Collectors.toSet());
    }

    @Test
    void formRequiresTheItemsOfPage3() {
        EmployeeRequest empty = new EmployeeRequest(null, null, null, null, null, null, null, null, null, null, null);
        assertThat(invalid(validator.validate(empty))).containsExactlyInAnyOrder("firstName", "lastName", "email",
                "hireDate", "jobId", "salary", "departmentId");
    }

    @Test
    void formKeepsWhitespaceAndTreatsEmptyTextAsNull() {
        EmployeeRequest r = new EmployeeRequest(" Ann ", "", " a@b ", "", LocalDate.EPOCH, "IT_PROG", BigDecimal.ONE,
                null, null, 60, null);
        assertThat(r.firstName()).isEqualTo(" Ann ");
        assertThat(r.email()).isEqualTo(" a@b ");
        assertThat(r.lastName()).isNull();
        assertThat(r.phoneNumber()).isNull();
        assertThat(invalid(validator.validate(r))).containsExactly("lastName");
    }

    @Test
    void formEnforcesMaximumLengthsButNoEmailFormat() {
        EmployeeRequest r = new EmployeeRequest("x".repeat(21), "x".repeat(26), "not an email", "1".repeat(21),
                LocalDate.EPOCH, "IT_PROG", BigDecimal.ONE, null, null, 60, null);
        assertThat(invalid(validator.validate(r))).containsExactlyInAnyOrder("firstName", "lastName", "phoneNumber");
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
