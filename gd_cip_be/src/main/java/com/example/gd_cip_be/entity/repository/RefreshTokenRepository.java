package com.example.gd_cip_be.entity.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.gd_cip_be.entity.RefreshToken;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {
	public Optional<RefreshToken> deleteByUsername(String username);
	public Optional<RefreshToken> findByToken(String token);
	public Optional<RefreshToken> findByUsername(String username);
}
