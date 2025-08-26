import { Injectable, inject } from '@angular/core';
// 1. Importa o HttpClient para fazer as requisições
import { HttpClient } from '@angular/common/http';
// 2. Importa o 'Observable' para lidar com respostas assíncronas
import { Observable } from 'rxjs';


// Interface final: nomeCompleto é obrigatório, apelido é obrigatorio. 
export interface User {
  id: number;
  matricula: string;
  email: string;
  tipoUsuario: string;
  nomeCompleto: string; // Obrigatório para todos os usuários.
  apelido?: string;  // O '?' indica que o campo é opcional (só para atletas).

  idCurso?: number;
  tecnicoHabilitado?: boolean;
}

// 3.Interface para os dados que enviaremos no login (corresponde ao LoginForm.java)
export interface LoginCredentials {
  matricula: string;
  senha: string;
}

// Interface para os dados do registro
export interface RegisterForm {
  nomeCompleto: string;
  apelido: string;
  matricula: string;
  email: string;
  telefone: string;
  senha: string;
  idCurso: number;
}




@Injectable({
  providedIn: 'root'
})
export class AuthService {

  // 4. Defini a URL base da nossa API
  private apiUrl = 'http://localhost:8080'; // Verifique se a porta está correta

  private readonly USER_KEY = 'logged_in_user';

  // 5. ADICIONADO: Injetamos o HttpClient para que possamos usá-lo
  private http = inject(HttpClient);

  constructor() { }

  // ===============================================================
  // ADICIONADO: O novo método de login
  // ===============================================================
  /**
   * Envia as credenciais para a API para tentar fazer o login.
   * @param credentials Objeto com matrícula e senha.
   * @returns Um Observable com os dados do usuário (UserDTO).
   */
  login(credentials: LoginCredentials): Observable<User> {
    // Fazemos a requisição POST para o seu endpoint de login
    return this.http.post<User>(`${this.apiUrl}/usuarios/login`, credentials);
  }


  registerUser(formData: RegisterForm): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/usuarios`, formData);
  }


  /**
   * Guarda os dados do usuário logado no localStorage.
   * @param user O objeto User recebido do backend.
   */
  setCurrentUser(user: User): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  /**
   * Recupera os dados do usuário logado do localStorage.
   * @returns O objeto User, se existir, ou null.
   */
  getCurrentUser(): User | null {
    const userJson = localStorage.getItem(this.USER_KEY);
    if (userJson) {
      return JSON.parse(userJson);
    }
    return null;
  }

  /**
   * Verifica se o usuário está logado.
   * @returns true se o usuário estiver logado, false caso contrário.
   */
  isLoggedIn(): boolean {
    return this.getCurrentUser() !== null;
  }

  /**
   * Remove os dados do usuário do localStorage (logout).
   */
  logout(): void {
    localStorage.removeItem(this.USER_KEY);
  }
}

