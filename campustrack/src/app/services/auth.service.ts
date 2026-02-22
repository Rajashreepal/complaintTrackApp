import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { User, UserRole } from '../models/complaint.model';
import { environment } from '../../environments/environment';

interface AuthResponse {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  initials: string;
  department?: string;
  rollNo?: string;
  token: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = environment.apiUrl;
  private _currentUser = signal<User | null>(null);
  currentUser = this._currentUser.asReadonly();

  constructor(private router: Router, private http: HttpClient) {
    this.loadUserFromStorage();
  }

  private loadUserFromStorage(): void {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (token && userStr) {
      this._currentUser.set(JSON.parse(userStr));
    }
  }

  async login(email: string, password: string, role: UserRole): Promise<boolean> {
    try {
      console.log('Login attempt:', { email, password: '***', role });
      const response = await firstValueFrom(
        this.http.post<AuthResponse>(`${this.apiUrl}/auth/login`, { email, password, role })
      );
      console.log('Login response:', response);

      const user: User = {
        id: response.id,
        name: response.name,
        email: response.email,
        role: response.role,
        initials: response.initials,
        department: response.department,
        rollNo: response.rollNo,
      };

      this._currentUser.set(user);
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(user));

      if (role === 'admin') {
        this.router.navigate(['/admin']);
      } else {
        this.router.navigate(['/dashboard']);
      }
      return true;
    } catch (error: any) {
      console.error('Login failed:', error);
      console.error('Error status:', error.status);
      console.error('Error message:', error.error);
      return false;
    }
  }

  async register(data: any): Promise<boolean> {
    try {
      const response = await firstValueFrom(
        this.http.post<AuthResponse>(`${this.apiUrl}/auth/register`, data)
      );

      const user: User = {
        id: response.id,
        name: response.name,
        email: response.email,
        role: response.role,
        initials: response.initials,
        department: response.department,
        rollNo: response.rollNo,
      };

      this._currentUser.set(user);
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(user));

      return true;
    } catch (error) {
      console.error('Registration failed:', error);
      return false;
    }
  }

  logout(): void {
    this._currentUser.set(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/auth']);
  }

  isLoggedIn(): boolean {
    return this._currentUser() !== null;
  }

  isAdmin(): boolean {
    return this._currentUser()?.role === 'admin';
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }
}
