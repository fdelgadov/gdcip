package com.example.gd_cip_be.dto;

import com.example.gd_cip_be.entity.Equipo;
import com.example.gd_cip_be.entity.Partido;

import lombok.Data;

@Data
public class PartidoCabDTO extends Partido {

    Equipo equipo1;
    Equipo equipo2;

    public PartidoCabDTO(
            Long id,
            Long cameponatoId,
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
        this.setId(id);
        this.setCampeonatoId(cameponatoId);
        this.equipo1 = equipo1;
        this.equipo2 = equipo2;
        this.setFecha(fecha);
        this.setTipoResultado(tipoResultado);
        this.setMarcadorEquipo1(marcadorEquipo1);
        this.setMarcadorEquipo2(marcadorEquipo2);
        this.setMejorJugadorId(mejorJugadorId);
        this.setMejorPorteroId(mejorPorteroId);
        this.setEquipo1Id(equipo1.getId());
        this.setEquipo2Id(equipo2.getId());
    }
}
