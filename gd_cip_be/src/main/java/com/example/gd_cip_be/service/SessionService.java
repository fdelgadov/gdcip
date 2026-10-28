package com.example.gd_cip_be.service;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.gd_cip_be.entity.Session;
import com.example.gd_cip_be.entity.repository.SessionRepository;
import com.example.gd_cip_be.exception.InvalidTokenException;
import com.example.gd_cip_be.util.HashUtil;

@Service
@Transactional
public class SessionService {
  @Value("${app.session.idle-days:30}")
  private long idleDays;

  @Value("${app.session.absolute-days:90}")
  private long absoluteDays;
  
  @Autowired SessionRepository sr;

  public record CreatedSession(String rawToken, String sessionId) {}

  public CreatedSession create(Long userId, String amr, String ip, String userAgent){
    String rawToken = UUID.randomUUID().toString();
    String tokenHash = HashUtil.sha256Hex(rawToken);

    Instant now = Instant.now();

    Session s = new Session();
    s.setId(UUID.randomUUID().toString());
    s.setUserId(userId);
    s.setTokenHash(tokenHash);
    s.setUserAgent(userAgent);
    s.setIpLastSeen(ip);
    s.setDeviceLabel(null);
    s.setAuthAmr(amr == null || amr.isBlank() ? "pwd" : amr);
    s.setCreatedAt(now);
    s.setLastUsedAt(now);
    s.setIdleExpiresAt(now.plus(Duration.ofDays(idleDays)));
    s.setAbsoluteExpiresAt(now.plus(Duration.ofDays(absoluteDays)));
    s.setRevokedAt(null);

    sr.save(s);

    return new CreatedSession(rawToken, s.getId());
  }

  @Transactional(noRollbackFor = InvalidTokenException.class)
  public Session validateAndSlide(String rawToken){
    if (rawToken == null || rawToken.isBlank()) throw new InvalidTokenException("No refresh token");

    String tokenHash = HashUtil.sha256Hex(rawToken);
    Session session = sr.findByTokenHash(tokenHash)
      .orElseThrow(() -> new InvalidTokenException("Refresh token not found"));

    Instant now = Instant.now();

    if (session.getRevokedAt() != null) throw new InvalidTokenException("Refresh token revoked");

    if (session.getAbsoluteExpiresAt().isBefore(now)) {
      session.setRevokedAt(now);
      throw new InvalidTokenException("Refresh token expired (absolute)");
    }

    if (session.getIdleExpiresAt().isBefore(now)) {
      session.setRevokedAt(now);
      throw new InvalidTokenException("Refresh token expired (idle)");
    }
      
    //renovar inactividad
    Instant nextIdle = now.plus(Duration.ofDays(idleDays));
    session.setLastUsedAt(now);
    session.setIdleExpiresAt(nextIdle.isAfter(session.getAbsoluteExpiresAt())
      ? session.getAbsoluteExpiresAt()
      : nextIdle
    );
    sr.save(session);

    return session;
  }

  public Optional<Session> revoke(String rawToken){
    if (rawToken == null || rawToken.isBlank()) return Optional.empty();

    String tokenHash = HashUtil.sha256Hex(rawToken);
    return sr.findByTokenHash(tokenHash).map(s -> {
      if (s.getRevokedAt() == null) {
        s.setRevokedAt(Instant.now()); 
      }
      return s;
    });
  }

  public void revokeAll(Long userId){
    Instant now = Instant.now();
    List<Session> s_ = sr.findAllByUserIdAndRevokedAtIsNull(userId);
    for (Session s : s_) s.setRevokedAt(now);
    sr.saveAll(s_);
  }

  public void revokeById(String sessionId, Long userId){
    sr.findByIdAndUserId(sessionId, userId).ifPresent(s -> {
      if (s.getRevokedAt() == null) {
        s.setRevokedAt(Instant.now());
        sr.save(s);
      }
    });
  }

  @Transactional(readOnly = true)
  public List<Session> listActive(Long userId){
    Instant now = Instant.now();
    return sr.findAllByUserIdAndRevokedAtIsNull(userId)
      .stream()
      .filter(s -> s.getIdleExpiresAt().isAfter(now) && s.getAbsoluteExpiresAt().isAfter(now))
      .collect(Collectors.toList());
  }
}
