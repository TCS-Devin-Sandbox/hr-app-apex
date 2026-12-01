package com.tcs.hr.exception;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.ServletWebRequest;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.time.Clock;
import java.util.ArrayList;
import java.util.List;

/**
 * Turns every exception into an {@link ApiError} (DISCOVERY 12.4 "Errors"):
 * 400 validation, 401 not logged in, 403 role, 404 unknown id, 409 conflict.
 * Feature slices throw {@link NotFoundException}, {@link ConflictException} or
 * {@link BadRequestException}; they do not add their own @ControllerAdvice.
 */
// APEX: f101 P7 Approve process error handling (#SQLERRM_TEXT#), export/f101/readable/application/pages/p00007.yaml:4113.
// APEX: f101 P7 Reject process error handling (#SQLERRM_TEXT#), export/f101/readable/application/pages/p00007.yaml:4139.
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);
    // ASSUMPTION: A29
    static final String VALIDATION_FAILED = "Validation failed";
    private final Clock clock;

    public GlobalExceptionHandler(Clock clock) {
        this.clock = clock;
    }

    // APEX: f101 P7 Approve process error handling (#SQLERRM_TEXT#), export/f101/readable/application/pages/p00007.yaml:4113.
    // APEX: f101 P7 Reject process error handling (#SQLERRM_TEXT#), export/f101/readable/application/pages/p00007.yaml:4139.
    @ExceptionHandler(ApiException.class)
    ResponseEntity<Object> handleApi(ApiException ex, HttpServletRequest request) {
        List<ApiError.FieldError> fields = ex instanceof BadRequestException bad ? bad.getFieldErrors() : List.of();
        // ASSUMPTION: A20 (owner decision: pass-through like #SQLERRM_TEXT#)
        return build(ex.getStatus(), ex.getMessage(), request.getRequestURI(), fields);
    }

    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<Object> handleResponseStatus(ResponseStatusException ex, HttpServletRequest request) {
        return build(ex.getStatusCode(), ex.getReason(), request.getRequestURI(), List.of());
    }

    @ExceptionHandler(ConstraintViolationException.class)
    ResponseEntity<Object> handleConstraintViolation(ConstraintViolationException ex, HttpServletRequest request) {
        List<ApiError.FieldError> fields = new ArrayList<>();
        for (ConstraintViolation<?> v : ex.getConstraintViolations()) {
            String path = v.getPropertyPath().toString();
            fields.add(new ApiError.FieldError(path.substring(path.lastIndexOf('.') + 1), v.getMessage()));
        }
        return build(HttpStatus.BAD_REQUEST, VALIDATION_FAILED, request.getRequestURI(), fields);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    ResponseEntity<Object> handleTypeMismatch(MethodArgumentTypeMismatchException ex, HttpServletRequest request) {
        return build(HttpStatus.BAD_REQUEST, VALIDATION_FAILED, request.getRequestURI(),
                // ASSUMPTION: A29
                List.of(new ApiError.FieldError(ex.getName(), "Invalid value")));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<Object> handleDataIntegrity(DataIntegrityViolationException ex, HttpServletRequest request) {
        String field = null;
        for (Throwable cause = ex.getCause(); cause != null; cause = cause.getCause()) {
            if (cause instanceof org.hibernate.exception.ConstraintViolationException violation
                    && "23503".equals(violation.getSQLState())) {
                if (!"DELETE".equals(request.getMethod())) {
                    String name = violation.getConstraintName();
                    field = name == null ? null : switch (name) {
                        case "employees_job_id_fkey", "job_history_job_id_fkey" -> "jobId";
                        case "employees_manager_id_fkey", "departments_manager_id_fkey" -> "managerId";
                        case "employees_department_id_fkey", "job_history_department_id_fkey" -> "departmentId";
                        case "requests_employee_id_fkey", "job_history_employee_id_fkey" -> "employeeId";
                        case "departments_location_id_fkey" -> "locationId";
                        case "locations_country_id_fkey" -> "countryId";
                        case "countries_region_id_fkey" -> "regionId";
                        default -> null;
                    };
                }
                break;
            }
        }
        return build(HttpStatus.BAD_REQUEST, VALIDATION_FAILED, request.getRequestURI(),
                List.of(new ApiError.FieldError(field, VALIDATION_FAILED)));
    }

    @ExceptionHandler(OptimisticLockingFailureException.class)
    ResponseEntity<Object> handleOptimisticLock(OptimisticLockingFailureException ex, HttpServletRequest request) {
        // ASSUMPTION: A27
        return build(HttpStatus.CONFLICT, "Current version of data in database has changed since user initiated update process.",
                request.getRequestURI(), List.of());
    }

    @ExceptionHandler(AccessDeniedException.class)
    ResponseEntity<Object> handleAccessDenied(AccessDeniedException ex, HttpServletRequest request) {
        // ASSUMPTION: A31
        return build(HttpStatus.FORBIDDEN, "Access denied", request.getRequestURI(), List.of());
    }

    @ExceptionHandler(AuthenticationException.class)
    ResponseEntity<Object> handleAuthentication(AuthenticationException ex, HttpServletRequest request) {
        // ASSUMPTION: A31
        return build(HttpStatus.UNAUTHORIZED, "Authentication required", request.getRequestURI(), List.of());
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<Object> handleUnexpected(Exception ex, HttpServletRequest request) {
        log.error("Unhandled exception for {} {}", request.getMethod(), request.getRequestURI(), ex);
        // ASSUMPTION: A29
        return build(HttpStatus.INTERNAL_SERVER_ERROR, "Unexpected error", request.getRequestURI(), List.of());
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex,
            HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        return build(HttpStatus.BAD_REQUEST, VALIDATION_FAILED, path(request), fieldErrors(ex.getBindingResult()));
    }

    @Override
    protected ResponseEntity<Object> handleHandlerMethodValidationException(HandlerMethodValidationException ex,
            HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        List<ApiError.FieldError> fields = new ArrayList<>();
        ex.getAllValidationResults().forEach(result -> result.getResolvableErrors().forEach(error -> {
            String field = error instanceof org.springframework.validation.FieldError fe
                    ? fe.getField() : result.getMethodParameter().getParameterName();
            fields.add(new ApiError.FieldError(field, error.getDefaultMessage()));
        }));
        return build(HttpStatus.BAD_REQUEST, VALIDATION_FAILED, path(request), fields);
    }

    @Override
    protected ResponseEntity<Object> handleHttpMessageNotReadable(HttpMessageNotReadableException ex,
            HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        // ASSUMPTION: A29
        return build(HttpStatus.BAD_REQUEST, "Malformed JSON request", path(request), List.of());
    }

    /** All other Spring MVC exceptions (405, 415, missing parameter, no handler, ...). */
    @Override
    protected ResponseEntity<Object> handleExceptionInternal(Exception ex, Object body, HttpHeaders headers,
            HttpStatusCode status, WebRequest request) {
        // ASSUMPTION: A29
        String message = status.is5xxServerError() ? "Unexpected error" : ex.getMessage();
        if (ex instanceof org.springframework.web.ErrorResponse er && er.getBody().getDetail() != null
                && !status.is5xxServerError()) {
            message = er.getBody().getDetail();
        }
        if (status.is5xxServerError()) {
            log.error("Request failed: {}", path(request), ex);
        }
        ResponseEntity<Object> response = build(status, message, path(request), List.of());
        return ResponseEntity.status(status).headers(headers).body(response.getBody());
    }

    private static List<ApiError.FieldError> fieldErrors(BindingResult result) {
        List<ApiError.FieldError> fields = new ArrayList<>();
        result.getFieldErrors().forEach(e -> fields.add(new ApiError.FieldError(e.getField(), e.getDefaultMessage())));
        result.getGlobalErrors().forEach(e -> fields.add(new ApiError.FieldError(e.getObjectName(), e.getDefaultMessage())));
        return fields;
    }

    private static String path(WebRequest request) {
        return request instanceof ServletWebRequest servlet ? servlet.getRequest().getRequestURI() : "";
    }

    private ResponseEntity<Object> build(HttpStatusCode status, String message, String path,
            List<ApiError.FieldError> fields) {
        if (status.isSameCodeAs(HttpStatus.BAD_REQUEST)) {
            return ResponseEntity.badRequest().body(java.util.Map.of("errors", fields.isEmpty()
                    ? List.of(new ApiError.FieldError(null, message)) : fields));
        }
        HttpStatus resolved = HttpStatus.resolve(status.value());
        // ASSUMPTION: A29
        String error = resolved != null ? resolved.getReasonPhrase() : "Error";
        return ResponseEntity.status(status)
                .body(new ApiError(clock.instant(), status.value(), error, message == null ? error : message, path, fields));
    }
}
