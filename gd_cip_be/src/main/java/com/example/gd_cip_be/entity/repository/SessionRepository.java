package com.example.gd_cip_be.entity.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.gd_cip_be.entity.Session;

public interface SessionRepository extends JpaRepository<Session, String> {
  Optional<Session> findByTokenHash(String tokenHash);
  List<Session> findAllByUserIdAndRevokedAtIsNull(Long userId);
  Optional<Session> findByIdAndUserId(String id, Long userId);
}
