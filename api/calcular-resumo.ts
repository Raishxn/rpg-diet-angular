import { VercelRequest, VercelResponse } from '@vercel/node';

// Type definitions for Anamnese
type Anamnese = {
  sexo: 'M' | 'F';
  idade: number;
  peso: number;
  altura_cm: number;
  nivel_atividade: 'sedentario' | 'leve' | 'moderado' | 'ativo' | 'muito_ativo';
  deficit_calorico: number;
};

const FATORES_ATIVIDADE = {
  sedentario: 1.2,
  leve: 1.375,
  moderado: 1.55,
  ativo: 1.725,
  muito_ativo: 1.9,
};

function calcularTMB(sexo: string, peso: number, alturaCm: number, idade: number): number {
  if (sexo === 'M') {
    return 88.362 + (13.397 * peso) + (4.799 * alturaCm) - (5.677 * idade);
  } else {
    return 447.593 + (9.247 * peso) + (3.098 * alturaCm) - (4.330 * idade);
  }
}

function calcularIMC(peso: number, alturaCm: number): { valor: number; classificacao: string } {
  const alturaM = alturaCm / 100;
  const imc = peso / (alturaM ** 2);
  let classificacao = '';

  if (imc < 18.5) classificacao = 'Abaixo do peso';
  else if (imc < 25) classificacao = 'Peso normal';
  else if (imc < 30) classificacao = 'Sobrepeso';
  else if (imc < 35) classificacao = 'Obesidade Grau I';
  else if (imc < 40) classificacao = 'Obesidade Grau II';
  else classificacao = 'Obesidade Grau III';

  return { valor: Number(imc.toFixed(1)), classificacao };
}

function calcularGastoDiario(tmb: number, nivelAtividade: keyof typeof FATORES_ATIVIDADE): number {
  const fator = FATORES_ATIVIDADE[nivelAtividade] || 1.2;
  return Number((tmb * fator).toFixed(1));
}

function calcularPesoIdeal(sexo: string, alturaCm: number): number {
  const alturaM = alturaCm / 100;
  const imcIdeal = sexo === 'M' ? 22.0 : 21.0;
  return Number((imcIdeal * (alturaM ** 2)).toFixed(1));
}

function calcularMacros(sexo: string, alturaCm: number) {
  const pesoIdeal = calcularPesoIdeal(sexo, alturaCm);
  const proteinaG = sexo === 'M' ? Number((pesoIdeal * 2).toFixed(1)) : Number((pesoIdeal * 1.6).toFixed(1));
  const gorduraG = Number(pesoIdeal.toFixed(1));
  const caloriasProteina = Number((proteinaG * 4).toFixed(1));
  const caloriasGordura = Number((gorduraG * 9).toFixed(1));
  const caloriasIndispensaveis = Number((caloriasProteina + caloriasGordura).toFixed(1));

  return {
    peso_ideal: pesoIdeal,
    proteina_g: proteinaG,
    gordura_g: gorduraG,
    kcal_proteina: caloriasProteina,
    kcal_gordura: caloriasGordura,
    calorias_indispensaveis: caloriasIndispensaveis,
  };
}

export default function handler(req: VercelRequest, res: VercelResponse) {
  // Only accept POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const data: Anamnese = req.body;
    
    // Basic validation
    if (!data.sexo || !data.peso || !data.altura_cm || !data.idade || !data.nivel_atividade) {
      return res.status(400).json({ error: 'Missing required anamnese data' });
    }

    const deficit = data.deficit_calorico || 0;
    
    // Calculations
    const tmb = calcularTMB(data.sexo, data.peso, data.altura_cm, data.idade);
    const imc = calcularIMC(data.peso, data.altura_cm);
    const gastoDiario = calcularGastoDiario(tmb, data.nivel_atividade);
    const gastoSemanal = Number((gastoDiario * 7).toFixed(1));
    const macros = calcularMacros(data.sexo, data.altura_cm);

    const metaCaloricaDiaria = Number((gastoDiario - deficit).toFixed(1));
    const metaCaloricaSemanal = Number((metaCaloricaDiaria * 7).toFixed(1));

    const kcalRestantes = Math.max(0, metaCaloricaDiaria - macros.calorias_indispensaveis);
    const carboidratosG = Number((kcalRestantes / 4).toFixed(1));
    
    const metaAguaMl = Math.floor(data.peso * 35);

    return res.status(200).json({
      tmb: Number(tmb.toFixed(1)),
      imc_valor: imc.valor,
      imc_classificacao: imc.classificacao,
      peso_ideal: macros.peso_ideal,
      gasto_diario: gastoDiario,
      gasto_semanal: gastoSemanal,
      deficit: deficit,
      meta_calorica_diaria: metaCaloricaDiaria,
      meta_calorica_semanal: metaCaloricaSemanal,
      proteina_g: macros.proteina_g,
      gordura_g: macros.gordura_g,
      carboidratos_g: carboidratosG,
      kcal_proteina: macros.kcal_proteina,
      kcal_gordura: macros.kcal_gordura,
      calorias_indispensaveis: macros.calorias_indispensaveis,
      meta_agua_ml: metaAguaMl
    });

  } catch (error: any) {
    console.error('Error calculating summary:', error);
    return res.status(500).json({ error: 'Failed to calculate summary' });
  }
}
