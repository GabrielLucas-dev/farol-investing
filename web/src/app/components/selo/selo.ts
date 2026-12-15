import { Component, computed, input } from '@angular/core';

export type StatusSelo = 'Descontada' | 'Justa' | 'Cara';

const ICONES: Record<StatusSelo, string> = {
  Descontada: 'icons/check.svg',
  Justa: 'icons/equal.svg',
  Cara: 'icons/x.svg',
};

/** Selo de margem de segurança. Nunca depende só de cor: sempre ícone + texto. */
@Component({
  selector: 'app-selo',
  templateUrl: './selo.html',
  styleUrl: './selo.css',
})
export class Selo {
  readonly status = input.required<StatusSelo>();

  protected readonly icone = computed(() => ICONES[this.status()]);
}
