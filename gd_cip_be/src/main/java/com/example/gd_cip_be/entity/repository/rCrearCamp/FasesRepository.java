package com.example.gd_cip_be.entity.repository.rCrearCamp;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.gd_cip_be.entity.eCrearCamp.Fases;
import org.springframework.data.rest.core.annotation.RepositoryRestResource;

@RepositoryRestResource(collectionResourceRel = "fases", path = "fases")
public interface FasesRepository extends JpaRepository<Fases, Long> {
}