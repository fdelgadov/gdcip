package com.example.gd_cip_be.controller.api;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.gd_cip_be.entity.User;
import com.example.gd_cip_be.entity.repository.UserRepository;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
	@Autowired private AuthenticationManager authManager;
	@Autowired private UserRepository ur;
	@Autowired private PasswordEncoder pe;
	
	@PostMapping("/register")
	public String register(@RequestBody User user) {
		user.setPassword(pe.encode(user.getPassword()));
		ur.save(user);
		return "Register success";
	}
	
	@PostMapping("/login")
	public String login(@RequestBody User user) {
		Authentication auth = authManager.authenticate(
			new UsernamePasswordAuthenticationToken(user.getUsername(), user.getPassword())
		);
		
		if(auth.isAuthenticated()) {
			return "Login success";
		}
		
		return "Login failed";
	}
}
