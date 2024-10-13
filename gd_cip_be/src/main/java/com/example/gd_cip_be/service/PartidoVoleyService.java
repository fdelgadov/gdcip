package com.example.gd_cip_be.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.gd_cip_be.entity.PartidoVoley;
import com.example.gd_cip_be.entity.repository.PartidoVoleyRepository;

@Service
public class PartidoVoleyService {
	
	@Autowired
	PartidoVoleyRepository r;
	
	public void deleteById(Long id) {
		r.deleteById(id);
	}
	
	public PartidoVoley save(PartidoVoley o) {
		return r.save(o);
	}
	
	public List<PartidoVoley> findByCampeonatoId(Long id){
		return r.findByCampeonatoId(id);
	}

	public PartidoVoley findById(Long id){
		return r.findById(id).orElseThrow();
	}
}
