package com.example.gd_cip_be.controller.api;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.example.gd_cip_be.dto.CreateUserRequest;
import com.example.gd_cip_be.dto.UpdateUserRequest;
import com.example.gd_cip_be.dto.UserResponse;
import com.example.gd_cip_be.entity.User;
import com.example.gd_cip_be.service.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/users")
@PreAuthorize("hasRole('ADMIN')")
public class UserAdminController {
  @Autowired private UserService s;

  @GetMapping
  public List<UserResponse> list() { return s.list(); }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public UserResponse create(@Valid @RequestBody CreateUserRequest r) {
    return s.create(r);
  }
  
  @PutMapping ("/{id}")
  public UserResponse update(
    @PathVariable Long id,
    @Valid @RequestBody UpdateUserRequest r,
    @AuthenticationPrincipal User current
  ) {
    return s.update(id, r, current);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(
    @PathVariable Long id,
    @AuthenticationPrincipal User current
  ) {
    s.delete(id, current);
  }
}
