package com.example.gd_cip_be.controller.api;

import java.time.Instant;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.gd_cip_be.entity.RefreshToken;
import com.example.gd_cip_be.entity.User;
import com.example.gd_cip_be.entity.repository.UserRepository;
import com.example.gd_cip_be.exception.InvalidTokenException;
import com.example.gd_cip_be.service.RefreshTokenService;
import com.example.gd_cip_be.util.CookieUtil;
import com.example.gd_cip_be.util.JwtUtil;

import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  @Autowired
  private AuthenticationManager authManager;
  @Autowired
  private UserRepository ur;
  @Autowired
  private PasswordEncoder pe;
  @Autowired
  private JwtUtil jwtu;
  @Autowired
  private RefreshTokenService rts;

  @PostMapping("/register")
  public String register(@RequestBody User user) {
    user.setRole(User.Role.USER);
    user.setPassword(pe.encode(user.getPassword()));
    ur.save(user);
    return "Register success";
  }

  @PostMapping("/login")
  public ResponseEntity<?> login(@RequestBody User user, HttpServletResponse response) {
    Authentication auth = authManager.authenticate(
        new UsernamePasswordAuthenticationToken(user.getUsername(), user.getPassword()));

    User u = ur.findByUsername(user.getUsername()).orElseThrow();
    String role = u.getRole() != null ? u.getRole().name() : "USER";
    Instant authTime = Instant.now();

    String accessToken = jwtu.generateToken(user.getUsername(), "legacy", "pwd", authTime, role);

    String refreshToken = rts.createRefreshToken(user.getUsername()).getToken();
    ResponseCookie cookie = jwtu.generateRefreshCookie(refreshToken);

    response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());

    return ResponseEntity.ok(Map.of("accessToken", accessToken));
  }

  @PostMapping("/refresh")
  public ResponseEntity<?> refresh(HttpServletRequest request, HttpServletResponse response) {
    String tokenCookie = CookieUtil.getCookieValue(request, JwtUtil.COOKIE_REFRESH_TOKEN);
    if (tokenCookie == null || tokenCookie.isBlank())
      throw new InvalidTokenException("No refresh token");

    RefreshToken newRefreshToken = rts.rotateRefreshToken(tokenCookie);

    User u = ur.findByUsername(newRefreshToken.getUsername()).orElseThrow();
    String role = u.getRole() != null ? u.getRole().name() : "USER";
    Instant authTime = Instant.now();

    String newAccessToken = jwtu.generateToken(newRefreshToken.getUsername(), "legacy", "pwd", authTime, role);

    ResponseCookie newCookie = jwtu.generateRefreshCookie(newRefreshToken.getToken());

    response.addHeader(HttpHeaders.SET_COOKIE, newCookie.toString());

    return ResponseEntity.ok(Map.of("accessToken", newAccessToken));
  }

  @PostMapping("/logout")
  public ResponseEntity<?> logout(HttpServletRequest request, HttpServletResponse response) {
    String refreshToken = CookieUtil.getCookieValue(request, JwtUtil.COOKIE_REFRESH_TOKEN);
    if (refreshToken != null && !refreshToken.isBlank())
      rts.deleteByToken(refreshToken);

    response.addHeader(HttpHeaders.SET_COOKIE, jwtu.clearRefreshCookie().toString());

    return ResponseEntity.ok(Map.of("message", "Logout successful"));
  }

  @GetMapping("/me")
  public ResponseEntity<?> me(HttpServletRequest rq) {
    String auth = rq.getHeader(HttpHeaders.AUTHORIZATION);
    if (auth == null || !auth.startsWith("Bearer ")) throw new InvalidTokenException("No access token");

    Claims claims = jwtu.getClaims(auth.substring(7));

    return ResponseEntity.ok(Map.of(
      "username", claims.getSubject(),
      "role", claims.get("role", String.class),
      "authTime", claims.get("authTime", Long.class),
      "sid", claims.get("sid", String.class),
      "amr", claims.get("amr", String.class),
      "jti", claims.getId()
    ));
  }
}
