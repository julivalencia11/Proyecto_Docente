package com.sistema.docentes.dto;

import com.sistema.docentes.model.Aspirante;

import java.time.LocalDateTime;
import java.util.Map;

public class AspiranteResponseDTO {
    private Long id;
    private String nombreCompleto;
    private String email;
    private String cedula;
    private String estado;
    private boolean finalizada;
    private boolean iaProcessed;
    private String iaError;
    private String cvFilePath;
    private String cvOriginalName;
    private Long convocatoriaId;
    private String convocatoriaTitulo;
    private String convocatoriaDepartamento;
    private Integer puntuacionTotal;
    private Map<String, Integer> scores;
    // Raw fields
    private Integer experienciaAnios;
    private Integer formacionNivel;
    private Integer libros;
    private Integer articulosIndexados;
    private Integer articulosNoIndexados;
    private Integer capitulosLibro;
    private Integer ponenciasInternacionales;
    private Integer ponenciasNacionales;
    private Integer proyectosInvestigacion;
    private Integer gruposInvestigacion;
    private Integer patentes;
    private Integer premiosNacionales;
    private Integer premiosInternacionales;
    private Integer reconocimientos;
    private String observacionesIa;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public AspiranteResponseDTO() {}

    public static AspiranteResponseDTO from(Aspirante a) {
        AspiranteResponseDTO dto = new AspiranteResponseDTO();
        dto.id = a.getId();
        dto.nombreCompleto = a.getUser().getFullName().trim();
        dto.email = a.getUser().getEmail();
        dto.cedula = a.getUser().getCedula();
        dto.estado = a.getEstado().name();
        dto.finalizada = a.isFinalizada();
        dto.iaProcessed = a.isIaProcessed();
        dto.iaError = a.getIaError();
        dto.cvFilePath = a.getCvFilePath();
        dto.cvOriginalName = a.getCvOriginalName();
        dto.convocatoriaId = a.getConvocatoria().getId();
        dto.convocatoriaTitulo = a.getConvocatoria().getTitulo();
        dto.convocatoriaDepartamento = a.getConvocatoria().getDepartamento();
        dto.puntuacionTotal = a.getPuntuacionTotal();
        dto.scores = Map.of(
            "experiencia", a.getPuntajeExperiencia() != null ? a.getPuntajeExperiencia() : 0,
            "formacion",   a.getPuntajeFormacion()   != null ? a.getPuntajeFormacion()   : 0,
            "produccion",  a.getPuntajeProduccion()  != null ? a.getPuntajeProduccion()  : 0,
            "ponencias",   a.getPuntajePonencias()   != null ? a.getPuntajePonencias()   : 0,
            "investigacion", a.getPuntajeInvestigacion() != null ? a.getPuntajeInvestigacion() : 0,
            "premios",     a.getPuntajePremios()     != null ? a.getPuntajePremios()     : 0
        );
        dto.experienciaAnios        = a.getExperienciaAnios();
        dto.formacionNivel          = a.getFormacionNivel();
        dto.libros                  = a.getLibros();
        dto.articulosIndexados      = a.getArticulosIndexados();
        dto.articulosNoIndexados    = a.getArticulosNoIndexados();
        dto.capitulosLibro          = a.getCapitulosLibro();
        dto.ponenciasInternacionales = a.getPonenciasInternacionales();
        dto.ponenciasNacionales     = a.getPonenciasNacionales();
        dto.proyectosInvestigacion  = a.getProyectosInvestigacion();
        dto.gruposInvestigacion     = a.getGruposInvestigacion();
        dto.patentes                = a.getPatentes();
        dto.premiosNacionales       = a.getPremiosNacionales();
        dto.premiosInternacionales  = a.getPremiosInternacionales();
        dto.reconocimientos         = a.getReconocimientos();
        dto.observacionesIa         = a.getObservacionesIa();
        dto.createdAt               = a.getCreatedAt();
        dto.updatedAt               = a.getUpdatedAt();
        return dto;
    }

    public Long getId() { return id; }
    public String getNombreCompleto() { return nombreCompleto; }
    public String getEmail() { return email; }
    public String getCedula() { return cedula; }
    public String getEstado() { return estado; }
    public boolean isFinalizada() { return finalizada; }
    public boolean isIaProcessed() { return iaProcessed; }
    public String getIaError() { return iaError; }
    public String getCvFilePath() { return cvFilePath; }
    public String getCvOriginalName() { return cvOriginalName; }
    public Long getConvocatoriaId() { return convocatoriaId; }
    public String getConvocatoriaTitulo() { return convocatoriaTitulo; }
    public String getConvocatoriaDepartamento() { return convocatoriaDepartamento; }
    public Integer getPuntuacionTotal() { return puntuacionTotal; }
    public Map<String, Integer> getScores() { return scores; }
    public Integer getExperienciaAnios() { return experienciaAnios; }
    public Integer getFormacionNivel() { return formacionNivel; }
    public Integer getLibros() { return libros; }
    public Integer getArticulosIndexados() { return articulosIndexados; }
    public Integer getArticulosNoIndexados() { return articulosNoIndexados; }
    public Integer getCapitulosLibro() { return capitulosLibro; }
    public Integer getPonenciasInternacionales() { return ponenciasInternacionales; }
    public Integer getPonenciasNacionales() { return ponenciasNacionales; }
    public Integer getProyectosInvestigacion() { return proyectosInvestigacion; }
    public Integer getGruposInvestigacion() { return gruposInvestigacion; }
    public Integer getPatentes() { return patentes; }
    public Integer getPremiosNacionales() { return premiosNacionales; }
    public Integer getPremiosInternacionales() { return premiosInternacionales; }
    public Integer getReconocimientos() { return reconocimientos; }
    public String getObservacionesIa() { return observacionesIa; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
