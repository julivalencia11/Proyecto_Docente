package com.sistema.docentes.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "aspirantes",
    uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "convocatoria_id"}))
public class Aspirante {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "convocatoria_id", nullable = false)
    private Convocatoria convocatoria;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EstadoAspirante estado = EstadoAspirante.BORRADOR;

    @Column(name = "cv_file_path")
    private String cvFilePath;

    @Column(name = "cv_original_name")
    private String cvOriginalName;

    // ── Scoring fields extracted by AI ────────────────────────
    @Column(name = "experiencia_anios")
    private Integer experienciaAnios = 0;

    @Column(name = "formacion_nivel")
    private Integer formacionNivel = 0;

    @Column(name = "libros")
    private Integer libros = 0;

    @Column(name = "articulos_indexados")
    private Integer articulosIndexados = 0;

    @Column(name = "articulos_no_indexados")
    private Integer articulosNoIndexados = 0;

    @Column(name = "capitulos_libro")
    private Integer capitulosLibro = 0;

    @Column(name = "ponencias_internacionales")
    private Integer ponenciasInternacionales = 0;

    @Column(name = "ponencias_nacionales")
    private Integer ponenciasNacionales = 0;

    @Column(name = "proyectos_investigacion")
    private Integer proyectosInvestigacion = 0;

    @Column(name = "grupos_investigacion")
    private Integer gruposInvestigacion = 0;

    @Column(name = "patentes")
    private Integer patentes = 0;

    @Column(name = "premios_nacionales")
    private Integer premiosNacionales = 0;

    @Column(name = "premios_internacionales")
    private Integer premiosInternacionales = 0;

    @Column(name = "reconocimientos")
    private Integer reconocimientos = 0;

    // ── Computed scores ────────────────────────────────────────
    @Column(name = "puntaje_experiencia")
    private Integer puntajeExperiencia = 0;

    @Column(name = "puntaje_formacion")
    private Integer puntajeFormacion = 0;

    @Column(name = "puntaje_produccion")
    private Integer puntajeProduccion = 0;

    @Column(name = "puntaje_ponencias")
    private Integer puntajePonencias = 0;

    @Column(name = "puntaje_investigacion")
    private Integer puntajeInvestigacion = 0;

    @Column(name = "puntaje_premios")
    private Integer puntajePremios = 0;

    @Column(name = "puntuacion_total")
    private Integer puntuacionTotal = 0;

    // ── AI metadata ────────────────────────────────────────────
    @Column(name = "observaciones_ia", columnDefinition = "TEXT")
    private String observacionesIa;

    @Column(name = "ia_processed")
    private boolean iaProcessed = false;

    @Column(name = "ia_error", columnDefinition = "TEXT")
    private String iaError;

    @Column(name = "finalizada")
    private boolean finalizada = false;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Aspirante() {}

    // ── Getters & Setters ──────────────────────────────────────

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Convocatoria getConvocatoria() { return convocatoria; }
    public void setConvocatoria(Convocatoria convocatoria) { this.convocatoria = convocatoria; }

    public EstadoAspirante getEstado() { return estado; }
    public void setEstado(EstadoAspirante estado) { this.estado = estado; }

    public String getCvFilePath() { return cvFilePath; }
    public void setCvFilePath(String cvFilePath) { this.cvFilePath = cvFilePath; }

    public String getCvOriginalName() { return cvOriginalName; }
    public void setCvOriginalName(String cvOriginalName) { this.cvOriginalName = cvOriginalName; }

    public Integer getExperienciaAnios() { return experienciaAnios; }
    public void setExperienciaAnios(Integer experienciaAnios) { this.experienciaAnios = experienciaAnios; }

    public Integer getFormacionNivel() { return formacionNivel; }
    public void setFormacionNivel(Integer formacionNivel) { this.formacionNivel = formacionNivel; }

    public Integer getLibros() { return libros; }
    public void setLibros(Integer libros) { this.libros = libros; }

    public Integer getArticulosIndexados() { return articulosIndexados; }
    public void setArticulosIndexados(Integer articulosIndexados) { this.articulosIndexados = articulosIndexados; }

    public Integer getArticulosNoIndexados() { return articulosNoIndexados; }
    public void setArticulosNoIndexados(Integer articulosNoIndexados) { this.articulosNoIndexados = articulosNoIndexados; }

    public Integer getCapitulosLibro() { return capitulosLibro; }
    public void setCapitulosLibro(Integer capitulosLibro) { this.capitulosLibro = capitulosLibro; }

    public Integer getPonenciasInternacionales() { return ponenciasInternacionales; }
    public void setPonenciasInternacionales(Integer ponenciasInternacionales) { this.ponenciasInternacionales = ponenciasInternacionales; }

    public Integer getPonenciasNacionales() { return ponenciasNacionales; }
    public void setPonenciasNacionales(Integer ponenciasNacionales) { this.ponenciasNacionales = ponenciasNacionales; }

    public Integer getProyectosInvestigacion() { return proyectosInvestigacion; }
    public void setProyectosInvestigacion(Integer proyectosInvestigacion) { this.proyectosInvestigacion = proyectosInvestigacion; }

    public Integer getGruposInvestigacion() { return gruposInvestigacion; }
    public void setGruposInvestigacion(Integer gruposInvestigacion) { this.gruposInvestigacion = gruposInvestigacion; }

    public Integer getPatentes() { return patentes; }
    public void setPatentes(Integer patentes) { this.patentes = patentes; }

    public Integer getPremiosNacionales() { return premiosNacionales; }
    public void setPremiosNacionales(Integer premiosNacionales) { this.premiosNacionales = premiosNacionales; }

    public Integer getPremiosInternacionales() { return premiosInternacionales; }
    public void setPremiosInternacionales(Integer premiosInternacionales) { this.premiosInternacionales = premiosInternacionales; }

    public Integer getReconocimientos() { return reconocimientos; }
    public void setReconocimientos(Integer reconocimientos) { this.reconocimientos = reconocimientos; }

    public Integer getPuntajeExperiencia() { return puntajeExperiencia; }
    public void setPuntajeExperiencia(Integer puntajeExperiencia) { this.puntajeExperiencia = puntajeExperiencia; }

    public Integer getPuntajeFormacion() { return puntajeFormacion; }
    public void setPuntajeFormacion(Integer puntajeFormacion) { this.puntajeFormacion = puntajeFormacion; }

    public Integer getPuntajeProduccion() { return puntajeProduccion; }
    public void setPuntajeProduccion(Integer puntajeProduccion) { this.puntajeProduccion = puntajeProduccion; }

    public Integer getPuntajePonencias() { return puntajePonencias; }
    public void setPuntajePonencias(Integer puntajePonencias) { this.puntajePonencias = puntajePonencias; }

    public Integer getPuntajeInvestigacion() { return puntajeInvestigacion; }
    public void setPuntajeInvestigacion(Integer puntajeInvestigacion) { this.puntajeInvestigacion = puntajeInvestigacion; }

    public Integer getPuntajePremios() { return puntajePremios; }
    public void setPuntajePremios(Integer puntajePremios) { this.puntajePremios = puntajePremios; }

    public Integer getPuntuacionTotal() { return puntuacionTotal; }
    public void setPuntuacionTotal(Integer puntuacionTotal) { this.puntuacionTotal = puntuacionTotal; }

    public String getObservacionesIa() { return observacionesIa; }
    public void setObservacionesIa(String observacionesIa) { this.observacionesIa = observacionesIa; }

    public boolean isIaProcessed() { return iaProcessed; }
    public void setIaProcessed(boolean iaProcessed) { this.iaProcessed = iaProcessed; }

    public String getIaError() { return iaError; }
    public void setIaError(String iaError) { this.iaError = iaError; }

    public boolean isFinalizada() { return finalizada; }
    public void setFinalizada(boolean finalizada) { this.finalizada = finalizada; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
