package com.example.gd_cip_be.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.Id;

@Entity
@Table(name = "partido")
public class Partido {
    
    @Id
    @Column(name = "parId", nullable = false)
    private Long Id;
    
    @Column(name = "parFaseId")
    private Long faseId;
    
    @Column(name = "parEquipoId1")
    private Long equipoId1;
    
    @Column(name = "parEquipoId2")
    private Long equipoId2;
    
    @Column(name = "parFecha")
    private String fecha;
    
    @Column(name = "parTipoResultado")
    private String tipoResultado;

    public Long getId() {
        return Id;
    }

    public void setId(Long id) {
        Id = id;
    }

    public Long getFaseId() {
        return faseId;
    }

    public void setFaseId(Long faseId) {
        this.faseId = faseId;
    }

    public Long getEquipoId1() {
        return equipoId1;
    }

    public void setEquipoId1(Long equipoId1) {
        this.equipoId1 = equipoId1;
    }

    public Long getEquipoId2() {
        return equipoId2;
    }

    public void setEquipoId2(Long equipoId2) {
        this.equipoId2 = equipoId2;
    }

    public String getFecha() {
        return fecha;
    }

    public void setFecha(String fecha) {
        this.fecha = fecha;
    }

    public String getTipoResultado() {
        return tipoResultado;
    }

    public void setTipoResultado(String tipoResultado) {
        this.tipoResultado = tipoResultado;
    }
}
