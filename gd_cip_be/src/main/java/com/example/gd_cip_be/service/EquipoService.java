package com.example.gd_cip_be.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.gd_cip_be.entity.Equipo;
import com.example.gd_cip_be.entity.repository.EquipoRepository;

@Service
public class EquipoService {

    @Autowired
    EquipoRepository er;
    
    public Equipo getById(Long id) {
        return er.findById(id).orElseThrow(() -> new RuntimeException());
    }
}
