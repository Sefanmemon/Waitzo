import { HttpClient, type HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: unknown;
}

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  get<T>(path: string, params?: HttpParams | Record<string, string>): Promise<ApiEnvelope<T>> {
    return firstValueFrom(this.http.get<ApiEnvelope<T>>(`${this.baseUrl}${path}`, { params }));
  }

  post<T>(path: string, body: unknown = {}): Promise<ApiEnvelope<T>> {
    return firstValueFrom(this.http.post<ApiEnvelope<T>>(`${this.baseUrl}${path}`, body));
  }

  put<T>(path: string, body: unknown = {}): Promise<ApiEnvelope<T>> {
    return firstValueFrom(this.http.put<ApiEnvelope<T>>(`${this.baseUrl}${path}`, body));
  }

  patch<T>(path: string, body: unknown = {}): Promise<ApiEnvelope<T>> {
    return firstValueFrom(this.http.patch<ApiEnvelope<T>>(`${this.baseUrl}${path}`, body));
  }

  delete<T>(path: string): Promise<ApiEnvelope<T>> {
    return firstValueFrom(this.http.delete<ApiEnvelope<T>>(`${this.baseUrl}${path}`));
  }
}
