import { Component } from '@angular/core';
import { MainAssets } from '../../components/main-assets/main-assets';
import { Sidebar } from '../../components/sidebar/sidebar';
import { apiFetch } from '../../utils/api-fetch';

interface IdeiaEstudo {
  ticker: string;
  setor: string;
  titulo: string;
  texto: string;
  fonte: string;
}

/** Resposta de GET /quotes/latest: um item por ativo, com a cotação mais recente em `quotes[0]`. */
interface AssetQuote {
  ticker: string;
  name: string;
  quotes: {
    tradingDate: string;
    /** Decimal serializado como texto (ex.: "55.48"). */
    close: string;
    marketTime: string;
  }[];
}

@Component({
  selector: 'app-home',
  imports: [Sidebar, MainAssets],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  // Dados de exemplo, como no protótipo. Serão substituídos pelos dados reais (usuário logado, cotações e notícias).
  protected readonly nome = 'Gabriel';
  protected readonly inicial = this.nome.charAt(0).toUpperCase();
  protected readonly saudacao = this.saudacaoDoDia();
  protected readonly ultimaCotacao =
    'Última cotação às 17:15 · delay de ~15 min · terça-feira, 10 de novembro';

  protected readonly ideias: IdeiaEstudo[] = [
    {
      ticker: 'TAEE11',
      setor: 'Energia elétrica',
      titulo: 'Transmissão com receita previsível',
      texto:
        'Notícias sobre leilões de transmissão reforçam a previsibilidade de receitas do setor. Vale revisar Bazin e Gordon com o yield atual.',
      fonte: 'Fonte de exemplo · 04/11',
    },
    {
      ticker: 'ITUB4',
      setor: 'Bancos',
      titulo: 'Bancos e a curva de juros',
      texto:
        'A queda dos juros futuros muda o cenário de crédito e de custo de captação. Compare Graham e Bazin; o DCF não se aplica a bancos.',
      fonte: 'Fonte de exemplo · 05/11',
    },
    {
      ticker: 'VALE3',
      setor: 'Mineração',
      titulo: 'Minério e demanda externa',
      texto:
        'O noticiário trouxe novos dados sobre demanda e estoques de minério. Estude o histórico de dividendos antes de definir o yield alvo.',
      fonte: 'Fonte de exemplo · 06/11',
    },
  ];

  getQuotes() {
    return apiFetch<AssetQuote[]>('/quotes/latest');
  }

  private saudacaoDoDia(): string {
    const hora = new Date().getHours();
    if (hora < 12) return 'Bom dia';
    if (hora < 18) return 'Boa tarde';
    return 'Boa noite';
  }
}
