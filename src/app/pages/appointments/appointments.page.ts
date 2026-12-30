import { Component, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonModal,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  addOutline,
  briefcaseOutline,
  calendarOutline,
  cardOutline,
  closeOutline,
  gitBranchOutline,
  gridOutline,
  layersOutline,
  notificationsOutline,
  peopleOutline,
  personAddOutline,
  settingsOutline,
  statsChartOutline,
  tvOutline,
} from 'ionicons/icons';

import { getStoredAuthToken } from '../../core/auth/auth-token.util';
import {
  BUSINESS_NAV_ITEMS,
  WorkspaceShellComponent,
} from '../../shared/components/workspace-shell/workspace-shell.component';
import { ApiService } from '../../shared/services/api.service';
import { getControlError, isControlInvalid } from '../../shared/utils/form-errors';

interface CalendarDay {
  key: string;
  label: string;
  dateLabel: string;
  isToday?: boolean;
}

interface AppointmentItem {
  id: string;
  dayKey: string;
  dateLabel: string;
  slot: string;
  time: string;
  customer: string;
  service: 'General' | 'Dental' | 'Checkup';
  slotStatus: 'Booked' | 'Checked in';
  detailStatus: 'Confirmed' | 'Checked in' | 'Rescheduled';
}

const TIME_SLOTS = ['9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00'];

