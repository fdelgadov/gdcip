package com.example.gd_cip_be.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.gd_cip_be.dto.ClasificacionPosDTO;
import com.example.gd_cip_be.dto.ClasificacionPosDetDTO;
import com.example.gd_cip_be.dto.PartidoCabDTO;
import com.example.gd_cip_be.dto.PartidoDetDTO;
import com.example.gd_cip_be.entity.ClasificacionCab;
import com.example.gd_cip_be.entity.ClasificacionDet;
import com.example.gd_cip_be.entity.Equipo;
import com.example.gd_cip_be.entity.repository.ClasificacionCabRepository;
import com.example.gd_cip_be.entity.repository.ClasificacionDetRepository;
import com.example.gd_cip_be.enums.Criterio;

@Service
public class ClasificacionService {
    
    @Autowired
    ClasificacionDetRepository cdr;
    
    @Autowired
    ClasificacionCabRepository ccr;
    
    @Autowired
    PartidoService ps;
    
    @Autowired
    EquipoService es;
    
    List<Criterio> criterios;
    
    public ClasificacionService() {
        criterios = new ArrayList<Criterio>();
                
        criterios.add(Criterio.PUNTOS);
        criterios.add(Criterio.VICTORIAS);
        criterios.add(Criterio.DIFERENCIA_PUNTOS);
        criterios.add(Criterio.GOLES_FAVOR);
        criterios.add(Criterio.GOLES_CONTRA);
        criterios.add(Criterio.APROVECHAMIENTO);
    }
    
    public ClasificacionPosDTO getClasificacionPosById(Long id) {
        ClasificacionPosDTO res = null;
        
        ClasificacionCab cabecera = ccr.findById(id)
                .orElseThrow(() -> new RuntimeException("No se encontró cabecera con id "+id+""));
                
        //Lectura de base de datos de datos de prueba, ya no se usa porque la tabla de genera segun
        //el resultado de los partidos
        //List<ClasificacionDet> detalles =  cdr.findAllByClaDetCabeceraId(id);

        List<ClasificacionDet> detalles = new ArrayList<ClasificacionDet>();
        
        ArrayList<Long> equiposIds = new ArrayList<Long>();
        for(PartidoCabDTO p: ps.getByCampeonatoId(id)) {
            if(!p.getTipoResultado().contentEquals("REALIZADO"))
                continue;
            long equipoIdAux = p.getEquipo1().getId();
            if(!equiposIds.contains(equipoIdAux))
                equiposIds.add(equipoIdAux);
            
            equipoIdAux = p.getEquipo2().getId();
            if(!equiposIds.contains(equipoIdAux))
                equiposIds.add(equipoIdAux);
        }
        
        for(Long equipoId: equiposIds)
            detalles.add(construirClaEquipo(equipoId, id));
        
        detalles = ordenarPorCriterioRecursivo(detalles, 0);
        
        List<ClasificacionPosDetDTO> detalle = ordenarPorCriterio(detalles);
        
        res = new ClasificacionPosDTO(cabecera, detalle);
        
        return res;
    }
    
    public ClasificacionDet construirClaEquipo(Long equipoId, Long cabeceraId){
        ClasificacionDet res = new ClasificacionDet();
        res.setClaDetCabeceraId(cabeceraId);
        res.setClaDetEquipoId(equipoId);
        
        List<PartidoCabDTO> partidos = ps.getByCampeonatoId(cabeceraId);
        if(partidos.size() == 0) return res;
        
        for(PartidoCabDTO p: partidos) {
            if(!p.getTipoResultado().contentEquals("REALIZADO"))
                continue;
            
            PartidoDetDTO partidoDetalle = ps.getByPartidoEquipoId(p.getId(), equipoId);
            
            int a, b, g=0, e=0, pe=0;
            if(p.getEquipo1().getId() == equipoId) {
                a = p.getMarcadorEquipo1();
                b = p.getMarcadorEquipo2();
            }
            else if(p.getEquipo2().getId() == equipoId) {
                b = p.getMarcadorEquipo1();
                a = p.getMarcadorEquipo2();
            }
            else continue;
            
            if(a > b) g+=1;
            else if (a < b) pe+=1;
            else e+=1;
            
            res.setClaDetJuegos(res.getClaDetJuegos()+1);
            res.setClaDetGanados(res.getClaDetGanados()+g);
            res.setClaDetEmpates(res.getClaDetEmpates()+e);
            res.setClaDetPerdidos(res.getClaDetPerdidos()+pe);
            res.setClaDetGolesFavor(res.getClaDetGolesFavor()+partidoDetalle.getGoles().size());
            res.setClaDetGolesContra(res.getClaDetGolesContra()+partidoDetalle.getGolesContra().size());
            res.setClaDetDiferenciaPuntos(res.getClaDetGolesFavor()-res.getClaDetGolesContra());
        }
        
        res.setClaDetPuntos(res.getClaDetGanados()*3+res.getClaDetEmpates());
        
        return res;
    }
    
