package com.example.gd_cip_be.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.gd_cip_be.dto.PartidoVoleyDTO;
import com.example.gd_cip_be.dto.PartidoVoleyDetDTO;
import com.example.gd_cip_be.entity.Alineacion;
import com.example.gd_cip_be.entity.Equipo;
import com.example.gd_cip_be.entity.PartidoVoley;
import com.example.gd_cip_be.entity.repository.AlineacionRepository;
import com.example.gd_cip_be.entity.repository.EquipoRepository;
import com.example.gd_cip_be.entity.repository.PartidoVoleyRepository;

@Service
public class PartidoVoleyService {
	
	@Autowired
	PartidoVoleyRepository r;

	@Autowired
	EquipoRepository er;

	@Autowired
	AlineacionRepository ar;
	
	public void deleteById(Long id) {
		r.deleteById(id);
	}
	
	public PartidoVoley save(PartidoVoley o) {
		return r.save(o);
	}
	
	public List<PartidoVoleyDTO> findByCampeonatoId(Long id){
		List<PartidoVoleyDTO> res = new ArrayList<PartidoVoleyDTO>();
		List<PartidoVoley> partidos = r.findByCampeonatoId(id);
		Map<Long, Equipo> equipos = er.findAll()
			.stream()
			.collect(Collectors.toMap(Equipo::getId, (equipo) -> equipo));

		partidos.forEach((t) -> {
			//String eq1 = equipos.get(t.getEquipo1Id()).getNombre();
			String eq1 = Optional.ofNullable(t.getEquipo1Id())
				.map(equipos::get)
				.map(Equipo::getNombre)
				.orElse("Equipo 1");
			//String eq2 = equipos.get(t.getEquipo2Id()).getNombre();
			String eq2 = Optional.ofNullable(t.getEquipo2Id())
				.map(equipos::get)
				.map(Equipo::getNombre)
				.orElse("Equipo 2");
			res.add(new PartidoVoleyDTO(t, eq1, eq2));
		});

		return res;
	}

	public PartidoVoley findById(Long id){
		return r.findById(id).orElseThrow();
	}

	public PartidoVoleyDetDTO savePartidoVoleyDet(PartidoVoleyDetDTO o){
		ar.saveAll(o.getAlineacion());

		return o;
	}

	public void deletePartidoVoleyDet(PartidoVoleyDetDTO o){
		ar.deleteAll(o.getAlineacion());
	}

	public PartidoVoleyDetDTO getPartidoVoleyDet(Long partidoId, Long equipoId){
		PartidoVoleyDetDTO res = new PartidoVoleyDetDTO();

		List<Alineacion> alineacion = ar.findByPartidoIdAndEquipoId(partidoId, equipoId);
		res.setAlineacion(alineacion);

		return res;
	}
}
