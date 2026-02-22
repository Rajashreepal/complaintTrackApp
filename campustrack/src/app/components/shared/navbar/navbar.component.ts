import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { ToastService } from '../../../services/toast.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
})
export class NavbarComponent {
  auth = inject(AuthService);
  toast = inject(ToastService);
  showLogoutModal = signal(false);

  get user() { return this.auth.currentUser(); }
  get isAdmin() { return this.auth.isAdmin(); }

  openLogout() { this.showLogoutModal.set(true); }
  closeLogout() { this.showLogoutModal.set(false); }

  confirmLogout() {
    this.closeLogout();
    this.auth.logout();
    this.toast.show('👋', 'Signed out successfully. See you soon!', 'var(--inprog)');
  }
}
