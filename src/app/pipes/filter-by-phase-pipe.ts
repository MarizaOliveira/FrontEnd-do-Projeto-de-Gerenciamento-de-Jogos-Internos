import { Pipe, PipeTransform } from '@angular/core';
import { Jogo } from '../services/jogo'; // Importamos a nossa interface Jogo

@Pipe({
  name: 'filterByPhase',
  standalone: true
})
export class FilterByPhasePipe implements PipeTransform {

  transform(jogos: Jogo[], fase: string): Jogo[] {
    // Se a lista de jogos não existir, retorna uma lista vazia para evitar erros
    if (!jogos) {
      return [];
    }
    // Retorna apenas os jogos cuja fase corresponde à fase que pedimos
    return jogos.filter(jogo => jogo.fase === fase);
  }

}