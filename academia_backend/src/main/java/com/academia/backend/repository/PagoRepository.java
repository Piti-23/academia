package com.academia.backend.repository;

import com.academia.backend.entity.Pago;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PagoRepository extends JpaRepository<Pago, Long> {

    List<Pago> findByEstudianteId(Long estudianteId);

    List<Pago> findByEstado(String estado);
}