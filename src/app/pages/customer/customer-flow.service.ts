import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import { getStoredAuthToken } from '../../core/auth/auth-token.util';
import { AuthService } from '../../core/auth/auth.service';
import { QueueStoreService } from '../../shared/services/queue-store.service';

export interface CustomerBooking {
  id?: string;
  ref: string;
  service: string;
  date: string;
  time: string;
  customerName: string;
  mobile: string;
  status: 'Confirmed' | 'Checked in' | 'Rescheduled';
}

export interface CustomerFeedbackRecord {
  rating: number;
  comment: string;
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

interface ApiAppointment {
  id: string;
  ref: string;
  serviceTitle: string;
  dateLabel: string;
  time: string;
  customer: string;
  mobile: string;
  detailStatus: 'Confirmed' | 'Checked in' | 'Rescheduled';
}

@Injectable({
  providedIn: 'root',
})
export class CustomerFlowService {
  private readonly queueStore = inject(QueueStoreService);
  private readonly authService = inject(AuthService);
  private readonly http = inject(HttpClient, { optional: true });

  readonly branchCode = signal('ST-8421');
  readonly selectedService = signal('General consultation');
  readonly activeToken = signal('A-028');
  readonly activeEstWait = signal('~18 min');
  readonly whatsappOptIn = signal(true);
  readonly trackingStatus = signal<'Waiting' | 'Approaching' | 'Completed'>('Waiting');

  readonly booking = signal<CustomerBooking>({
    ref: 'AP-409',
    service: 'General consultation',
    date: '16 Dec 2026',
    time: '10:00 AM',
    customerName: this.authService.user()?.name ?? 'Sefan Memon',
    mobile: '+91 98XXX XXXXX',
    status: 'Confirmed',
  });

  readonly lastFeedback = signal<CustomerFeedbackRecord | null>(null);

  constructor() {
    if (getStoredAuthToken()) {
      void this.hydrateLatestBooking();
    }
  }

  async hydrateLatestBooking(): Promise<void> {
    if (!this.http || !getStoredAuthToken()) {
      return;
    }
    try {
      const res = await firstValueFrom(
        this.http.get<ApiEnvelope<ApiAppointment | null>>(`${environment.apiBaseUrl}/appointments/me/latest`),
      );
      if (res?.data) {
        this.booking.set({
          id: res.data.id,
          ref: res.data.ref,
          service: res.data.serviceTitle,
          date: res.data.dateLabel,
          time: res.data.time,
          customerName: res.data.customer,
          mobile: res.data.mobile || '+91 98XXX XXXXX',
          status: res.data.detailStatus,
        });
      }
    } catch {
      // Keep default booking summary when backend is unavailable.
    }
  }

  joinWithCode(code: string): void {
    const normalized = code.trim().toUpperCase();
    if (normalized) {
      this.branchCode.set(normalized);
    }
    void this.queueStore.syncFromBackend(true);
  }

  selectService(serviceTitle: string, estWait: string): void {
    this.selectedService.set(serviceTitle);
    this.activeEstWait.set(estWait);
  }

  issueCustomerToken(customerName: string, mobile: string, whatsapp: boolean): string {
    const token = this.queueStore.createWalkInToken(this.selectedService(), customerName, {
      mobile,
      sendWhatsapp: whatsapp,
      branchCode: this.branchCode(),
    });
    this.activeToken.set(token);
    this.whatsappOptIn.set(whatsapp);
    this.trackingStatus.set('Waiting');
    return token;
  }

  refreshTracking(): void {
    const current = this.trackingStatus();
    if (current === 'Waiting') {
      this.trackingStatus.set('Approaching');
    } else if (current === 'Approaching') {
      this.trackingStatus.set('Completed');
    } else {
      this.trackingStatus.set('Waiting');
    }

    if (this.http && getStoredAuthToken()) {
      void this.queueStore.syncFromBackend(true);
      void firstValueFrom(
        this.http.get<ApiEnvelope<{ status: string }>>(`${environment.apiBaseUrl}/queue/tokens/${this.activeToken()}`),
      )
        .then((res) => {
          const status = res?.data?.status;
          if (status === 'Completed') {
            this.trackingStatus.set('Completed');
          } else if (status === 'Serving') {
            this.trackingStatus.set('Approaching');
          }
        })
        .catch(() => undefined);
    }
  }

  bookAppointment(service: string, date: string, time: string, customerName: string, mobile: string): CustomerBooking {
    const created: CustomerBooking = {
      ref: `AP-${Math.floor(410 + Math.random() * 500)}`,
      service,
      date,
      time,
      customerName: customerName.trim() || 'Guest',
      mobile: mobile.trim() || '+91 98XXX XXXXX',
      status: 'Confirmed',
    };
    this.booking.set(created);

    if (this.http && getStoredAuthToken()) {
      void firstValueFrom(
        this.http.post<ApiEnvelope<ApiAppointment>>(`${environment.apiBaseUrl}/appointments`, {
          customer: created.customerName,
          service,
          date,
          time,
          mobile: created.mobile,
        }),
      )
        .then((res) => {
          if (res?.data) {
            this.booking.set({
              id: res.data.id,
              ref: res.data.ref,
              service: res.data.serviceTitle,
              date: res.data.dateLabel,
              time: res.data.time,
              customerName: res.data.customer,
              mobile: res.data.mobile || created.mobile,
              status: res.data.detailStatus,
            });
          }
        })
        .catch(() => undefined);
    }

    return created;
  }

  checkInAppointment(): void {
    const current = this.booking();
    this.booking.update((curr) => ({ ...curr, status: 'Checked in' }));

    if (this.http && getStoredAuthToken()) {
      const target = current.id || current.ref;
      void firstValueFrom(this.http.patch(`${environment.apiBaseUrl}/appointments/${target}/check-in`, {})).catch(
        () => undefined,
      );
    }
  }

  rescheduleAppointment(date: string, time: string): void {
    const current = this.booking();
    this.booking.update((curr) => ({ ...curr, date, time, status: 'Rescheduled' }));

    if (this.http && getStoredAuthToken()) {
      const target = current.id || current.ref;
      void firstValueFrom(
        this.http.patch(`${environment.apiBaseUrl}/appointments/${target}/reschedule`, { date, time }),
      ).catch(() => undefined);
    }
  }

  submitFeedback(rating: number, comment: string): void {
    const cleanComment = comment.trim();
    this.lastFeedback.set({ rating, comment: cleanComment });

    if (this.http && getStoredAuthToken()) {
      void firstValueFrom(
        this.http.post(`${environment.apiBaseUrl}/feedback`, {
          rating,
          comment: cleanComment,
          token: this.activeToken(),
        }),
      ).catch(() => undefined);
    }
  }
}
