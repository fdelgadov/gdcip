package com.example.gd_cip_be.entity;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Data
@Table(name = "auth_events")
public class AuthEvent {
  public enum AuthEventType{
    LOGIN_OK,
    LOGIN_FAIL,
    REFRESH_OK,
    REFRESH_FAIL,
    LOGOUT,
    LOGOUT_ALL,
    SESSION_REVOKE,
    STEP_UP_OK,
    STEP_UP_FAIL
  }

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  @Column(name = "aeId")
  private Long id;

  @Enumerated(EnumType.STRING)
  @Column(name = "aeEventType", nullable = false, length = 32)
  private AuthEventType eventType;

  @Column(name = "aeSessionId", length = 64)
  private String sessionId;

  @Column(name = "aeUserId")
  private Long userId;

  @Column(name = "aeIp", length = 64)
  private String ip;

  @Column(name = "aeUserAgent", length = 512)
  private String userAgent;

  @Column(name = "aeDetail", length = 1024)
  private String detail;

  @Column(name = "aeAt", nullable = false)
  private Instant at;
}
