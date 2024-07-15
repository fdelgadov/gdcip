package com.example.gd_cip_be.controller.api;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.gd_cip_be.entity.Clasificacion;
import com.example.gd_cip_be.service.ClasificacionService;

@RestController
@RequestMapping(path = "clasificacion")
public class ClasificacionController {

    @Autowired
    ClasificacionService s;
    
    @GetMapping(path = "/{id}")
    public Clasificacion getById(@PathVariable("id") Long id) {
        return s.getById(id);
    }
}
