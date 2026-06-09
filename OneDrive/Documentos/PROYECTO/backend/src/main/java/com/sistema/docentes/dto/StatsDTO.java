package com.sistema.docentes.dto;

public class StatsDTO {
    private long totalAspirantes;
    private long aspirantesEnviados;
    private long aspirantesAceptados;
    private long aspirantesRechazados;
    private long convocatoriasActivas;
    private long convocatoriasTotal;
    private double promedioGeneral;

    public StatsDTO() {}

    public long getTotalAspirantes() { return totalAspirantes; }
    public void setTotalAspirantes(long totalAspirantes) { this.totalAspirantes = totalAspirantes; }

    public long getAspirantesEnviados() { return aspirantesEnviados; }
    public void setAspirantesEnviados(long aspirantesEnviados) { this.aspirantesEnviados = aspirantesEnviados; }

    public long getAspirantesAceptados() { return aspirantesAceptados; }
    public void setAspirantesAceptados(long aspirantesAceptados) { this.aspirantesAceptados = aspirantesAceptados; }

    public long getAspirantesRechazados() { return aspirantesRechazados; }
    public void setAspirantesRechazados(long aspirantesRechazados) { this.aspirantesRechazados = aspirantesRechazados; }

    public long getConvocatoriasActivas() { return convocatoriasActivas; }
    public void setConvocatoriasActivas(long convocatoriasActivas) { this.convocatoriasActivas = convocatoriasActivas; }

    public long getConvocatoriasTotal() { return convocatoriasTotal; }
    public void setConvocatoriasTotal(long convocatoriasTotal) { this.convocatoriasTotal = convocatoriasTotal; }

    public double getPromedioGeneral() { return promedioGeneral; }
    public void setPromedioGeneral(double promedioGeneral) { this.promedioGeneral = promedioGeneral; }
}
