package com.example.gd_cip_be.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.gd_cip_be.dto.ClasificacionPosDTO;
import com.example.gd_cip_be.dto.ClasificacionPosDetDTO;
import com.example.gd_cip_be.entity.ClasificacionCab;
import com.example.gd_cip_be.entity.ClasificacionDet;
import com.example.gd_cip_be.entity.repository.ClasificacionCabRepository;
import com.example.gd_cip_be.entity.repository.ClasificacionDetRepository;

import enums.Criterio;

@Service
public class ClasificacionService {
    
    @Autowired
    ClasificacionDetRepository cdr;
    
    @Autowired
    ClasificacionCabRepository ccr;
    
    List<Criterio> criterios;
    
    public ClasificacionPosDTO getClasificacionPosById(Long id) {
        ClasificacionPosDTO res = null;
        
        ClasificacionCab cabecera = ccr.findById(id)
                .orElseThrow(() -> new RuntimeException("No se encontró cabecera con id "+id+""));
                
        List<ClasificacionDet> detalles =  cdr.findAllByClaDetCabeceraId(id);
        
        criterios.add(Criterio.PUNTOS);
        criterios.add(Criterio.VICTORIAS);
        criterios.add(Criterio.DIFERENCIA_PUNTOS);
        criterios.add(Criterio.GOLES_FAVOR);
        criterios.add(Criterio.GOLES_CONTRA);
        criterios.add(Criterio.APROVECHAMIENTO);
        
        List<ClasificacionPosDetDTO> detalle = ordenarPorCriterio(detalles, 0);
        
        res = new ClasificacionPosDTO(cabecera, detalle);
        
        return res;
    }
    
    public List<ClasificacionPosDetDTO> ordenarPorCriterio(List<ClasificacionDet> lista, int idxCriterio){
        List<ClasificacionPosDetDTO> res = new ArrayList<ClasificacionPosDetDTO>();
        if(idxCriterio == -1) {
            int i = 1;
            for(ClasificacionDet c: lista) {
                res.add(new ClasificacionPosDetDTO(i, c));
                i += 1;
            }
            
            return res;
        }
        
        lista.sort((o1, o2) -> {
            return  o1.compareTo(o2);
        });
        

        
        return null;
    }
    
    public List<ClasificacionDet> ordenarPorCriterioRecursivo(List<ClasificacionDet> lista, int idxCriterio){
        List<ClasificacionDet> res = new ArrayList<ClasificacionDet>();
        
        List<ClasificacionDet> aux = new ArrayList<ClasificacionDet>();
        int auxNum = 0;
        boolean noNull = false;
        for(int i=0; i<lista.size(); i++) {
            int value = lista.get(i).getValueByCriterio(criterios.get(idxCriterio));
            
            if(!noNull) {
                auxNum = value;
                noNull = true;
                continue;
            }
            if(value == auxNum) {
                res.add(lista.get(i));
            }
            else {
                List<ClasificacionDet> temp = new ArrayList<>(res);
                ordenarPorCriterioRecursivo(temp, idxCriterio+1);
                for(ClasificacionDet c: temp) {
                    res.add(c);
                }
            }
        }
        
        return null;
    }
}
