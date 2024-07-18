package com.example.gd_cip_be.controller.api;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.gd_cip_be.entity.Partido;
import com.example.gd_cip_be.service.PartidoService;

@RestController
@RequestMapping(path = "partido")
public class PartidoController {

    @Autowired
    PartidoService ps;
    
    @GetMapping(path = "/fase/{id}")
    public List<Partido> getByFaseId(@PathVariable("id") Long id){
        return ps.getByFaseId(id);
    }
}
