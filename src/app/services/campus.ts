import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Campus {
  idCampus: number;
  nome: string;
}

export interface CampusForm {
  nome: string;
}

@Injectable({
  providedIn: 'root'
})
export class CampusService {
  private apiUrl = 'http://localhost:8080/campus';
  private http = inject(HttpClient);

  getCampi(): Observable<Campus[]> {
    return this.http.get<Campus[]>(this.apiUrl);
  }

  createCampus(formData: CampusForm): Observable<Campus> {
    return this.http.post<Campus>(this.apiUrl, formData);
  }

  updateCampus(id: number, formData: CampusForm): Observable<Campus> {
    return this.http.put<Campus>(`${this.apiUrl}/${id}`, formData);
  }

  deleteCampus(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}