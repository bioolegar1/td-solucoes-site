import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';
import type { ContatoRequest } from '../../../api/_lib/contato.schema';

export type ResultadoEnvio = 'enviado' | 'invalido' | 'limite' | 'erro';

/** Envia o formulário para a função `/api/contato` (tarefa 6.0) e traduz a resposta em 4 estados. */
@Injectable({ providedIn: 'root' })
export class ContatoService {
  private readonly http = inject(HttpClient);

  enviar(dados: ContatoRequest): Observable<ResultadoEnvio> {
    return this.http.post('/api/contato', dados).pipe(
      map(() => 'enviado' as const),
      catchError((e: HttpErrorResponse) =>
        of<ResultadoEnvio>(e.status === 429 ? 'limite' : e.status === 400 ? 'invalido' : 'erro'),
      ),
    );
  }
}
