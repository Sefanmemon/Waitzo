import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import { getStoredAuthToken } from '../../core/auth/auth-token.util';

import { SocketService } from './socket.service';

export type QueueServiceShort = 'General' | 'Dental' | 'Checkup';

export interface LiveQueueRow {
  token: string;
  customer: string;
  service: QueueServiceShort;
  wait: string;
  status: 'Waiting' | 'Serving';
  counter: 'Counter 01' | 'Counter 02' | 'Counter 03';
}

export interface ServiceQueueState {
  id: 'general' | 'dental' | 'checkup';
  title: string;
  shortName: QueueServiceShort;
  prefix: 'A' | 'B' | 'C';
  nextSeq: number;
  token: string;
  waiting: number;
  servedCount: number;
  dailyCapacity: number;
  duration: string;
  estWait: string;
  counters: string;
  status: 'Open' | 'Paused';
}

export interface CounterOverviewRow {
  counter: string;
  service: string;
  token: string;
  status: 'Serving' | 'Available';
}

interface QueueSnapshotPayload {
  currentToken: string;
  currentServiceNote: string;
  elapsedTime: string;
  completedCount: number;
  servingCount: number;
  averageWait: string;
  services: ServiceQueueState[];
  queueRows: LiveQueueRow[];
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

@Injectable({
  providedIn: 'root',
})
export class QueueStoreService {
  private readonly http = inject(HttpClient, { optional: true });
  private readonly socketService = inject(SocketService, { optional: true });
  private hydrated = false;
  private socketBound = false;

  currentToken = 'A-023';
  currentServiceNote = 'General consultation';
  elapsedTime = '06:12';
  completedCount = 48;
  servingCount = 2;
  averageWait = '18m';

  services: ServiceQueueState[] = [
    {
      id: 'general',
      title: 'General consultation',
      shortName: 'General',
      prefix: 'A',
      nextSeq: 28,
      token: 'A-023',
      waiting: 12,
      servedCount: 50,
      dailyCapacity: 100,
      duration: '8 minutes',
      estWait: '~25m',
      counters: '2 active',
      status: 'Open',
    },
    {
      id: 'dental',
      title: 'Dental consultation',
      shortName: 'Dental',
      prefix: 'B',
      nextSeq: 19,
      token: 'B-017',
      waiting: 5,
      servedCount: 15,
      dailyCapacity: 30,
      duration: '12 minutes',
      estWait: '~12m',
      counters: '1 active',
      status: 'Open',
    },
    {
      id: 'checkup',
      title: 'Health checkup',
      shortName: 'Checkup',
      prefix: 'C',
      nextSeq: 10,
      token: 'C-009',
      waiting: 0,
      servedCount: 0,
      dailyCapacity: 20,
      duration: '15 minutes',
      estWait: '~10m',
      counters: '0 active',
      status: 'Paused',
    },
  ];

  queueRows: LiveQueueRow[] = [
    {
      token: 'A-024',
      customer: 'Aarav P.',
      service: 'General',
      wait: '14m',
      status: 'Waiting',
      counter: 'Counter 01',
    },
    {
      token: 'A-025',
      customer: 'Walk-in',
      service: 'General',
      wait: '10m',
      status: 'Waiting',
      counter: 'Counter 01',
    },
    {
      token: 'B-018',
      customer: 'Neha S.',
      service: 'Dental',
      wait: '08m',
      status: 'Waiting',
      counter: 'Counter 02',
    },
    {
      token: 'A-026',
      customer: 'Rohan M.',
      service: 'General',
      wait: '05m',
      status: 'Waiting',
      counter: 'Counter 01',
    },
    {
      token: 'A-027',
      customer: 'Walk-in',
      service: 'General',
      wait: '02m',
      status: 'Waiting',
      counter: 'Counter 01',
    },
  ];

  constructor() {
    if (getStoredAuthToken()) {
      void this.syncFromBackend();
      this.connectRealtime();
    }
  }

