import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AnamneseData {
  sexo: 'M' | 'F';
  idade: number;
  peso: number;
  altura_cm: number;
  nivel_atividade: 'sedentario' | 'leve' | 'moderado' | 'ativo' | 'muito_ativo';
  deficit_calorico: number;
}

export interface CalculoResumo {
  tmb: number;
  imc_valor: number;
  imc_classificacao: string;
  peso_ideal: number;
  gasto_diario: number;
  gasto_semanal: number;
  deficit: number;
  meta_calorica_diaria: number;
  meta_calorica_semanal: number;
  proteina_g: number;
  gordura_g: number;
  carboidratos_g: number;
  kcal_proteina: number;
  kcal_gordura: number;
  calorias_indispensaveis: number;
  meta_agua_ml: number;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  // Use relative path since Vercel proxy will route it
  private apiUrl = '/api';

  constructor(private http: HttpClient) {}

  calcularResumo(anamnese: AnamneseData): Observable<CalculoResumo> {
    return this.http.post<CalculoResumo>(`${this.apiUrl}/calcular-resumo`, anamnese);
  }
}
