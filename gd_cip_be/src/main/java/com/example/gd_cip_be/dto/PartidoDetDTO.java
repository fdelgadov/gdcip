package com.example.gd_cip_be.dto;

import java.util.List;

import com.example.gd_cip_be.entity.Gol;

public class PartidoDetDTO {
    private List goles;
    private List tarjetasAmarillas;
    private List tarjetasRojas;
    private List tarjetasAzules;
    private List faltas;
    private List alineacion;
    private List sustituciones;
    private List golesContra;
    private List portero;
    private List jugadasPartido;    
    
    public PartidoDetDTO(
            List goles,
            List tarjetasAmarillas,
            List tarjetasRojas,
            List tarjetasAzules,
            List faltas,
            List alineacion,
            List sustituciones,
            List golesContra,
            List portero,
            List jugadasPartido)
    {
        this.goles = goles;
        this.tarjetasAmarillas = tarjetasAmarillas;
        this.tarjetasRojas = tarjetasRojas;
        this.tarjetasAzules = tarjetasAzules;
        this.faltas = faltas;
        this.alineacion = alineacion;
        this.sustituciones = sustituciones;
        this.golesContra = golesContra;
        this.portero = portero;
        this.jugadasPartido = jugadasPartido;
    }

    public List getGoles() {
        return goles;
    }

    public void setGoles(List goles) {
        this.goles = goles;
    }

    public List getTarjetasAmarillas() {
        return tarjetasAmarillas;
    }

    public void setTarjetasAmarillas(List tarjetasAmarillas) {
        this.tarjetasAmarillas = tarjetasAmarillas;
    }

    public List getTarjetasRojas() {
        return tarjetasRojas;
    }

    public void setTarjetasRojas(List tarjetasRojas) {
        this.tarjetasRojas = tarjetasRojas;
    }

    public List getTarjetasAzules() {
        return tarjetasAzules;
    }

    public void setTarjetasAzules(List tarjetasAzules) {
        this.tarjetasAzules = tarjetasAzules;
    }

    public List getFaltas() {
        return faltas;
    }

    public void setFaltas(List faltas) {
        this.faltas = faltas;
    }

    public List getAlineacion() {
        return alineacion;
    }

    public void setAlineacion(List alineacion) {
        this.alineacion = alineacion;
    }

    public List getSustituciones() {
        return sustituciones;
    }

    public void setSustituciones(List sustituciones) {
        this.sustituciones = sustituciones;
    }

    public List getGolesContra() {
        return golesContra;
    }

    public void setGolesContra(List golesContra) {
        this.golesContra = golesContra;
    }

    public List getPortero() {
        return portero;
    }

    public void setPortero(List portero) {
        this.portero = portero;
    }

    public List getJugadasPartido() {
        return jugadasPartido;
    }

    public void setJugadasPartido(List jugadasPartido) {
        this.jugadasPartido = jugadasPartido;
    }
}
