// src/app/services/atleta.dto.ts

// Esta interface representa a estrutura de dados do AtletaDTO
// que o seu backend em Spring Boot retorna.
export interface AtletaDTO {
    idAtleta: number;
    matricula: string;
    email: string;
    nomeCompleto: string;
    apelido: string;
    telefone: string;
    nomeCurso: string;
    tecnicoHabilitado: boolean;
}
