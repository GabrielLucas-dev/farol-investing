import { Component, signal } from '@angular/core';
import { Selo, StatusSelo } from '../selo/selo';

interface LinhaRanking {
  ticker: string;
  nome: string;
  preco: number;
  precoTeto: number;
  /** Margem de segurança em % (negativa quando o ativo está acima do preço teto). */
  margem: number;
  selo: StatusSelo;
  metodos: number;
}

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const percentual = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

@Component({
  selector: 'app-main-assets',
  imports: [Selo],
  templateUrl: './main-assets.html',
  styleUrl: './main-assets.css',
})
export class MainAssets {
  protected readonly setores = [
    'Energia elétrica',
    'Bancos',
    'Mineração e siderurgia',
    'Petróleo e gás',
    'Varejo',
    'Saneamento',
  ];
  protected readonly setorAtivo = signal(this.setores[0]);

  // Dados de exemplo, como no protótipo. Serão substituídos pelos dados da API.
  protected readonly linhas: LinhaRanking[] = [
    { ticker: 'TAEE11', nome: 'Taesa', preco: 34.2, precoTeto: 41.8, margem: 22.2, selo: 'Descontada', metodos: 3 },
    { ticker: 'CMIG4', nome: 'Cemig', preco: 10.9, precoTeto: 12.7, margem: 16.5, selo: 'Descontada', metodos: 3 },
    { ticker: 'EGIE3', nome: 'Engie Brasil', preco: 38.4, precoTeto: 43.1, margem: 12.2, selo: 'Descontada', metodos: 2 },
    { ticker: 'CPFE3', nome: 'CPFL Energia', preco: 36.1, precoTeto: 37.0, margem: 2.5, selo: 'Justa', metodos: 2 },
    { ticker: 'EQTL3', nome: 'Equatorial', preco: 33.8, precoTeto: 30.9, margem: -8.6, selo: 'Cara', metodos: 1 },
  ];

  protected selecionarSetor(setor: string): void {
    this.setorAtivo.set(setor);
  }

  protected formatarMoeda(valor: number): string {
    return moeda.format(valor).replace(/\s/g, ' ');
  }

  protected formatarMargem(valor: number): string {
    const sinal = valor < 0 ? '−' : '+';
    return `${sinal}${percentual.format(Math.abs(valor))}%`;
  }
}
