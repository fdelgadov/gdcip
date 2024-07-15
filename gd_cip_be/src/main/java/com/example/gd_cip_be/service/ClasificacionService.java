package com.example.gd_cip_be.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.gd_cip_be.entity.Clasificacion;
import com.example.gd_cip_be.entity.repository.ClasificacionRepository;

@Service
public class ClasificacionService {
    
    @Autowired
    ClasificacionRepository r;
    
    public Clasificacion getById(Long id) {
        return r.findById(id)
            .orElseThrow(() -> new RuntimeException("Clasificacion con ID"+id+"no encontrado."));
    }
}
