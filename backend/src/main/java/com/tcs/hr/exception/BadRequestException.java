package com.tcs.hr.exception;

import org.springframework.http.HttpStatus;

import java.util.List;

/** HTTP 400 raised by application code, optionally with field errors in the validation format. */
public class BadRequestException extends ApiException {

    private final List<ApiError.FieldError> fieldErrors;

    public BadRequestException(String message) {
        this(message, List.of());
    }

    public BadRequestException(String message, List<ApiError.FieldError> fieldErrors) {
        super(HttpStatus.BAD_REQUEST, message);
        this.fieldErrors = List.copyOf(fieldErrors);
    }

    public static BadRequestException field(String field, String message) {
        // ASSUMPTION: A29
        return new BadRequestException("Validation failed", List.of(new ApiError.FieldError(field, message)));
    }

    public List<ApiError.FieldError> getFieldErrors() {
        return fieldErrors;
    }
}
