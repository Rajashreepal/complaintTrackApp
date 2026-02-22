import { Injectable, signal, computed } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Complaint, ComplaintStatus, Comment } from '../models/complaint.model';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ComplaintService {
  private apiUrl = environment.apiUrl;
  private _complaints = signal<Complaint[]>([]);

  complaints = this._complaints.asReadonly();

  stats = computed(() => {
    const all = this._complaints();
    return {
      total: all.length,
      open: all.filter(c => c.status === 'open').length,
      inProgress: all.filter(c => c.status === 'in-progress').length,
      resolved: all.filter(c => c.status === 'resolved').length,
    };
  });

  constructor(private http: HttpClient, private authService: AuthService) {
    this.loadComplaints();
  }

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  async loadComplaints(): Promise<void> {
    try {
      const complaints = await firstValueFrom(
        this.http.get<Complaint[]>(`${this.apiUrl}/complaints`, { headers: this.getHeaders() })
      );
      this._complaints.set(complaints.map(c => ({
        ...c,
        createdAt: new Date(c.createdAt),
        updatedAt: new Date(c.updatedAt),
        comments: c.comments.map(comment => ({
          ...comment,
          timestamp: new Date(comment.timestamp)
        }))
      })));
    } catch (error) {
      console.error('Failed to load complaints:', error);
    }
  }

  getById(id: string): Complaint | undefined {
    return this._complaints().find(c => c.id === id);
  }

  async addComplaint(complaint: Omit<Complaint, 'id' | 'createdAt' | 'updatedAt' | 'comments'>): Promise<Complaint | null> {
    try {
      const newComplaint = await firstValueFrom(
        this.http.post<Complaint>(`${this.apiUrl}/complaints`, complaint, { headers: this.getHeaders() })
      );
      await this.loadComplaints();
      return newComplaint;
    } catch (error) {
      console.error('Failed to add complaint:', error);
      return null;
    }
  }

  async updateStatus(id: string, status: ComplaintStatus, adminName: string): Promise<void> {
    try {
      await firstValueFrom(
        this.http.put(`${this.apiUrl}/complaints/${id}/status`, { status, adminName }, { headers: this.getHeaders() })
      );
      await this.loadComplaints();
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  }

  async addComment(id: string, text: string, author: string, role: 'user' | 'admin', initials: string): Promise<void> {
    try {
      await firstValueFrom(
        this.http.post(`${this.apiUrl}/complaints/${id}/comments`, { text, author, role, initials }, { headers: this.getHeaders() })
      );
      await this.loadComplaints();
    } catch (error) {
      console.error('Failed to add comment:', error);
    }
  }

  async assignTo(id: string, assignee: string): Promise<void> {
    try {
      await firstValueFrom(
        this.http.put(`${this.apiUrl}/complaints/${id}/assign`, { assignedTo: assignee }, { headers: this.getHeaders() })
      );
      await this.loadComplaints();
    } catch (error) {
      console.error('Failed to assign complaint:', error);
    }
  }

  filterComplaints(status: string, priority: string, search: string): Complaint[] {
    return this._complaints().filter(c => {
      const matchStatus = !status || status === 'all' || c.status === status;
      const matchPriority = !priority || priority === 'all' || c.priority === priority;
      const matchSearch =
        !search ||
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.id.toLowerCase().includes(search.toLowerCase()) ||
        c.category.toLowerCase().includes(search.toLowerCase());
      return matchStatus && matchPriority && matchSearch;
    });
  }
}
