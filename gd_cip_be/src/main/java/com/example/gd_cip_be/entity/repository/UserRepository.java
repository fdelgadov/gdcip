package com.example.gd_cip_be.entity.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.gd_cip_be.entity.User;
import com.example.gd_cip_be.entity.User.Role;

public interface UserRepository extends JpaRepository<User, Long> {
	public Optional<User> findByUsername(String username);
  public boolean existsByUsername(String username);
  public long countByRole(Role role);
}
