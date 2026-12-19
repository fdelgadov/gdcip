package com.example.gd_cip_be.dto;

import com.example.gd_cip_be.entity.User;
import com.example.gd_cip_be.entity.User.Role;

public record UserResponse(
  Long id,
  String username,
  Role role
) {
  public static UserResponse from(User u) {
    return new UserResponse(
      u.getId(),
      u.getUsername(),
      u.getRole()
    );
  }
}
