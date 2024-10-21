package com.example.gd_cip_be.entity.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.rest.core.annotation.RepositoryRestResource;

import com.example.gd_cip_be.entity.Fase;

@RepositoryRestResource(collectionResourceRel = "fase", path = "fase")
public interface FaseRepository extends JpaRepository<Fase, Long> {

}
