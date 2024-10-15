package com.example.gd_cip_be.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "equipo_campeonato_id")
public class EquipoCampeonato {
    @Id
    @Column(name = "equCamEquId")
    private Long equipoId;

    @Id
    @Column(name = "equCamCamUniId")
    private Long campeonatoId;
}
