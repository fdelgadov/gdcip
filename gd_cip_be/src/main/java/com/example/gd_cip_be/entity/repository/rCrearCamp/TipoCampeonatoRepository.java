package com.example.gd_cip_be.entity.repository.rCrearCamp;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.gd_cip_be.entity.eCrearCamp.TipoCampeonato;
import org.springframework.data.rest.core.annotation.RepositoryRestResource;

@RepositoryRestResource(collectionResourceRel = "tipoCampeonato", path = "tipoCampeonato")
public interface TipoCampeonatoRepository extends JpaRepository<TipoCampeonato, Long> {
}