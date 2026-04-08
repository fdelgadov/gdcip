package com.example.gd_cip_be.dto;

public record JwtResponse(
		String accessToken,
		String refreshToken,
		String username,
		String type
) {}
