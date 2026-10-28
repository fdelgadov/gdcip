package com.example.gd_cip_be.service;

import java.time.Instant;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.gd_cip_be.entity.AuthEvent;
import com.example.gd_cip_be.entity.AuthEvent.AuthEventType;

@Service 
public class AuthAuditService {
  private static final Logger log = LoggerFactory.getLogger(AuthAuditService.class);

  @Autowired private AuthAuditWriter aaw;

  public void record(AuthEventType eventType, String sessionId, Long userId, String ip, String userAgent, String detail){
    AuthEvent e = new AuthEvent();
    e.setEventType(eventType);
    e.setSessionId(cut(sessionId, 64));
    e.setUserId(userId);
    e.setIp(cut(ip, 64));
    e.setUserAgent(cut(userAgent, 512));
    e.setDetail(cut(detail, 1024));
    e.setAt(Instant.now());

    try {
      aaw.write(e);
    } catch (RuntimeException ex) {
      log.error("{}", eventType, ex);
    }

    log.info("AUTH event={} session={} user={} ip={} detail={}", eventType.name(), sessionId, userId, ip, detail);
  }

  private static String cut(String value, int maxCodePoints) {
    if (value == null) return null;
    if (value.codePointCount(0, value.length()) <= maxCodePoints) return value;
    return value.substring(0, value.offsetByCodePoints(0, maxCodePoints));
  }
}
