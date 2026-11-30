package com.hrapp.common.error;

import org.springframework.http.HttpStatus;

/** Base of the exceptions that map to a fixed HTTP status. Throw a subclass from services. */
public class ApiException extends RuntimeException {

    private final HttpStatus status;

    public ApiException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
