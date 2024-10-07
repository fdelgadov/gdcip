package com.example.gd_cip_be.dto;

import com.example.gd_cip_be.entity.Equipo;

import lombok.Data;

@Data
public class PartidoCabDTO {

    private Long Id;  
    private Long faseId;     
    private Equipo equipo1;   
    private Equipo equipo2;   
    private String fecha;   
    private String tipoResultado;   
    private Integer marcadorEquipo1;
    private Integer marcadorEquipo2;
    private Long mejorJugadorId;
    private Long mejorPorteroId;
    
    public PartidoCabDTO(
            Long id,
            Long faseId,
            Equipo equipo1,
            Equipo equipo2,
            String fecha,
            String tipoResultado,
            Integer marcadorEquipo1,
            Integer marcadorEquipo2,
            Long mejorJugadorId,
            Long mejorPorteroId
    ) {
        super();
        Id = id;
        this.faseId = faseId;
        this.equipo1 = equipo1;
        this.equipo2 = equipo2;
        this.fecha = fecha;
        this.tipoResultado = tipoResultado;
        this.marcadorEquipo1 = marcadorEquipo1;
        this.marcadorEquipo2 = marcadorEquipo2;
        this.mejorJugadorId = mejorJugadorId;
        this.mejorPorteroId = mejorPorteroId;
    }
}
