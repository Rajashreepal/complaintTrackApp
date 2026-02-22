import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NavbarComponent } from '../shared/navbar/navbar.component';
import { ComplaintService } from '../../services/complaint.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { ComplaintStatus } from '../../models/complaint.model';

@Component({
  selector: 'app-complaint-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './complaint-detail.component.html',
  styleUrls: ['./complaint-detail.component.css'],
})
export class ComplaintDetailComponent {
  route = inject(ActivatedRoute);
  router = inject(Router);
  complaintService = inject(ComplaintService);
  auth = inject(AuthService);
  toast = inject(ToastService);

  id = this.route.snapshot.paramMap.get('id')!;

  complaint = computed(() => this.complaintService.getById(this.id));
  isAdmin = this.auth.isAdmin();
  user = this.auth.currentUser();

  newComment = '';
  adminStatus = signal<ComplaintStatus>('in-progress');
  assignee = '';
  adminNote = '';

  ngOnInit() {
    const c = this.complaint();
    if (c) this.adminStatus.set(c.status);
  }

  goBack() { this.router.navigate(['/dashboard']); }

  postComment() {
    if (!this.newComment.trim()) return;
    const user = this.user!;
    this.complaintService.addComment(
      this.id, this.newComment, user.name,
      this.isAdmin ? 'admin' : 'user', user.initials
    );
    this.newComment = '';
    this.toast.show('💬', 'Comment posted!', 'var(--accent3)');
  }

  saveChanges() {
    if (this.adminStatus() !== this.complaint()?.status) {
      this.complaintService.updateStatus(this.id, this.adminStatus(), this.user?.name || 'Admin');
    }
    if (this.assignee) {
      this.complaintService.assignTo(this.id, this.assignee);
    }
    if (this.adminNote.trim()) {
      this.complaintService.addComment(this.id, this.adminNote, this.user?.name || 'Admin', 'admin', this.user?.initials || 'AD');
      this.adminNote = '';
    }
    this.toast.show('✅', 'Changes saved successfully!', 'var(--resolved)');
  }

  setStatus(s: ComplaintStatus) { this.adminStatus.set(s); }

  formatTime(date: Date): string {
    return new Date(date).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
}
