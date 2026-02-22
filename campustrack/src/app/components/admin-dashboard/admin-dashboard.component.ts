import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NavbarComponent } from '../shared/navbar/navbar.component';
import { ComplaintService } from '../../services/complaint.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css'],
})
export class AdminDashboardComponent {
  complaintService = inject(ComplaintService);
  router = inject(Router);

  searchQuery = signal('');
  statusFilter = signal('all');

  stats = this.complaintService.stats;

  filtered = computed(() =>
    this.complaintService.filterComplaints(this.statusFilter(), 'all', this.searchQuery())
  );

  onSearch(val: string) { this.searchQuery.set(val); }
  setStatus(s: string) { this.statusFilter.set(s); }
  viewDetail(id: string) { this.router.navigate(['/complaint', id]); }

  formatDate(d: Date): string {
    return new Date(d).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
  }
}
