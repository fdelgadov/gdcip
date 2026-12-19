package com.example.gd_cip_be.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.lang.NonNull;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.gd_cip_be.dto.CreateUserRequest;
import com.example.gd_cip_be.dto.UpdateUserRequest;
import com.example.gd_cip_be.dto.UserResponse;
import com.example.gd_cip_be.entity.User;
import com.example.gd_cip_be.entity.User.Role;
import com.example.gd_cip_be.entity.repository.UserRepository;
import com.example.gd_cip_be.enums.UserExceptionCodes;
import com.example.gd_cip_be.exception.ApiException;

@Service
@Transactional
public class UserService {
  @Autowired private UserRepository ur;
  @Autowired private PasswordEncoder pe;
  @Autowired private SessionService ss;

  @Transactional(readOnly = true)
  public List<UserResponse> list() {
    return ur.findAll().stream().map(UserResponse::from).toList();
  }

  public UserResponse create(CreateUserRequest r) {
    String username = r.username().trim();
    if (ur.existsByUsername(username))
      throw new ApiException(HttpStatus.CONFLICT, UserExceptionCodes.USERNAME_TAKEN.name(), "Username already exists");

    User u = new User();
    u.setUsername(username);
    u.setPassword(pe.encode(r.password()));
    u.setRole(r.role() == null ? Role.USER : r.role());
    ur.save(u);

    return UserResponse.from(u);
  }

  public UserResponse update(@NonNull Long id, UpdateUserRequest r, User current) {
    User u = ur.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, UserExceptionCodes.USER_NOT_FOUND.name(), "User not found"));

    // si el usuario quiere cambiar username
    if (r.username() != null && !r.username().isBlank()){
      String username = r.username().trim();
      if (!username.equals(u.getUsername()) && ur.existsByUsername(username))
        throw new ApiException(HttpStatus.CONFLICT, UserExceptionCodes.USERNAME_TAKEN.name(), "Username already exists");
      u.setUsername(username);
    }

    if (r.role() != null && r.role() != u.getRole()) {
      if (u.getRole() == Role.ADMIN && ur.countByRole(Role.ADMIN) <= 1) {
        throw new ApiException(HttpStatus.CONFLICT, UserExceptionCodes.LAST_ADMIN.name(), "The last administrator cannot be demoted");
      }
      u.setRole(r.role());
    }

    if (r.password() != null && !r.password().isBlank()){
      u.setPassword(pe.encode(r.password()));
      ss.revokeAll(u.getId());
    }

    return UserResponse.from(u);
  }

  public void delete(Long id, User current) {
    User u = ur.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, UserExceptionCodes.USER_NOT_FOUND.name(), "User not found"));

    if (u.getId().equals(current.getId()))
      throw new ApiException(HttpStatus.CONFLICT, UserExceptionCodes.SELF_DELETE.name(), "You cannot delete your own user account");

    if (u.getRole() == Role.ADMIN && ur.countByRole(Role.ADMIN) <= 1)
      throw new ApiException(HttpStatus.CONFLICT, UserExceptionCodes.LAST_ADMIN.name(), "The last administrator cannot be deleted");

    ss.revokeAll(u.getId());
    ur.delete(u);
  }
}
