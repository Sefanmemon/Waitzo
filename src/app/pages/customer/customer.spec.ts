import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

import { CustomerBookPage } from './customer-book.page';
import { CustomerCheckinPage } from './customer-checkin.page';
import { CustomerFlowService } from './customer-flow.service';
import { CustomerI18nService } from './customer-i18n.service';
import { CustomerJoinPage } from './customer-join.page';

describe('Customer PWA Section', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerJoinPage, CustomerBookPage, CustomerCheckinPage],
      providers: [provideIonicAngular(), provideRouter([])],
    }).compileComponents();
  });

  it('should support English, Hindi, and Gujarati language selection', () => {
    const i18n = TestBed.inject(CustomerI18nService);
    expect(i18n.t('joinTitle')).toBe('Join queue via QR');

    i18n.setLanguage('hi');
    expect(i18n.t('joinTitle')).toContain('QR');
    expect(i18n.t('navFeedback')).toBe('प्रतिक्रिया');

    i18n.setLanguage('gu');
    expect(i18n.t('navFeedback')).toBe('પ્રતિસાદ');
  });

  it('should support booking, check-in, reschedule, and feedback flows', () => {
    const flow = TestBed.inject(CustomerFlowService);
    const booked = flow.bookAppointment('Dental consultation', '17 Dec 2026', '11:30 AM', 'Sefan Memon', '+91 98000');
    expect(booked.service).toBe('Dental consultation');
    expect(booked.status).toBe('Confirmed');

    flow.checkInAppointment();
    expect(flow.booking().status).toBe('Checked in');

    flow.rescheduleAppointment('18 Dec 2026', '03:30 PM');
    expect(flow.booking().status).toBe('Rescheduled');
    expect(flow.booking().time).toBe('03:30 PM');

    flow.submitFeedback(5, 'Smooth visit');
    expect(flow.lastFeedback()?.rating).toBe(5);
  });
});
