package com.example.gd_cip_be.entity;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Entity 
@Data
@Table(name = "sessions")
public class Session {
  @Id
  @Column(name = "sesId")
  private String id;  //UUID

  @Column(name = "sesUserId", nullable = false)
  private Long userId;

  @Column(name = "sesTokenHash", nullable = false, unique = true)
  private String tokenHash;

  @Column(name = "sesDeviceLabel")
  private String deviceLabel;

  @Column(name = "sesUserAgent")
  private String userAgent;

  @Column(name = "sesIpLastSeen")
  private String ipLastSeen;

  @Column(name = "sesCreatedAt", nullable = false)
  private Instant createdAt;

  @Column(name = "sesLastUsedAt", nullable = false)
  private Instant lastUsedAt;

  @Column(name = "sesIdleExpiresAt", nullable = false)
  private Instant idleExpiresAt;

  @Column(name = "sesAbsoluteExpiresAt", nullable = false)
  private Instant absoluteExpiresAt;

  @Column(name = "sesRevokedAt")
  private Instant revokedAt;  //NULL = active

  @Column(name = "sesAuthAmr", nullable = false)
  private String authAmtr;  //pwd | mfa | oauth_google |...
}
