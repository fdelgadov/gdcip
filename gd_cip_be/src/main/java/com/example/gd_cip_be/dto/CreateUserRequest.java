package com.example.gd_cip_be.dto;

import com.example.gd_cip_be.entity.User.Role;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateUserRequest(
  @NotBlank  @Size (min = 3, max = 50) String username,
  @NotBlank  @Size (min = 8, max = 72) String password,
  Role role
) {}
