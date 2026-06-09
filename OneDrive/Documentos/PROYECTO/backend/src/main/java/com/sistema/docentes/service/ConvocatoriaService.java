package com.sistema.docentes.service;

import com.sistema.docentes.model.Convocatoria;
import com.sistema.docentes.repository.ConvocatoriaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ConvocatoriaService {

    @Autowired
    private ConvocatoriaRepository convocatoriaRepository;

    public List<Convocatoria> getAll() {
        return convocatoriaRepository.findAll();
    }

    public List<Convocatoria> getActivas() {
        return convocatoriaRepository.findByActivaTrue();
    }

    public Convocatoria getById(Long id) {
        return convocatoriaRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Convocatoria not found"));
    }

    public Convocatoria create(Convocatoria convocatoria) {
        if (convocatoria.getTitulo() == null || convocatoria.getTitulo().isBlank())
            throw new RuntimeException("El título es obligatorio.");
        if (convocatoria.getDescripcion() == null || convocatoria.getDescripcion().isBlank())
            throw new RuntimeException("La descripción es obligatoria.");
        if (convocatoria.getDepartamento() == null || convocatoria.getDepartamento().isBlank())
            throw new RuntimeException("El departamento es obligatorio.");
        if (convocatoria.getFechaCierre() == null)
            throw new RuntimeException("La fecha de cierre es obligatoria.");
        if (convocatoria.getFechaInicio() != null &&
            convocatoria.getFechaCierre().isBefore(convocatoria.getFechaInicio()))
            throw new RuntimeException("La fecha de cierre debe ser posterior a la fecha de inicio.");
        return convocatoriaRepository.save(convocatoria);
    }

    public Convocatoria update(Long id, Convocatoria details) {
        if (details.getTitulo() == null || details.getTitulo().isBlank())
            throw new RuntimeException("El título es obligatorio.");
        if (details.getDescripcion() == null || details.getDescripcion().isBlank())
            throw new RuntimeException("La descripción es obligatoria.");
        if (details.getDepartamento() == null || details.getDepartamento().isBlank())
            throw new RuntimeException("El departamento es obligatorio.");
        if (details.getFechaCierre() == null)
            throw new RuntimeException("La fecha de cierre es obligatoria.");
        if (details.getFechaInicio() != null &&
            details.getFechaCierre().isBefore(details.getFechaInicio()))
            throw new RuntimeException("La fecha de cierre debe ser posterior a la fecha de inicio.");

        Convocatoria existing = getById(id);
        existing.setTitulo(details.getTitulo());
        existing.setDescripcion(details.getDescripcion());
        existing.setDepartamento(details.getDepartamento());
        existing.setFechaInicio(details.getFechaInicio());
        existing.setFechaCierre(details.getFechaCierre());
        existing.setActiva(details.isActiva());
        existing.setFinalizada(details.isFinalizada());
        if (details.getPuntajeMinimo() != null) existing.setPuntajeMinimo(details.getPuntajeMinimo());
        if (details.getPlazas() != null) existing.setPlazas(details.getPlazas());
        return convocatoriaRepository.save(existing);
    }

    public void delete(Long id) {
        convocatoriaRepository.deleteById(id);
    }

    public long countActivas() {
        return convocatoriaRepository.findByActivaTrue().size();
    }

    public long countAll() {
        return convocatoriaRepository.count();
    }
}
