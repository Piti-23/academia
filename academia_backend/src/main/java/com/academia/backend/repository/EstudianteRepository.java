package com.academia.backend.repository;

import com.academia.backend.entity.Estudiante;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EstudianteRepository extends JpaRepository<Estudiante, Long> {

    Optional<Estudiante> findByDni(String dni);

    List<Estudiante> findByEstadoTrue();

    List<Estudiante> findByApellidosContainingIgnoreCase(String apellidos);
}