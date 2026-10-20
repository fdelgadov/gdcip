package com.example.gd_cip_be.service;

import java.time.Instant;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.gd_cip_be.entity.RefreshToken;
import com.example.gd_cip_be.entity.repository.RefreshTokenRepository;
import com.example.gd_cip_be.exception.InvalidTokenException;

@Service
public class RefreshTokenService {
	@Autowired
	RefreshTokenRepository rtr;
	
	public static final long REFRESH_TOKEN_DURATION_SEC = 60*60*24*7; //7 DAYS
	//public static final long REFRESH_TOKEN_DURATION_SEC = 60*7; //7 MIN
	
	@Transactional
	public RefreshToken createRefreshToken(String username) {
		return rtr.findByUsername(username)
			.map(existingToken -> {
				existingToken.setToken(UUID.randomUUID().toString());
				existingToken.setExpiryDate(Instant.now().plusSeconds(REFRESH_TOKEN_DURATION_SEC));
				return existingToken;
			})
			.orElseGet(() -> {
				RefreshToken rt = new RefreshToken();
				rt.setUsername(username);
				rt.setToken(UUID.randomUUID().toString());
				rt.setExpiryDate(Instant.now().plusSeconds(REFRESH_TOKEN_DURATION_SEC));
				rt.setRevoked(false);
				
				return rtr.save(rt);
			});		
	}
	
	public RefreshToken verifyExpiration(RefreshToken token) {
		if(token.getExpiryDate().isBefore(Instant.now())) {
			rtr.delete(token);
			throw new InvalidTokenException("Refresh token was expired");
		}
		
		return token;
	}
	
	@Transactional
	public RefreshToken rotateRefreshToken(String token) {
		RefreshToken oldToken = rtr.findByToken(token)
			.orElseThrow(() -> new InvalidTokenException("Refresh token not found"));
		
		verifyExpiration(oldToken);
		rtr.delete(oldToken);
		
		return createRefreshToken(oldToken.getUsername());
	}

	@Transactional
	public void deleteByToken(String token){
		rtr.findByToken(token).ifPresent(rtr::delete);
	}
}
