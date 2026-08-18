package com.academia.backend.repository;

import com.academia.backend.entity.Mensualidad;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MensualidadRepository
        extends JpaRepository<Mensualidad, Long> {

    List<Mensualidad>
    findByEstudianteId(Long estudianteId);

    List<Mensualidad>
    findByEstado(String estado);

    List<Mensualidad>
    findByPeriodo(String periodo);

    Optional<Mensualidad>
    findByEstudianteIdAndPeriodo(
        Long estudianteId,
        String periodo
    );
}