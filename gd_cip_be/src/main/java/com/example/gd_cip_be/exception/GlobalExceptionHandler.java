package com.example.gd_cip_be.exception;

import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.example.gd_cip_be.enums.UserExceptionCodes;

@RestControllerAdvice
public class GlobalExceptionHandler {

  private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

  @ExceptionHandler(ApiException.class)
  public ResponseEntity<?> handleApi(ApiException e){
    return ResponseEntity.status(e.getStatus())
      .body(Map.of("message", e.getMessage(), "code", e.getCode()));
  }

  @ExceptionHandler(InvalidTokenException.class)
  public ResponseEntity<?> handleInvalidToken(InvalidTokenException e){
    return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
      .body(Map.of("message", e.getMessage()));
  }

  @ExceptionHandler(AccessDeniedException.class)
  public ResponseEntity<?> handleAccessDenied(AccessDeniedException ex){
    return ResponseEntity.status(HttpStatus.FORBIDDEN)
      .body(Map.of("message", "You do not have permission to perform this operation."));
  }

  @ExceptionHandler(AuthenticationException.class)
  public ResponseEntity<?> handleAuthentication(AuthenticationException e){
    return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
      .body(Map.of("message", "Invalid credentials"));
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<?> handleValidation(MethodArgumentNotValidException e) {
    FieldError first = e.getBindingResult().getFieldError();
    String message = first == null
        ? "Invalid request"
        : first.getField() + ": " + first.getDefaultMessage();
    return ResponseEntity.badRequest()
        .body(Map.of("code", UserExceptionCodes.VALIDATION.name(), "message", message));
  }

  @ExceptionHandler(DataIntegrityViolationException.class)
  public ResponseEntity<?> handleIntegrity(DataIntegrityViolationException e) {
    log.warn("Integrity violation during save", e);
    return ResponseEntity.status(HttpStatus.CONFLICT)
        .body(Map.of("code", UserExceptionCodes.CONFLICT.name(), "message", "The value already exists"));
  }

  @ExceptionHandler(RuntimeException.class)
  public ResponseEntity<?> handleUnexpected(RuntimeException ex){
    log.error("An unexpected error occurred", ex);
    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
      .body(Map.of("message", "500 Internal server error"));
  }
}
