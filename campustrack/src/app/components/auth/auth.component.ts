import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { UserRole } from '../../models/complaint.model';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.css'],
})
export class AuthComponent {
  auth = inject(AuthService);
  toast = inject(ToastService);

  activeTab = signal<'login' | 'register'>('login');

  // Login form
  loginEmail = '';
  loginPassword = '';
  loginRole = signal<UserRole>('user');
  showLoginPassword = signal(false);
  rememberMe = false;

  // Register form
  regFirstName = '';
  regLastName = '';
  regEmail = '';
  regRollNo = '';
  regDepartment = '';
  regRole = signal<UserRole>('user');
  regPassword = '';
  regConfirmPassword = '';
  showRegPassword = signal(false);
  passwordStrength = signal(0);
  passwordStrengthLabel = signal('');
  passwordStrengthColor = signal('');

  setTab(tab: 'login' | 'register') { this.activeTab.set(tab); }
  setLoginRole(role: UserRole) { this.loginRole.set(role); }
  setRegRole(role: UserRole) { this.regRole.set(role); }

  toggleLoginPass() { this.showLoginPassword.update(v => !v); }
  toggleRegPass() { this.showRegPassword.update(v => !v); }

  checkStrength() {
    const val = this.regPassword;
    if (!val) { this.passwordStrength.set(0); this.passwordStrengthLabel.set(''); return; }
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;
    const map = [
      { pct: 20, label: 'Weak', color: 'var(--open)' },
      { pct: 45, label: 'Fair', color: 'var(--inprog)' },
      { pct: 70, label: 'Good', color: 'var(--inprog)' },
      { pct: 100, label: 'Strong 💪', color: 'var(--resolved)' },
    ];
    const s = map[Math.min(score - 1, 3)] || map[0];
    this.passwordStrength.set(s.pct);
    this.passwordStrengthLabel.set(s.label);
    this.passwordStrengthColor.set(s.color);
  }

  doLogin() {
    const email = this.loginEmail.trim() || 'aryan.kumar@campus.edu';
    const password = this.loginPassword.trim() || 'password';
    
    if (!email || !password) {
      this.toast.show('⚠️', 'Please enter email and password', 'var(--inprog)');
      return;
    }
    
    this.auth.login(email, password, this.loginRole()).then(success => {
      if (success) {
        this.toast.show('👋', `Welcome back!`, 'var(--resolved)');
      } else {
        this.toast.show('❌', 'Login failed. Please check your credentials.', 'var(--open)');
      }
    });
  }

  doRegister() {
    const data = {
      firstName: this.regFirstName,
      lastName: this.regLastName,
      email: this.regEmail,
      password: this.regPassword,
      rollNo: this.regRollNo,
      department: this.regDepartment,
      role: this.regRole()
    };
    this.auth.register(data).then(success => {
      if (success) {
        this.setTab('login');
        this.toast.show('✅', 'Account created! Please sign in.', 'var(--resolved)');
      } else {
        this.toast.show('❌', 'Registration failed. Email may already exist.', 'var(--open)');
      }
    });
  }
}
