package com.example.gd_cip_be.util;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import com.example.gd_cip_be.service.RefreshTokenService;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;

@Component
public class JwtUtil {
  @Value("${app.jwt.secret}")
  private String SECRET;
  private SecretKey key;
  public static final long ACCESS_TOKEN_DURATION_MS = 1000 * 60 * 7; // 7 MIN
  public static final String COOKIE_REFRESH_TOKEN = "refreshToken";

  @PostConstruct
  void init() {
    key = Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));
  }

  public String generateToken(String username) {
    return Jwts.builder()
        .subject(username)
        .issuedAt(new Date())
        .expiration(new Date(System.currentTimeMillis() + ACCESS_TOKEN_DURATION_MS))
        .signWith(key)
        .compact();
  }

  public String generateToken(String username, String sessionId, String amr, Instant authTime, String role) {
    return Jwts.builder()
        .subject(username)
        .id(UUID.randomUUID().toString()) //jti
        .claim("sid", sessionId)
        .claim("amr", amr)
        .claim("authTime", authTime.getEpochSecond())
        .claim("role", role)
        .issuedAt(new Date())
        .expiration(new Date(System.currentTimeMillis() + ACCESS_TOKEN_DURATION_MS))
        .signWith(key)
        .compact();
  }

  public ResponseCookie generateRefreshCookie(String refreshToken) {
    return ResponseCookie.from(JwtUtil.COOKIE_REFRESH_TOKEN, refreshToken)
        .path("/api/auth")
        .maxAge(RefreshTokenService.REFRESH_TOKEN_DURATION_SEC)
        .httpOnly(true)
        .sameSite("Strict")
        .build();
  }

  public ResponseCookie clearRefreshCookie() {
    return ResponseCookie.from(JwtUtil.COOKIE_REFRESH_TOKEN, "")
        .path("/api/auth")
        .maxAge(0)
        .httpOnly(true)
        .sameSite("Strict")
        .build();
  }

  public Claims getClaims(String token) {
    return Jwts.parser()
        .verifyWith(key)
        .build()
        .parseSignedClaims(token)
        .getPayload();
  }

  public boolean validateToken(String token, String username) {
    String tokenUsername = getClaims(token).getSubject();

    return (tokenUsername.equals(username) && !isTokenExpired(token));
  }

  private boolean isTokenExpired(String token) {
    return getClaims(token).getExpiration().before(new Date());
  }

}
