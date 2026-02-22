import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from '../shared/navbar/navbar.component';
import { ComplaintService } from '../../services/complaint.service';
import { AuthService } from '../../services/auth.service';
import { Complaint } from '../../models/complaint.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent {
  complaintService = inject(ComplaintService);
  auth = inject(AuthService);
  router = inject(Router);

  searchQuery = signal('');
  statusFilter = signal('all');
  priorityFilter = signal('all');

  stats = this.complaintService.stats;

  filteredComplaints = computed(() =>
    this.complaintService.filterComplaints(
      this.statusFilter(),
      this.priorityFilter(),
      this.searchQuery()
    )
  );

  onSearch(val: string) { this.searchQuery.set(val); }
  setStatus(s: string) { this.statusFilter.set(s); }
  setPriority(p: string) { this.priorityFilter.set(p); }

  goToDetail(id: string) { this.router.navigate(['/complaint', id]); }
  goToNew() { this.router.navigate(['/new-complaint']); }

  getTimeAgo(date: Date): string {
    const diff = Date.now() - new Date(date).getTime();
    const hours = Math.floor(diff / 3600000);
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }
}
