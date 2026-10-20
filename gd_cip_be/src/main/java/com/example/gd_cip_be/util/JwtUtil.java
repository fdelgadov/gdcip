package com.example.gd_cip_be.util;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import com.example.gd_cip_be.service.RefreshTokenService;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;

@Component
public class JwtUtil {
	private String SECRET = "SECRETTTSECRETTTSECRETTTSECRETTT";
	private SecretKey key = Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));
	public static final long ACCESS_TOKEN_DURATION_MS = 1000*60*7; //7 MIN
  public static final String COOKIE_REFRESH_TOKEN = "refreshToken";
	
	public String generateToken(String username) {
		return Jwts.builder()
				.subject(username)
				.issuedAt(new Date())
				.expiration(new Date(System.currentTimeMillis()+ACCESS_TOKEN_DURATION_MS))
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

	public ResponseCookie clearRefreshCookie(){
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

  public String getCookieValue(HttpServletRequest request, String name){
    Cookie[] cookies = request.getCookies();
    if(cookies == null) return null;

    for(Cookie c: cookies){
      if(name.equals(c.getName())) return c.getValue();
    }

    return null;
  }
	
	private boolean isTokenExpired(String token) {
		return getClaims(token).getExpiration().before(new Date());
	}

}
