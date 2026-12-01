package com.tcs.hr.exception;

import org.springframework.http.HttpStatus;

/** HTTP 404: unknown id. */
public class NotFoundException extends ApiException {

    public NotFoundException(String message) {
        super(HttpStatus.NOT_FOUND, message);
    }

    public static NotFoundException of(String resource, Object id) {
        // ASSUMPTION: A29
        return new NotFoundException(resource + " " + id + " not found");
    }
}
