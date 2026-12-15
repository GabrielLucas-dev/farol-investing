/** Erro lançado quando a API responde com status fora de 2xx. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly url: string,
  ) {
    super(`HTTP ${status} em ${url}`);
    this.name = 'HttpError';
  }
}