  connectRealtime(): void {
    if (this.socketBound || !this.http || !this.socketService || !getStoredAuthToken()) {
      return;
    }
    const socket = this.socketService.connect();
    if (!socket) {
      return;
    }
    this.socketBound = true;
    this.socketService.on<QueueSnapshotPayload>('queue_updated', (snapshot) => {
      if (snapshot && Array.isArray(snapshot.services)) {
        this.applySnapshot(snapshot);
      }
    });
  }

  get waitingCount(): number {
    return this.services.find((s) => s.id === 'general')?.waiting ?? 0;
  }

  get totalTokensToday(): number {
    const base = 128;
    const extraGenerated =
      this.services[0].nextSeq - 28 + (this.services[1].nextSeq - 19) + (this.services[2].nextSeq - 10);
    return base + Math.max(0, extraGenerated);
  }

  get completedTodayTotal(): number {
    return 98 + Math.max(0, this.completedCount - 48);
  }

  get counterHealthRows(): CounterOverviewRow[] {
    const general = this.services[0];
    const dental = this.services[1];
    const checkup = this.services[2];
    return [
      {
        counter: 'Counter 01',
        service: general.title,
        token: this.currentToken,
        status: general.status === 'Open' ? 'Serving' : 'Available',
      },
      {
        counter: 'Counter 02',
        service: dental.title,
        token: dental.token,
        status: dental.status === 'Open' ? 'Serving' : 'Available',
      },
      {
        counter: 'Counter 03',
        service: checkup.title,
        token: checkup.status === 'Open' ? checkup.token : '\u2014',
        status: checkup.status === 'Open' ? 'Serving' : 'Available',
      },
    ];
  }

  async syncFromBackend(force = false): Promise<void> {
    if (!this.http || !getStoredAuthToken() || (this.hydrated && !force)) {
      return;
    }
    try {
      const res = await firstValueFrom(
        this.http.get<ApiEnvelope<QueueSnapshotPayload>>(`${environment.apiBaseUrl}/queue`),
      );
      if (res?.data) {
        this.applySnapshot(res.data);
        this.hydrated = true;
      }
    } catch {
      // Keep local state if backend is temporarily unreachable.
    }
  }

  getPreviewForService(serviceTitle: string): { waiting: number; wait: string; nextNumber: string } {
    const svc = this.services.find((s) => s.title === serviceTitle) ?? this.services[0];
    return {
      waiting: svc.waiting,
      wait: svc.estWait,
      nextNumber: `${svc.prefix}-${String(svc.nextSeq).padStart(3, '0')}`,
    };
  }

  createWalkInToken(
    serviceTitle: string,
    customerName: string,
    options?: { mobile?: string; priority?: string; sendWhatsapp?: boolean; printAfter?: boolean; branchCode?: string },
  ): string {
    const svc = this.services.find((s) => s.title === serviceTitle) ?? this.services[0];
    const token = `${svc.prefix}-${String(svc.nextSeq).padStart(3, '0')}`;
    svc.nextSeq += 1;
    svc.waiting += 1;
    svc.servedCount = Math.min(svc.dailyCapacity, svc.servedCount + 1);

    const counter =
      svc.shortName === 'Dental' ? 'Counter 02' : svc.shortName === 'Checkup' ? 'Counter 03' : 'Counter 01';
    this.queueRows = [
      ...this.queueRows,
      {
        token,
        customer: customerName.trim() || 'Walk-in',
        service: svc.shortName,
        wait: '00m',
        status: 'Waiting',
        counter,
      },
    ];

    if (this.http && getStoredAuthToken()) {
      void firstValueFrom(
        this.http.post<ApiEnvelope<{ token: string; snapshot: QueueSnapshotPayload }>>(
          `${environment.apiBaseUrl}/queue/tokens`,
          {
            service: serviceTitle,
            customerName: customerName.trim() || 'Walk-in',
            mobile: options?.mobile ?? '',
            priority: options?.priority ?? 'Normal',
            sendWhatsapp: Boolean(options?.sendWhatsapp),
            printAfter: options?.printAfter ?? true,
            branchCode: options?.branchCode,
          },
        ),
      )
        .then((res) => {
          if (res?.data?.snapshot) {
            this.applySnapshot(res.data.snapshot);
          }
        })
        .catch(() => undefined);
    }

    return token;
  }

