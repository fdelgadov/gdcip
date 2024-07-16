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

@Service
public class ClasificacionService {
    
    @Autowired
    ClasificacionDetRepository cdr;
    
    @Autowired
    ClasificacionCabRepository ccr;
    
    public ClasificacionPosDTO getClasificacionPosById(Long id) {
        ClasificacionPosDTO res = null;
        
        ClasificacionCab cabecera = ccr.findById(id)
                .orElseThrow(() -> new RuntimeException("No se encontró cabecera con id "+id+""));
                
        List<ClasificacionDet> detalles =  cdr.findAllByClaDetCabeceraId(id);
        List<ClasificacionPosDetDTO> detalle = ordenarPorCriterio(detalles, null);
        
        res = new ClasificacionPosDTO(cabecera, detalle);
        
        return res;
    }
    
    public List<ClasificacionPosDetDTO> ordenarPorCriterio(List<ClasificacionDet> lista, List criterio){
        List<ClasificacionPosDetDTO> res = new ArrayList<ClasificacionPosDetDTO>();
        if(criterio == null) {
            int i = 1;
            for(ClasificacionDet c: lista) {
                res.add(new ClasificacionPosDetDTO(i, c));
                i += 1;
            }
            
            return res;
        }
        return null;
    }
}
