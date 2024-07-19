package com.example.gd_cip_be.entity.eCrearCamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "campeonato_unico")
public class Campeonato {
    @Id
    @Column(name = "camUniId", nullable = false)
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long idCamp;

    @Column(name = "camUniTitulo", length = 150)
    private String nombreCamp;

    @ManyToOne
    @JoinColumn(name = "tipo_campeonato_idTC")
    private TipoCampeonato tipoCampeonato;

    //Getters y setters
    public Long getIdCamp() {
        return idCamp;
    }

    public void setIdCamp(Long idCamp) {
        this.idCamp = idCamp;
    }

    public String getNombreCamp() {
        return nombreCamp;
    }

    public void setNombreCamp(String nombreCamp) {
        this.nombreCamp = nombreCamp;
    }

    public TipoCampeonato getTipoCampeonato() {
        return tipoCampeonato;
    }

    public void setTipoCampeonato(TipoCampeonato tipoCampeonato) {
        this.tipoCampeonato = tipoCampeonato;
    }
}