const SLOT_DISPLAY_TIME: Record<string, string> = {
  '9:00': '09:00 AM',
  '10:00': '10:00 AM',
  '11:00': '11:00 AM',
  '12:00': '12:00 PM',
  '13:00': '01:00 PM',
  '14:00': '02:00 PM',
  '15:00': '03:00 PM',
};

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [
    FormsModule,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonModal,
    IonTitle,
    IonToolbar,
    ReactiveFormsModule,
    WorkspaceShellComponent,
  ],
  templateUrl: './appointments.page.html',
  styleUrls: ['./appointments.page.scss'],
})
export class AppointmentsPage {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService, { optional: true });

  protected readonly navItems = BUSINESS_NAV_ITEMS;
  protected readonly days: CalendarDay[] = [
    { key: 'mon', label: 'Mon 14', dateLabel: 'Mon, 14 December' },
    { key: 'tue', label: 'Tue 15', dateLabel: 'Tue, 15 December', isToday: true },
    { key: 'wed', label: 'Wed 16', dateLabel: 'Wed, 16 December' },
    { key: 'thu', label: 'Thu 17', dateLabel: 'Thu, 17 December' },
    { key: 'fri', label: 'Fri 18', dateLabel: 'Fri, 18 December' },
    { key: 'sat', label: 'Sat 19', dateLabel: 'Sat, 19 December' },
    { key: 'sun', label: 'Sun 20', dateLabel: 'Sun, 20 December' },
  ];
  protected readonly timeSlots = TIME_SLOTS;

  protected activeNavId = 'appointments';
  protected viewMode: 'Week view' | 'Today' = 'Week view';
  protected selectedService = 'All services';
  protected searchQuery = '';
  protected selectedId = 'apt-wed-10';
  protected actionFeedback = '';
  protected isModalOpen = false;

  protected appointments: AppointmentItem[] = [
    {
      id: 'apt-mon-9',
      dayKey: 'mon',
      dateLabel: 'Mon, 14 December',
      slot: '9:00',
      time: '09:00 AM',
      customer: 'Meera K.',
      service: 'General',
      slotStatus: 'Booked',
      detailStatus: 'Confirmed',
    },
    {
      id: 'apt-tue-10',
      dayKey: 'tue',
      dateLabel: 'Tue, 15 December',
      slot: '10:00',
      time: '10:00 AM',
      customer: 'Neha S.',
      service: 'Dental',
      slotStatus: 'Booked',
      detailStatus: 'Confirmed',
    },
    {
      id: 'apt-tue-13',
      dayKey: 'tue',
      dateLabel: 'Tue, 15 December',
      slot: '13:00',
      time: '01:00 PM',
      customer: 'Rohan M.',
      service: 'General',
      slotStatus: 'Booked',
      detailStatus: 'Confirmed',
    },
    {
      id: 'apt-wed-10',
      dayKey: 'wed',
      dateLabel: 'Wed, 16 December',
      slot: '10:00',
      time: '10:00 AM',
      customer: 'Aarav P.',
      service: 'General',
      slotStatus: 'Booked',
      detailStatus: 'Confirmed',
    },
    {
      id: 'apt-wed-14',
      dayKey: 'wed',
      dateLabel: 'Wed, 16 December',
      slot: '14:00',
      time: '02:00 PM',
      customer: 'Kiran V.',
      service: 'Checkup',
      slotStatus: 'Booked',
      detailStatus: 'Confirmed',
    },
    {
      id: 'apt-thu-11',
      dayKey: 'thu',
      dateLabel: 'Thu, 17 December',
      slot: '11:00',
      time: '11:00 AM',
      customer: 'Priya D.',
      service: 'Checkup',
      slotStatus: 'Booked',
      detailStatus: 'Confirmed',
    },
    {
      id: 'apt-fri-9',
      dayKey: 'fri',
      dateLabel: 'Fri, 18 December',
      slot: '9:00',
      time: '09:00 AM',
      customer: 'Devansh R.',
      service: 'General',
      slotStatus: 'Booked',
      detailStatus: 'Confirmed',
    },
    {
      id: 'apt-sat-12',
      dayKey: 'sat',
      dateLabel: 'Sat, 19 December',
      slot: '12:00',
      time: '12:00 PM',
      customer: 'Sana T.',
      service: 'Dental',
      slotStatus: 'Booked',
      detailStatus: 'Confirmed',
    },
  ];

  protected readonly createForm = this.fb.nonNullable.group({
    customer: ['', [Validators.required, Validators.minLength(2)]],
    service: ['General' as 'General' | 'Dental' | 'Checkup'],
    dayKey: ['wed'],
    slot: ['11:00'],
  });

  constructor() {
    addIcons({
      addOutline,
      briefcaseOutline,
      calendarOutline,
      cardOutline,
      closeOutline,
      gitBranchOutline,
      gridOutline,
      layersOutline,
      notificationsOutline,
      peopleOutline,
      personAddOutline,
      settingsOutline,
      statsChartOutline,
      tvOutline,
    });

    if (this.api && getStoredAuthToken()) {
      void this.api
        .get<AppointmentItem[]>('/appointments')
        .then((res) => {
          if (Array.isArray(res.data) && res.data.length > 0) {
            this.appointments = res.data;
            if (!this.appointments.some((a) => a.id === this.selectedId)) {
              this.selectedId = this.appointments[0].id;
            }
          }
        })
        .catch(() => undefined);
    }
  }

  protected get visibleDays(): CalendarDay[] {
    return this.viewMode === 'Today' ? this.days.filter((day) => day.isToday) : this.days;
  }

  protected get filteredAppointments(): AppointmentItem[] {
    const query = this.searchQuery.trim().toLowerCase();
    return this.appointments.filter((item) => {
      const matchesService = this.selectedService === 'All services' || item.service === this.selectedService;
      const matchesDay = this.viewMode === 'Week view' || item.dayKey === 'tue';
      const matchesQuery =
        !query || item.customer.toLowerCase().includes(query) || item.service.toLowerCase().includes(query);
      return matchesService && matchesDay && matchesQuery;
    });
  }

  protected get selectedAppointment(): AppointmentItem {
    return this.appointments.find((item) => item.id === this.selectedId) ?? this.appointments[0];
  }

  protected appointmentAt(dayKey: string, slot: string): AppointmentItem | undefined {
    return this.filteredAppointments.find((item) => item.dayKey === dayKey && item.slot === slot);
  }

  protected selectNav(id: string): void {
    this.activeNavId = id;
  }

  protected selectAppointment(item: AppointmentItem): void {
    this.selectedId = item.id;
    this.actionFeedback = '';
  }

  protected focusToday(): void {
    this.viewMode = 'Week view';
    const todayApt = this.appointments.find((item) => item.dayKey === 'tue');
    if (todayApt) {
      this.selectedId = todayApt.id;
      this.actionFeedback = 'Showing Tue 15 appointments.';
    }
  }

  protected checkInSelected(): void {
    const current = this.selectedAppointment;
    this.appointments = this.appointments.map((item) =>
      item.id === current.id ? { ...item, slotStatus: 'Checked in', detailStatus: 'Checked in' } : item,
    );
    this.actionFeedback = `${current.customer} checked in for ${current.time}.`;

    if (this.api && getStoredAuthToken()) {
      void this.api.patch(`/appointments/${current.id}/check-in`, {}).catch(() => undefined);
    }
  }

  protected rescheduleSelected(): void {
    const current = this.selectedAppointment;
    const nextIdx = (TIME_SLOTS.indexOf(current.slot) + 1) % TIME_SLOTS.length;
    const nextSlot = TIME_SLOTS[nextIdx];
    const nextTime = SLOT_DISPLAY_TIME[nextSlot];

    this.appointments = this.appointments.map((item) =>
      item.id === current.id ? { ...item, slot: nextSlot, time: nextTime, detailStatus: 'Rescheduled' } : item,
    );
    this.actionFeedback = `${current.customer} moved to ${nextTime}.`;

    if (this.api && getStoredAuthToken()) {
      void this.api
        .patch(`/appointments/${current.id}/reschedule`, { slot: nextSlot, time: nextTime })
        .catch(() => undefined);
    }
  }

  protected openModal(): void {
    this.createForm.reset({ customer: '', service: 'General', dayKey: 'wed', slot: '11:00' });
    this.isModalOpen = true;
  }

  protected closeModal(): void {
    this.isModalOpen = false;
  }

  protected isCustomerInvalid(): boolean {
    return isControlInvalid(this.createForm.get('customer'));
  }

  protected customerError(): string {
    if (!this.isCustomerInvalid()) {
      return '';
    }
    return getControlError(this.createForm.get('customer'), 'businessName').replace('Business name', 'Customer name');
  }

  protected addAppointment(): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    const { customer, service, dayKey, slot } = this.createForm.getRawValue();
    const day = this.days.find((d) => d.key === dayKey) ?? this.days[2];
    const newId = `apt-${dayKey}-${slot}-${Date.now()}`;
    const created: AppointmentItem = {
      id: newId,
      dayKey,
      dateLabel: day.dateLabel,
      slot,
      time: SLOT_DISPLAY_TIME[slot] ?? '11:00 AM',
      customer: customer.trim(),
      service,
      slotStatus: 'Booked',
      detailStatus: 'Confirmed',
    };

    this.appointments = [...this.appointments, created];
    this.selectedId = newId;
    this.actionFeedback = `Appointment booked for ${created.customer}.`;
    this.isModalOpen = false;

    if (this.api && getStoredAuthToken()) {
      void this.api
        .post<AppointmentItem>('/appointments', {
          customer: created.customer,
          service,
          dayKey,
          slot,
        })
        .then((res) => {
          if (res.data) {
            this.appointments = this.appointments.map((item) => (item.id === newId ? res.data : item));
            this.selectedId = res.data.id;
          }
        })
        .catch(() => undefined);
    }
  }
}
