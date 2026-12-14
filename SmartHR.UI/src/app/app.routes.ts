import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { LoginComponent } from './features/auth/login.component';
import { MainLayoutComponent } from './layout/main-layout.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { EmployeesComponent } from './features/employees/employees.component';
import { AiChurnComponent } from './features/ai-churn/ai-churn.component';
import { LeaveRequestsComponent } from './features/leave-requests/leave-requests.component';
import { PerformanceComponent } from './features/performance/performance.component';
import { SettingsComponent } from './features/settings/settings.component';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [guestGuard],
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'employees', component: EmployeesComponent },
      { path: 'risk-analytics', component: AiChurnComponent },
      { path: 'ai-churn', pathMatch: 'full', redirectTo: 'risk-analytics' },
      { path: 'leave-requests', component: LeaveRequestsComponent },
      { path: 'performance', component: PerformanceComponent },
      { path: 'settings', component: SettingsComponent },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
