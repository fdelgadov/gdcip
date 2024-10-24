package com.example.gd_cip_be.entity.repository.rCrearCamp;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.gd_cip_be.entity.eCrearCamp.Categorias;

import org.springframework.data.rest.core.annotation.RepositoryRestResource;

@RepositoryRestResource(collectionResourceRel = "categorias", path = "categorias")
public interface CategoriasRepository extends JpaRepository<Categorias, Long> {

}