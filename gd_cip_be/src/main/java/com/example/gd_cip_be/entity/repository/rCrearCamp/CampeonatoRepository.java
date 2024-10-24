package com.example.gd_cip_be.entity.repository.rCrearCamp;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.gd_cip_be.entity.eCrearCamp.Campeonato;

import org.springframework.data.rest.core.annotation.RepositoryRestResource;

@RepositoryRestResource(collectionResourceRel = "campeonato", path = "campeonato")
public interface CampeonatoRepository extends JpaRepository<Campeonato, Long> {

}