    public List<ClasificacionPosDetDTO> ordenarPorCriterio(List<ClasificacionDet> lista){
        List<ClasificacionPosDetDTO> res = new ArrayList<ClasificacionPosDetDTO>();
        
        int j = 1;
        for(int i=lista.size()-1; i>=0; i--) {
            res.add(new ClasificacionPosDetDTO(j, lista.get(i)));
            j++;
        }
        
        return res;
    }
    
    /*
    ordenarPorCriterioRecursivo(lista, criterio): Lista
        res: Array
        aux: Array
        
        estado: SIN_COPIA
        
        for i in (0, lista.size-1):
            x = lista[i]
            if SIN_COPIA:
                if x == lista[i+1]:
                    aux.add(x)
                    estado = EN_COPIA
                else:
                    res.add(x)

            if EN_COPIA:
                if x == lista[i-1]:
                    aux.add(x)
                else:
                    aux = ordenarPorCriterioRecursivo(aux, criterio+1)
                    
                    for j in aux:
                        res.add(j)
                        
                    aux = Array
                    res.add(x)
                    estado = SIN_COPIA
                    
        if SIN_COPIA:
            res.add(lista[-1])
        else:
            if lista[-1] == lista[-2]:
                aux.add(lista[-1])
                aux = ordenarPorCriterioRecursivo(aux, criterio+1)
                for j in aux:
                    res.add(j)
            else:
                aux = ordenarPorCriterioRecursivo(aux, criterio+1)
                for j in aux:
                    res.add(j)
                res.add(lista[-1])
                
        return res;
     */
    public List<ClasificacionDet> ordenarPorCriterioRecursivo(List<ClasificacionDet> lista, int idxCriterio){
        Criterio criterio = criterios.get(idxCriterio);
        
        List<ClasificacionDet> ordenado = new ArrayList<ClasificacionDet>(lista);
        ordenado.sort((o1, o2) -> {
            Integer a = o1.getValueByCriterio(criterio);
            Integer b = o2.getValueByCriterio(criterio);
            
            return a.compareTo(b);
        });
        List<ClasificacionDet> res = new ArrayList<ClasificacionDet>();
        List<ClasificacionDet> aux = new ArrayList<ClasificacionDet>();
        
        boolean enCopia = false;
        
        for(int i=0; i<ordenado.size()-1; i++) {
            int value = ordenado.get(i).getValueByCriterio(criterio);
            
            if(!enCopia) {
                if(value == ordenado.get(i+1).getValueByCriterio(criterio)) {
                    aux.add(ordenado.get(i));
                    enCopia = true;
                }
                else {
                    res.add(ordenado.get(i));
                }
            }
            else {
                if(value == ordenado.get(i-1).getValueByCriterio(criterio)) {
                    aux.add(ordenado.get(i));
                }
                else {
                    aux = ordenarPorCriterioRecursivo(aux, idxCriterio+1);
                    
                    for(ClasificacionDet c: aux) {
                        res.add(c);
                    }
                    
                    aux = new ArrayList<ClasificacionDet>(); 
                    res.add(ordenado.get(i));
                    enCopia = false;
                }
            }
        }
        
        if(ordenado.isEmpty()) return ordenado;
        
        if(!enCopia) {
            res.add(ordenado.getLast());
        }
        else {
            if(ordenado.getLast() == ordenado.get(ordenado.size()-2)) {
                aux.add(ordenado.getLast());
                aux = ordenarPorCriterioRecursivo(aux, idxCriterio+1);
                
                for(ClasificacionDet c: aux) {
                    res.add(c);
                }
            }
            else {
                aux = ordenarPorCriterioRecursivo(aux, idxCriterio+1);
                
                for(ClasificacionDet c: aux) {
                    res.add(c);
                }
                
                res.add(ordenado.getLast());
            }
        }
        
        return res;
    }

    //Creacion de cabecera de clasificacion, se genera junto al Campeonato
    public ClasificacionCab saveClasificacionCab(ClasificacionCab o){
        return ccr.save(o);
    }
}
