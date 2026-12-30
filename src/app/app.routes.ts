import type { Routes } from '@angular/router';

import { guestOnlyGuard, roleGuard } from './core/auth/auth.guards';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'sign-in',
    pathMatch: 'full',
  },
  {
    path: 'sign-in',
    title: 'Sign in · Waitzo',
    canActivate: [guestOnlyGuard],
    loadComponent: () => import('./pages/sign-in/sign-in.page').then((m) => m.SignInPage),
  },
  {
    path: 'create-account',
    title: 'Create workspace · Waitzo',
    canActivate: [guestOnlyGuard],
    loadComponent: () => import('./pages/create-account/create-account.page').then((m) => m.CreateAccountPage),
  },
  // Customer-facing PWA section
  {
    path: 'customer',
    title: 'QR Join · Waitzo',
    canActivate: [roleGuard('customer')],
    loadComponent: () => import('./pages/customer/customer-join.page').then((m) => m.CustomerJoinPage),
  },
  {
    path: 'customer/services',
    title: 'Select service · Waitzo',
    canActivate: [roleGuard('customer')],
    loadComponent: () => import('./pages/customer/customer-services.page').then((m) => m.CustomerServicesPage),
  },
  {
    path: 'customer/details',
    title: 'Customer details · Waitzo',
    canActivate: [roleGuard('customer')],
    loadComponent: () => import('./pages/customer/customer-details.page').then((m) => m.CustomerDetailsPage),
  },
  {
    path: 'customer/token',
    title: 'Token generated · Waitzo',
    canActivate: [roleGuard('customer')],
    loadComponent: () => import('./pages/customer/customer-token.page').then((m) => m.CustomerTokenPage),
  },
  {
    path: 'customer/status',
    title: 'Queue status · Waitzo',
    canActivate: [roleGuard('customer')],
    loadComponent: () => import('./pages/customer/customer-status.page').then((m) => m.CustomerStatusPage),
  },
  {
    path: 'customer/book',
    title: 'Book appointment · Waitzo',
    canActivate: [roleGuard('customer')],
    loadComponent: () => import('./pages/customer/customer-book.page').then((m) => m.CustomerBookPage),
  },
  {
    path: 'customer/check-in',
    title: 'Appointment check-in · Waitzo',
    canActivate: [roleGuard('customer')],
    loadComponent: () => import('./pages/customer/customer-checkin.page').then((m) => m.CustomerCheckinPage),
  },
  {
    path: 'customer/reschedule',
    title: 'Reschedule appointment · Waitzo',
    canActivate: [roleGuard('customer')],
    loadComponent: () => import('./pages/customer/customer-reschedule.page').then((m) => m.CustomerReschedulePage),
  },
  {
    path: 'customer/feedback',
    title: 'Feedback · Waitzo',
    canActivate: [roleGuard('customer')],
    loadComponent: () => import('./pages/customer/customer-feedback.page').then((m) => m.CustomerFeedbackPage),
  },
  // Business Admin section
  {
    path: 'overview',
    title: 'Business overview · Waitzo',
    canActivate: [roleGuard('business_admin')],
    loadComponent: () => import('./pages/overview/overview.page').then((m) => m.OverviewPage),
  },
  {
    path: 'appointments',
    title: 'Appointments · Waitzo',
    canActivate: [roleGuard('business_admin')],
    loadComponent: () => import('./pages/appointments/appointments.page').then((m) => m.AppointmentsPage),
  },
  {
    path: 'customers',
    title: 'Customers · Waitzo',
    canActivate: [roleGuard('business_admin')],
    loadComponent: () => import('./pages/customers/customers.page').then((m) => m.CustomersPage),
  },
  {
    path: 'branches',
    title: 'Branches · Waitzo',
    canActivate: [roleGuard('business_admin')],
    loadComponent: () => import('./pages/branches/branches.page').then((m) => m.BranchesPage),
  },
  {
    path: 'services-counters',
    title: 'Services & counters · Waitzo',
    canActivate: [roleGuard('business_admin')],
    loadComponent: () => import('./pages/services-counters/services-counters.page').then((m) => m.ServicesCountersPage),
  },
  {
    path: 'staff-roles',
    title: 'Staff & roles · Waitzo',
    canActivate: [roleGuard('business_admin')],
    loadComponent: () => import('./pages/staff-roles/staff-roles.page').then((m) => m.StaffRolesPage),
  },
  {
    path: 'tv-qr',
    title: 'TV & QR devices · Waitzo',
    canActivate: [roleGuard('business_admin')],
    loadComponent: () => import('./pages/tv-qr/tv-qr.page').then((m) => m.TvQrPage),
  },
  {
    path: 'notifications',
    title: 'Notifications · Waitzo',
    canActivate: [roleGuard('business_admin')],
    loadComponent: () => import('./pages/notifications/notifications.page').then((m) => m.NotificationsPage),
  },
  {
    path: 'reports',
    title: 'Reports & analytics · Waitzo',
    canActivate: [roleGuard('business_admin')],
    loadComponent: () => import('./pages/reports/reports.page').then((m) => m.ReportsPage),
  },
  {
    path: 'subscription',
    title: 'Subscription & usage · Waitzo',
    canActivate: [roleGuard('business_admin')],
    loadComponent: () => import('./pages/subscription/subscription.page').then((m) => m.SubscriptionPage),
  },
  {
    path: 'settings',
    title: 'Workspace settings · Waitzo',
    canActivate: [roleGuard('business_admin')],
    loadComponent: () => import('./pages/settings/settings.page').then((m) => m.SettingsPage),
  },
  {
    path: 'queue-control',
    title: 'Queue control centre · Waitzo',
    canActivate: [roleGuard('business_admin')],
    loadComponent: () => import('./pages/queue-control/queue-control.page').then((m) => m.QueueControlPage),
  },
  {
    path: 'live-queue',
    title: 'Live queue · Waitzo',
    canActivate: [roleGuard('business_admin')],
    loadComponent: () => import('./pages/live-queue/live-queue.page').then((m) => m.LiveQueuePage),
  },
  {
    path: 'counter-console',
    title: 'Counter 01 · Waitzo',
    canActivate: [roleGuard('business_admin')],
    loadComponent: () => import('./pages/counter-console/counter-console.page').then((m) => m.CounterConsolePage),
  },
  {
    path: 'new-token',
    title: 'New walk-in token · Waitzo',
    canActivate: [roleGuard('business_admin')],
    loadComponent: () => import('./pages/new-token/new-token.page').then((m) => m.NewTokenPage),
  },
  {
    path: 'workspace-setup',
    title: 'Set up your workspace · Waitzo',
    canActivate: [roleGuard('business_admin')],
    loadComponent: () => import('./pages/workspace-setup/workspace-setup.page').then((m) => m.WorkspaceSetupPage),
  },
  {
    path: '**',
    redirectTo: 'sign-in',
  },
];
