package com.example.gd_cip_be.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "alineacion")
public class Alineacion {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "aliId")
    private Long id;
    
    @Column(name = "aliJugadorId")
    private Long jugadorId;
    
    @Column(name = "aliPosicion")
    private String posicion;
    
    @Column(name = "aliPartidoId")
    private Long partidoId;
    
    @Column(name = "aliEquipoId")
    private Long equipoId;
    
    @Column(name = "aliNumeroCamiseta")
    private Integer numeroCamiseta;
}