  completeCurrentService(): string {
    this.completedCount += 1;
    const msg = this.advanceQueue(`${this.currentToken} completed.`);
    this.dispatchCounterAction('complete');
    return msg;
  }

  markNoShow(): string {
    const msg = this.advanceQueue(`${this.currentToken} marked as no-show.`);
    this.dispatchCounterAction('no-show');
    return msg;
  }

  transferCurrentToken(): string {
    const msg = this.advanceQueue(`${this.currentToken} transferred to Counter 02.`);
    this.dispatchCounterAction('transfer');
    return msg;
  }

  recallCurrentToken(): string {
    this.dispatchCounterAction('recall');
    return `Recalled ${this.currentToken} to Counter 01.`;
  }

  resetElapsed(): string {
    this.elapsedTime = '00:00';
    this.dispatchCounterAction('reset-timer');
    return `Timer reset for ${this.currentToken}.`;
  }

  toggleIntake(id: ServiceQueueState['id']): void {
    this.services = this.services.map((item) =>
      item.id === id ? { ...item, status: item.status === 'Open' ? 'Paused' : 'Open' } : item,
    );

    if (this.http && getStoredAuthToken()) {
      void firstValueFrom(
        this.http.patch(`${environment.apiBaseUrl}/services-counters/services/${id}/toggle`, {}),
      ).catch(() => undefined);
    }
  }

  private applySnapshot(snapshot: QueueSnapshotPayload): void {
    this.currentToken = snapshot.currentToken;
    this.currentServiceNote = snapshot.currentServiceNote;
    this.elapsedTime = snapshot.elapsedTime;
    this.completedCount = snapshot.completedCount;
    this.servingCount = snapshot.servingCount;
    this.averageWait = snapshot.averageWait;
    if (Array.isArray(snapshot.services) && snapshot.services.length > 0) {
      this.services = snapshot.services;
    }
    if (Array.isArray(snapshot.queueRows)) {
      this.queueRows = snapshot.queueRows;
    }
  }

  private dispatchCounterAction(action: 'complete' | 'no-show' | 'transfer' | 'recall' | 'reset-timer'): void {
    if (!this.http || !getStoredAuthToken()) {
      return;
    }
    void firstValueFrom(
      this.http.post<ApiEnvelope<{ message: string; snapshot: QueueSnapshotPayload }>>(
        `${environment.apiBaseUrl}/queue/actions`,
        { action },
      ),
    )
      .then((res) => {
        if (res?.data?.snapshot) {
          this.applySnapshot(res.data.snapshot);
        }
      })
      .catch(() => undefined);
  }

  private advanceQueue(prefixMessage: string): string {
    const nextIndex = this.queueRows.findIndex((row) => row.status === 'Waiting');
    if (nextIndex === -1) {
      return prefixMessage;
    }

    const [nextRow] = this.queueRows.splice(nextIndex, 1);
    this.queueRows = [...this.queueRows];
    const general = this.services[0];
    if (general.waiting > 0) {
      general.waiting -= 1;
    }
    this.currentToken = nextRow.token;
    general.token = nextRow.token;
    this.currentServiceNote =
      nextRow.service === 'Dental'
        ? 'Dental consultation'
        : nextRow.service === 'Checkup'
          ? 'Health checkup'
          : 'General consultation';
    this.elapsedTime = '00:00';
    return `${prefixMessage} Now serving ${nextRow.token}.`;
  }
}
