package com.example.gd_cip_be.dto;

import java.util.List;

import com.example.gd_cip_be.entity.Alineacion;

import lombok.Data;

@Data
public class PartidoVoleyDetDTO {
    private List<Alineacion> alineacion;
}
