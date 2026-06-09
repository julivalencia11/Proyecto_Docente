package com.sistema.docentes.dto;

public class UpdateAspiranteRequest {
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

    public UpdateAspiranteRequest() {}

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

    public String getObservacionesIa() { return observacionesIa; }
    public void setObservacionesIa(String observacionesIa) { this.observacionesIa = observacionesIa; }
}
