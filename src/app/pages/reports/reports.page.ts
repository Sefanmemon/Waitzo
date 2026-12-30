import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonButton } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  briefcaseOutline,
  calendarOutline,
  cardOutline,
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

interface ReportKpi {
  label: string;
  value: string;
  note: string;
}

interface WeekdayPoint {
  day: string;
  visits: number;
  percent: number;
}

interface CompletionSlice {
  label: string;
  count: number;
  tone: 'completed' | 'waiting' | 'other';
}

interface ReportPreset {
  visits: string;
  medianWait: string;
  p90Wait: string;
  avgService: string;
  noShowRate: string;
  noShowTokens: string;
  weekdayPercents: number[];
}

const SERVICE_PRESETS: Record<string, ReportPreset> = {
  'All services': {
    visits: '1,820',
    medianWait: '16m',
    p90Wait: 'p90: 34m',
    avgService: '8.2m',
    noShowRate: '3.1%',
    noShowTokens: '57 tokens',
    weekdayPercents: [40, 62, 82, 92, 65, 50, 74],
  },
  General: {
    visits: '980',
    medianWait: '14m',
    p90Wait: 'p90: 29m',
    avgService: '7.6m',
    noShowRate: '2.8%',
    noShowTokens: '27 tokens',
    weekdayPercents: [44, 60, 84, 94, 68, 52, 70],
  },
  Dental: {
    visits: '510',
    medianWait: '19m',
    p90Wait: 'p90: 38m',
    avgService: '11.4m',
    noShowRate: '3.5%',
    noShowTokens: '18 tokens',
    weekdayPercents: [34, 58, 76, 88, 62, 46, 66],
  },
  Checkup: {
    visits: '330',
    medianWait: '15m',
    p90Wait: 'p90: 31m',
    avgService: '14.0m',
    noShowRate: '3.6%',
    noShowTokens: '12 tokens',
    weekdayPercents: [30, 50, 68, 78, 54, 42, 60],
  },
};

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [FormsModule, IonButton, WorkspaceShellComponent],
  templateUrl: './reports.page.html',
  styleUrls: ['./reports.page.scss'],
})
export class ReportsPage {
  private readonly api = inject(ApiService, { optional: true });
  protected readonly navItems = BUSINESS_NAV_ITEMS;
  protected activeNavId = 'reports';

  protected selectedRange = 'Last 15 days';
  protected selectedService = 'All services';
  protected searchQuery = '';
  protected activeDay = 'Thu';
  protected exportFeedback = '';

  protected readonly completionBreakdown: CompletionSlice[] = [
    { label: 'Done', count: 152, tone: 'completed' },
    { label: 'Wait', count: 14, tone: 'waiting' },
    { label: 'Other', count: 16, tone: 'other' },
  ];

  constructor() {
    addIcons({
      briefcaseOutline,
      calendarOutline,
      cardOutline,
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
  }

  protected get kpis(): ReportKpi[] {
    const preset = SERVICE_PRESETS[this.selectedService] ?? SERVICE_PRESETS['All services'];
    const baseKpis: ReportKpi[] = [
      { label: 'Visits', value: preset.visits, note: 'Period total' },
      { label: 'Median wait', value: preset.medianWait, note: preset.p90Wait },
      { label: 'Avg. service', value: preset.avgService, note: this.selectedService },
      { label: 'No-show rate', value: preset.noShowRate, note: preset.noShowTokens },
    ];

    const query = this.searchQuery.trim().toLowerCase();
    if (!query) {
      return baseKpis;
    }

    const filtered = baseKpis.filter(
      (item) =>
        item.label.toLowerCase().includes(query) ||
        item.value.toLowerCase().includes(query) ||
        item.note.toLowerCase().includes(query),
    );
    return filtered.length > 0 ? filtered : baseKpis;
  }

  protected get weekdayDemand(): WeekdayPoint[] {
    const preset = SERVICE_PRESETS[this.selectedService] ?? SERVICE_PRESETS['All services'];
    return DAYS.map((day, index) => {
      const percent = preset.weekdayPercents[index] ?? 40;
      return {
        day,
        visits: Math.round((percent / 100) * 60),
        percent,
      };
    });
  }

  protected selectNav(id: string): void {
    this.activeNavId = id;
  }

  protected selectDay(day: string): void {
    this.activeDay = day;
  }

  protected exportCsv(): void {
    this.exportFeedback = `CSV report exported (${this.selectedRange} \u2022 ${this.selectedService}).`;

    if (this.api && getStoredAuthToken()) {
      void this.api
        .get<{ filename: string; csv: string }>('/reports/export', {
          service: this.selectedService,
          range: this.selectedRange,
        })
        .then((res) => {
          if (res.message) {
            this.exportFeedback = res.message;
          }
        })
        .catch(() => undefined);
    }
  }
}
