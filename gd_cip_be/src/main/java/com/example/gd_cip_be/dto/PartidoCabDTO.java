package com.example.gd_cip_be.dto;

import com.example.gd_cip_be.entity.Equipo;

public class PartidoCabDTO {

    private Long Id;  
    private Long faseId;     
    private Equipo equipo1Id;   
    private Equipo equipo2Id;   
    private String fecha;   
    private String tipoResultado;   
    private Integer marcadorEquipo1;
    private Integer marcadorEquipo2;
    
    public PartidoCabDTO(
            Long id,
            Long faseId,
            Equipo equipo1Id,
            Equipo equipo2Id,
            String fecha,
            String tipoResultado,
            Integer marcadorEquipo1,
            Integer marcadorEquipo2
    ){
        super();
        Id = id;
        this.faseId = faseId;
        this.equipo1Id = equipo1Id;
        this.equipo2Id = equipo2Id;
        this.fecha = fecha;
        this.tipoResultado = tipoResultado;
        this.marcadorEquipo1 = marcadorEquipo1;
        this.marcadorEquipo2 = marcadorEquipo2;
    }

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

    public Equipo getEquipo1Id() {
        return equipo1Id;
    }

    public void setEquipo1Id(Equipo equipo1Id) {
        this.equipo1Id = equipo1Id;
    }

    public Equipo getEquipo2Id() {
        return equipo2Id;
    }

    public void setEquipo2Id(Equipo equipo2Id) {
        this.equipo2Id = equipo2Id;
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

    public Integer getMarcadorEquipo1() {
        return marcadorEquipo1;
    }

    public void setMarcadorEquipo1(Integer marcadorEquipo1) {
        this.marcadorEquipo1 = marcadorEquipo1;
    }

    public Integer getMarcadorEquipo2() {
        return marcadorEquipo2;
    }

    public void setMarcadorEquipo2(Integer marcadorEquipo2) {
        this.marcadorEquipo2 = marcadorEquipo2;
    }
}
