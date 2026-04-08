package com.example.gd_cip_be.entity;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Data
@Table(name = "refreshToken")
public class RefreshToken {
	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "refId")
    private Long id;

    @Column(name = "refUsername", nullable = false, unique = true)
    private String username;

    @Column(name = "refToken", nullable = false, unique = true)
    private String token;

    @Column(name = "refExpiryDate", nullable = false)
    private Instant expiryDate;
    
    @Column(name = "refRevoked", nullable = false)
    private boolean revoked; 
}
