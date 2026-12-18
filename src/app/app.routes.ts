import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { ForgotPasswordComponent } from './features/auth/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './features/auth/reset-password/reset-password.component';

import { DashboardComponent } from './features/dashboard/dashboard.component';

import { EmployeeListComponent } from './features/employees/employee-list/employee-list.component';
import { EmployeeFormComponent } from './features/employees/employee-form/employee-form.component';

import { DepartmentListComponent } from './features/departments/department-list/department-list.component';
import { DepartmentFormComponent } from './features/departments/department-form/department-form.component';

import { DesignationListComponent } from './features/designations/designation-list/designation-list.component';
import { DesignationFormComponent } from './features/designations/designation-form/designation-form.component';

import { UserListComponent } from './features/users/user-list/user-list.component';
import { UserFormComponent } from './features/users/user-form/user-form.component';

import { authGuard } from './core/guards/auth.guard';
import { MainLayoutComponent } from './layouts/main-layout/main-layout.component';
import { ChangePasswordComponent } from './features/auth/change-password/change-password.component';

export const routes: Routes = [
    { path: 'login', component: LoginComponent },
    { path: 'forgot-password', component: ForgotPasswordComponent },
    { path: 'reset-password', component: ResetPasswordComponent },

    {
        path: '',
        component: MainLayoutComponent,
        canActivate: [authGuard],
        children: [
            { path: 'dashboard', component: DashboardComponent },

            { path: 'employees', component: EmployeeListComponent },
            { path: 'employees/new', component: EmployeeFormComponent },
            { path: 'employees/edit/:id', component: EmployeeFormComponent },

            { path: 'departments', component: DepartmentListComponent },
            { path: 'departments/new', component: DepartmentFormComponent },
            { path: 'departments/edit/:id', component: DepartmentFormComponent },

            { path: 'designations', component: DesignationListComponent },
            { path: 'designations/new', component: DesignationFormComponent },
            { path: 'designations/edit/:id', component: DesignationFormComponent },

            { path: 'users', component: UserListComponent },
            { path: 'users/new', component: UserFormComponent },

            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

            { path: 'change-password', component: ChangePasswordComponent }
        ]
    },

    { path: '**', redirectTo: 'login' }
];
