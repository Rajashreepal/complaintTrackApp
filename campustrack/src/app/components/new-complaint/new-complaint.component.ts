import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NavbarComponent } from '../shared/navbar/navbar.component';
import { ComplaintService } from '../../services/complaint.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { ComplaintCategory, ComplaintPriority } from '../../models/complaint.model';

@Component({
  selector: 'app-new-complaint',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './new-complaint.component.html',
  styleUrls: ['./new-complaint.component.css'],
})
export class NewComplaintComponent {
  complaintService = inject(ComplaintService);
  auth = inject(AuthService);
  toast = inject(ToastService);
  router = inject(Router);

  categories: { value: ComplaintCategory; icon: string; desc: string }[] = [
    { value: 'IT Infrastructure', icon: '💻', desc: 'Wi-Fi, systems, software' },
    { value: 'Facilities', icon: '🏛️', desc: 'Maintenance, utilities' },
    { value: 'Academic', icon: '📚', desc: 'Grades, exams, faculty' },
    { value: 'Hostel', icon: '🏠', desc: 'Accommodation, mess' },
    { value: 'Security', icon: '🔒', desc: 'Safety, access control' },
    { value: 'Other', icon: '📦', desc: 'Anything else' },
  ];

  selectedCategory = signal<ComplaintCategory | null>(null);
  selectedPriority = signal<ComplaintPriority>('medium');
  title = '';
  description = '';
  location = '';

  selectCategory(cat: ComplaintCategory) { this.selectedCategory.set(cat); }
  selectPriority(p: ComplaintPriority) { this.selectedPriority.set(p); }

  submit() {
    const user = this.auth.currentUser();
    if (!user || !this.selectedCategory() || !this.title || !this.description) {
      this.toast.show('⚠️', 'Please fill all required fields.', 'var(--inprog)');
      return;
    }
    this.complaintService.addComplaint({
      title: this.title,
      description: this.description,
      category: this.selectedCategory()!,
      priority: this.selectedPriority(),
      status: 'open',
      location: this.location,
      raisedBy: user.name,
      raisedByInitials: user.initials,
    }).then(result => {
      if (result) {
        this.toast.show('✅', 'Complaint submitted successfully!', 'var(--resolved)');
        this.router.navigate(['/dashboard']);
      } else {
        this.toast.show('❌', 'Failed to submit complaint.', 'var(--open)');
      }
    });
  }

  cancel() { this.router.navigate(['/dashboard']); }
}
