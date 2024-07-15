package com.example.gd_cip_be.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "clasificacion")
public class Clasificacion {
    
    @Id
    @Column
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long claId;
    
    @Column
    private Integer claPuntos;
    
    @Column
    private Integer claJueogs;
    
    @Column
    private Integer claGanados;
    
    @Column
    private Integer claEmpates;
    
    @Column
    private Integer claPerdidos;
    
    @Column
    private Integer claGolesFavor;
    
    @Column
    private Integer claGolesContra;
    
    @Column
    private Integer claDiferenciaGoles;
    
    @Column
    private Integer claAprovechamiento;
    
    @Column
    private Integer claPuntosExtra;
    
    @Column
    private Integer claFasId;

    public Long getClaId() {
        return claId;
    }

    public void setClaId(Long claId) {
        this.claId = claId;
    }

    public Integer getClaPuntos() {
        return claPuntos;
    }

    public void setClaPuntos(Integer claPuntos) {
        this.claPuntos = claPuntos;
    }

    public Integer getClaJueogs() {
        return claJueogs;
    }

    public void setClaJueogs(Integer claJueogs) {
        this.claJueogs = claJueogs;
    }

    public Integer getClaGanados() {
        return claGanados;
    }

    public void setClaGanados(Integer claGanados) {
        this.claGanados = claGanados;
    }

    public Integer getClaEmpates() {
        return claEmpates;
    }

    public void setClaEmpates(Integer claEmpates) {
        this.claEmpates = claEmpates;
    }

    public Integer getClaPerdidos() {
        return claPerdidos;
    }

    public void setClaPerdidos(Integer claPerdidos) {
        this.claPerdidos = claPerdidos;
    }

    public Integer getClaGolesFavor() {
        return claGolesFavor;
    }

    public void setClaGolesFavor(Integer claGolesFavor) {
        this.claGolesFavor = claGolesFavor;
    }

    public Integer getClaGolesContra() {
        return claGolesContra;
    }

    public void setClaGolesContra(Integer claGolesContra) {
        this.claGolesContra = claGolesContra;
    }

    public Integer getClaDiferenciaGoles() {
        return claDiferenciaGoles;
    }

    public void setClaDiferenciaGoles(Integer claDiferenciaGoles) {
        this.claDiferenciaGoles = claDiferenciaGoles;
    }

    public Integer getClaAprovechamiento() {
        return claAprovechamiento;
    }

    public void setClaAprovechamiento(Integer claAprovechamiento) {
        this.claAprovechamiento = claAprovechamiento;
    }

    public Integer getClaPuntosExtra() {
        return claPuntosExtra;
    }

    public void setClaPuntosExtra(Integer claPuntosExtra) {
        this.claPuntosExtra = claPuntosExtra;
    }

    public Integer getClaFasId() {
        return claFasId;
    }

    public void setClaFasId(Integer claFasId) {
        this.claFasId = claFasId;
    }
    
}
