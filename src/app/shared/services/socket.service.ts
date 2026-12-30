import { Injectable, signal } from '@angular/core';
import { type Socket, io } from 'socket.io-client';

import { environment } from '../../../environments/environment';
import { getStoredAuthToken } from '../../core/auth/auth-token.util';

@Injectable({
  providedIn: 'root',
})
export class SocketService {
  private socket: Socket | null = null;
  readonly connected = signal(false);

  private get socketUrl(): string {
    return environment.apiBaseUrl.replace(/\/api\/v\d+\/?$/, '');
  }

  connect(): Socket | null {
    const token = getStoredAuthToken();
    if (!token || typeof window === 'undefined') {
      return null;
    }
    if (this.socket?.connected) {
      return this.socket;
    }

    this.disconnect();
    this.socket = io(this.socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
    });

    this.socket.on('connect', () => this.connected.set(true));
    this.socket.on('disconnect', () => this.connected.set(false));
    return this.socket;
  }

  on<T = unknown>(eventName: string, handler: (payload: T) => void): void {
    this.socket?.on(eventName, handler);
  }

  off(eventName: string): void {
    this.socket?.off(eventName);
  }

  joinBranch(branchId: string): void {
    this.socket?.emit('join_branch', branchId);
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.connected.set(false);
  }
}
