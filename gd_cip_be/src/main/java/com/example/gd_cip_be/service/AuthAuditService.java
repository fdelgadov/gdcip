package com.example.gd_cip_be.service;

import java.time.Instant;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import com.example.gd_cip_be.entity.AuthEvent;
import com.example.gd_cip_be.entity.AuthEvent.AuthEventType;
import com.example.gd_cip_be.entity.repository.AuthEventRepository;

@Service 
public class AuthAuditService {
  private static final Logger log = LoggerFactory.getLogger(AuthAuditService.class);
  @Autowired private AuthEventRepository aer;

  @Transactional(propagation = Propagation.REQUIRES_NEW)
  public void record(AuthEventType eventType, String sessionId, Long userId, String ip, String userAgent, String detail){
    AuthEvent e = new AuthEvent();
    e.setEventType(eventType);
    e.setSessionId(sessionId);
    e.setUserId(userId);
    e.setIp(ip);
    e.setUserAgent(userAgent);
    e.setDetail(detail);
    e.setAt(Instant.now());
    aer.save(e);

    log.info("AUTH event={} session={} user={} ip={} detail={}", eventType.name(), sessionId, userId, ip, detail);
  }
}
