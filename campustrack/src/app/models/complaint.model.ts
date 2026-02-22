export type ComplaintStatus = 'open' | 'in-progress' | 'resolved';
export type ComplaintPriority = 'low' | 'medium' | 'high';
export type ComplaintCategory =
  | 'IT Infrastructure'
  | 'Facilities'
  | 'Academic'
  | 'Hostel'
  | 'Security'
  | 'Other';

export interface Comment {
  id: string;
  author: string;
  role: 'user' | 'admin' | 'system';
  text: string;
  timestamp: Date;
  initials: string;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  location?: string;
  raisedBy: string;
  raisedByInitials: string;
  assignedTo?: string;
  createdAt: Date;
  updatedAt: Date;
  comments: Comment[];
  attachments?: number;
}

export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  initials: string;
  department?: string;
  rollNo?: string;
}
