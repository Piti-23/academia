package com.academia.backend.repository;

import com.academia.backend.entity.Gasto;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;


public interface GastoRepository
        extends JpaRepository<Gasto, Long> {

    List<Gasto> findByFechaBetween(
            LocalDate fechaInicio,
            LocalDate fechaFin
    );

    List<Gasto> findByCategoria(
            String categoria
    );

}