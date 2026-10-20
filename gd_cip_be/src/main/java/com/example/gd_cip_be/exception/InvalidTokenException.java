package com.example.gd_cip_be.exception;

public class InvalidTokenException extends RuntimeException {
  public InvalidTokenException(String message){
    super(message);
  }
}
