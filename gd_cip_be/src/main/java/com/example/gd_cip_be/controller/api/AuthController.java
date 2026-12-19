package com.example.gd_cip_be.controller.api;

import java.time.Instant;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.gd_cip_be.dto.CreateUserRequest;
import com.example.gd_cip_be.dto.RegisterRequest;
import com.example.gd_cip_be.dto.UserResponse;
import com.example.gd_cip_be.entity.Session;
import com.example.gd_cip_be.entity.User;
import com.example.gd_cip_be.entity.AuthEvent.AuthEventType;
import com.example.gd_cip_be.entity.User.Role;
import com.example.gd_cip_be.entity.repository.UserRepository;
import com.example.gd_cip_be.exception.InvalidTokenException;
import com.example.gd_cip_be.service.AuthAuditService;
import com.example.gd_cip_be.service.SessionService;
import com.example.gd_cip_be.service.UserService;
import com.example.gd_cip_be.service.SessionService.CreatedSession;
import com.example.gd_cip_be.util.CookieUtil;
import com.example.gd_cip_be.util.JwtUtil;

import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  @Autowired private AuthenticationManager authManager;
  @Autowired private UserRepository ur;
  @Autowired private PasswordEncoder pe;
  @Autowired private JwtUtil jwtu;
  @Autowired private SessionService ss;
  @Autowired private AuthAuditService aas;
  @Autowired private UserService us;

  @PostMapping("/register")
  public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest r) {
    UserResponse created = us.create(new CreateUserRequest(r.username(), r.password(), Role.USER));
    return ResponseEntity.status(HttpStatus.CREATED)
      .body(Map.of("message", "Register success"));
  }

  @PostMapping("/login")
  public ResponseEntity<?> login(@RequestBody User user, HttpServletRequest request, HttpServletResponse response) {
    String ip = request.getRemoteAddr();
    String userAgent = request.getHeader("User-Agent");

    try {
      authManager.authenticate(
          new UsernamePasswordAuthenticationToken(user.getUsername(), user.getPassword()));
    } catch (AuthenticationException e){
      aas.record(AuthEventType.LOGIN_FAIL, null, null, ip, userAgent, user.getUsername());
      throw e;
    }


    User u = ur.findByUsername(user.getUsername()).orElseThrow();
    String role = u.getRole() != null ? u.getRole().name() : "USER";
    Instant authTime = Instant.now();

    CreatedSession recordSession = ss.create(u.getId(), "pwd", ip, userAgent);

    String accessToken = jwtu.generateToken(u.getUsername(), recordSession.sessionId(), "pwd", authTime, role);

    ResponseCookie cookie = jwtu.generateRefreshCookie(recordSession.rawToken());
    response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());

    aas.record(AuthEventType.LOGIN_OK, recordSession.sessionId(), u.getId(), ip, userAgent, u.getUsername());

    return ResponseEntity.ok(Map.of("accessToken", accessToken));
  }

  @PostMapping("/refresh")
  public ResponseEntity<?> refresh(HttpServletRequest request, HttpServletResponse response) {
    String tokenCookie = CookieUtil.getCookieValue(request, JwtUtil.COOKIE_REFRESH_TOKEN);
    String ip = request.getRemoteAddr();
    String userAgent = request.getHeader("User-Agent");

    if (tokenCookie == null || tokenCookie.isBlank()) {
      aas.record(AuthEventType.REFRESH_FAIL, null, null, ip, userAgent, "No refresh token");
      throw new InvalidTokenException("No refresh token");
    }

    Session s;
    try {
      s = ss.validateAndSlide(tokenCookie);
    } catch (InvalidTokenException e) {
      aas.record(AuthEventType.REFRESH_FAIL, null, null, ip, userAgent, e.getMessage());
      throw e;
    }

    User u = ur.findById(s.getUserId()).orElse(null);
    if (u == null) {
      ss.revoke(tokenCookie);
      aas.record(AuthEventType.REFRESH_FAIL, s.getId(), s.getUserId(), ip, userAgent, "User not found");
      throw new InvalidTokenException("User not found");
    }

    String role = u.getRole() != null ? u.getRole().name() : "USER";

    String newAccessToken = jwtu.generateToken(u.getUsername(), s.getId(), s.getAuthAmr(), s.getCreatedAt(), role);

    ResponseCookie newCookie = jwtu.generateRefreshCookie(tokenCookie);
    response.addHeader(HttpHeaders.SET_COOKIE, newCookie.toString());

    aas.record(AuthEventType.REFRESH_OK, s.getId(), u.getId(), ip, userAgent, null);

    return ResponseEntity.ok(Map.of("accessToken", newAccessToken));
  }

  @PostMapping("/logout")
  public ResponseEntity<?> logout(HttpServletRequest request, HttpServletResponse response) {
    String refreshToken = CookieUtil.getCookieValue(request, JwtUtil.COOKIE_REFRESH_TOKEN);
    if (refreshToken != null && !refreshToken.isBlank()) {
      ss.revoke(refreshToken).ifPresent(s -> 
        aas.record(
          AuthEventType.LOGOUT,
          s.getId(),
          s.getUserId(),
          request.getRemoteAddr(),
          request.getHeader("User-Agent"),
          null
        )
      );
    }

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
