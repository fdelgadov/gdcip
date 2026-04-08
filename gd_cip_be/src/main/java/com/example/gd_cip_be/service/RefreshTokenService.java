package com.example.gd_cip_be.service;

import java.time.Instant;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.gd_cip_be.entity.RefreshToken;
import com.example.gd_cip_be.entity.repository.RefreshTokenRepository;

@Service
public class RefreshTokenService {
	@Autowired
	RefreshTokenRepository rtr;
	
	public static final long REFRESH_TOKEN_DURATION_SEC = 60*60*24*7;
	
	public RefreshToken createRefreshToken(String username) {
		rtr.deleteByUsername(username);
		
		RefreshToken rt = new RefreshToken();
		rt.setUsername(username);
		rt.setToken(UUID.randomUUID().toString());
		rt.setExpiryDate(Instant.now().plusSeconds(REFRESH_TOKEN_DURATION_SEC));
		rt.setRevoked(false);
		
		return rtr.save(rt);
	}
	
	public RefreshToken verifyExpiration(RefreshToken token) {
		if(token.getExpiryDate().isBefore(Instant.now())) {
			rtr.delete(token);
			throw new RuntimeException("Refresh token was expired");
		}
		
		return token;
	}
}
