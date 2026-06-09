package com.sistema.docentes.service;

import com.sistema.docentes.model.Aspirante;
import org.springframework.stereotype.Service;

@Service
public class ScoringService {

    // Maximum points per category
    public static final int MAX_EXPERIENCIA  = 30;
    public static final int MAX_FORMACION    = 30;
    public static final int MAX_PRODUCCION   = 25;
    public static final int MAX_PONENCIAS    = 20;
    public static final int MAX_INVESTIGACION = 25;
    public static final int MAX_PREMIOS      = 20;
    public static final int MAX_TOTAL        = 150;

    public void calculateAndApply(Aspirante a) {
        int exp   = calcExperiencia(a);
        int form  = calcFormacion(a);
        int prod  = calcProduccion(a);
        int pon   = calcPonencias(a);
        int inv   = calcInvestigacion(a);
        int prem  = calcPremios(a);

        a.setPuntajeExperiencia(exp);
        a.setPuntajeFormacion(form);
        a.setPuntajeProduccion(prod);
        a.setPuntajePonencias(pon);
        a.setPuntajeInvestigacion(inv);
        a.setPuntajePremios(prem);
        a.setPuntuacionTotal(exp + form + prod + pon + inv + prem);
    }

    private int calcExperiencia(Aspirante a) {
        int anios = safe(a.getExperienciaAnios());
        return Math.min(anios * 6, MAX_EXPERIENCIA);
    }

    private int calcFormacion(Aspirante a) {
        return switch (safe(a.getFormacionNivel())) {
            case 1 -> 5;   // Pregrado / Licenciatura
            case 2 -> 10;  // Especialización
            case 3 -> 15;  // Maestría
            case 4 -> 20;  // Doctorado
            case 5 -> 30;  // Posdoctorado
            default -> 0;
        };
    }

    private int calcProduccion(Aspirante a) {
        int raw = safe(a.getLibros())               * 5
                + safe(a.getArticulosIndexados())   * 3
                + safe(a.getArticulosNoIndexados()) * 2
                + safe(a.getCapitulosLibro())       * 2;
        return Math.min(raw, MAX_PRODUCCION);
    }

    private int calcPonencias(Aspirante a) {
        int raw = safe(a.getPonenciasInternacionales()) * 3
                + safe(a.getPonenciasNacionales())      * 2;
        return Math.min(raw, MAX_PONENCIAS);
    }

    private int calcInvestigacion(Aspirante a) {
        int raw = safe(a.getProyectosInvestigacion()) * 5
                + safe(a.getGruposInvestigacion())    * 3
                + safe(a.getPatentes())               * 5;
        return Math.min(raw, MAX_INVESTIGACION);
    }

    private int calcPremios(Aspirante a) {
        int raw = safe(a.getPremiosInternacionales()) * 5
                + safe(a.getPremiosNacionales())      * 3
                + safe(a.getReconocimientos())        * 2;
        return Math.min(raw, MAX_PREMIOS);
    }

    private int safe(Integer value) {
        return value != null ? Math.max(0, value) : 0;
    }
}
