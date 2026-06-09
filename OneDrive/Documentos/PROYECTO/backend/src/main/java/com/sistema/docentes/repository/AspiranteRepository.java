package com.sistema.docentes.repository;

import com.sistema.docentes.model.Aspirante;
import com.sistema.docentes.model.EstadoAspirante;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AspiranteRepository extends JpaRepository<Aspirante, Long> {

    List<Aspirante> findByConvocatoriaId(Long convocatoriaId);

    List<Aspirante> findByUserId(Long userId);

    Optional<Aspirante> findByUserIdAndConvocatoriaId(Long userId, Long convocatoriaId);

    boolean existsByUserIdAndConvocatoriaId(Long userId, Long convocatoriaId);

    @Query("SELECT a FROM Aspirante a WHERE a.convocatoria.id = :convId ORDER BY a.puntuacionTotal DESC")
    List<Aspirante> findRankingByConvocatoria(@Param("convId") Long convId);

    long countByEstado(EstadoAspirante estado);

    @Query("SELECT AVG(a.puntuacionTotal) FROM Aspirante a WHERE a.puntuacionTotal > 0")
    Double findAveragePuntuacion();
}
