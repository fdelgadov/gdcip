package com.example.gd_cip_be.service;

import java.util.ArrayList;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.gd_cip_be.entity.Partido;
import com.example.gd_cip_be.entity.repository.PartidoRepository;

@Service
public class PartidoService {
    
    @Autowired
    PartidoRepository pr;
    
    public Partido getById(Long id) {
        return pr.findById(id).orElseThrow(() -> new RuntimeException("Partido con id "+id+" no encontrado."));
    }
    
    public ArrayList<Partido> getByFaseId(Long id) {
        return (ArrayList<Partido>) pr.findByFaseId(id);
    }
}
