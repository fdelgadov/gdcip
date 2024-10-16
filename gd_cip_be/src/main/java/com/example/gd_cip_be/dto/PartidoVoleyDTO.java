package com.example.gd_cip_be.dto;

import org.springframework.beans.BeanUtils;

import com.example.gd_cip_be.entity.PartidoVoley;

import lombok.Data;

@Data
public class PartidoVoleyDTO {
    private Long id;
    private String fecha;
    private Integer puntaje11;
    private Integer puntaje12;
    private Integer puntaje21;
    private Integer puntaje22;
    private Integer puntaje31;
    private Integer puntaje32;
    private Integer puntaje41;
    private Integer puntaje42;
    private Integer puntaje51;
    private Integer puntaje52;
    private Long campeonatoId;
    private String equipo1Nombre;
    private String equipo2Nombre;

    public PartidoVoleyDTO(PartidoVoley p, String eq1, String eq2){
        BeanUtils.copyProperties(p, this);
        this.equipo1Nombre = eq1;
        this.equipo2Nombre = eq2;
    }
}
