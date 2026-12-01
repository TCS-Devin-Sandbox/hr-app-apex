package com.hrapp.common.error;

import org.springframework.http.HttpStatus;

/** HTTP 409: lost update, foreign-key conflict, or operation not allowed in the current state. */
public class ConflictException extends ApiException {

    public ConflictException(String message) {
        super(HttpStatus.CONFLICT, message);
    }
}
