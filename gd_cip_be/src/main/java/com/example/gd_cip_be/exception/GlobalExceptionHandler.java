package com.example.gd_cip_be.exception;

import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

  private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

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

  @ExceptionHandler(RuntimeException.class)
  public ResponseEntity<?> handleUnexpected(RuntimeException ex){
    log.error("An unexpected error occurred", ex);
    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
      .body(Map.of("message", "500 Internal server error"));
  }
}
