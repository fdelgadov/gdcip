package com.example.gd_cip_be.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import com.example.gd_cip_be.entity.AuthEvent;
import com.example.gd_cip_be.entity.repository.AuthEventRepository;

@Service 
public class AuthAuditWriter {
  @Autowired private AuthEventRepository aer;

  @Transactional(propagation = Propagation.REQUIRES_NEW)
  public void write(AuthEvent ae) {
    aer.save(ae);
  }
}
