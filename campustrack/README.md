# ⚡ CampusTrack — Angular Complaint Tracking Portal

A full Angular 17 frontend project for managing campus complaints, built with standalone components, signals, and lazy-loaded routes.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm 9+
- Angular CLI 17+

### Installation

```bash
# Install Angular CLI globally
npm install -g @angular/cli

# Install project dependencies
npm install

# Start development server
ng serve
```

Open your browser at `http://localhost:4200`

---

## 📁 Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── auth/                    # Login & Registration page
│   │   ├── dashboard/               # User complaint list
│   │   ├── new-complaint/           # Raise complaint form
│   │   ├── complaint-detail/        # Detail view + comments
│   │   ├── admin-dashboard/         # Admin table view
│   │   └── shared/
│   │       ├── navbar/              # Top navigation + logout
│   │       └── toast/               # Toast notification
│   ├── services/
│   │   ├── auth.service.ts          # Login / logout / session
│   │   ├── complaint.service.ts     # CRUD + filtering (signals)
│   │   └── toast.service.ts         # Toast notifications
│   ├── models/
│   │   └── complaint.model.ts       # TypeScript interfaces
│   ├── guards/
│   │   └── auth.guard.ts            # Route protection
│   ├── app.routes.ts                # Lazy-loaded routes
│   ├── app.config.ts                # Bootstrap config
│   └── app.component.ts             # Root shell
├── styles.css                       # Global design system
└── index.html
```

---

## 🔐 Auth Flow

| Role    | Login Credentials         | Access                         |
|---------|--------------------------|-------------------------------|
| Student | Any email + any password | Dashboard, New Complaint, Detail |
| Admin   | Select "Admin" role card  | + Admin Dashboard, Update Panel  |

---

## ✨ Features

### User Side
- **Login / Register** — split-panel auth with role selection (Student / Admin)
- **Password strength meter** on register
- **Dashboard** — stats overview + filterable complaint list
- **Search & Filter** — by status, priority, keyword
- **New Complaint** — category grid, priority picker, rich form
- **Complaint Detail** — status lifecycle flow, comment history

### Admin Side
- **Admin Dashboard** — stats cards + full complaints table
- **Admin Update Panel** — change status, assign, add internal note
- **Status Lifecycle** — Open → In Progress → Resolved

### Shared
- **Logout button** in navbar with confirmation modal
- **Toast notifications** — animated slide-up on all actions
- **Route Guards** — auth + admin protection

---

## 🏗️ Architecture Highlights

- **Angular 17** with standalone components (no NgModules)
- **Signals** for reactive state (`signal()`, `computed()`)
- **Lazy loading** for all routes
- **CSS variables** design system — dark theme, consistent spacing
- **Mock service** — replace with `HttpClient` calls to your backend

---

## 🔌 Connecting to a Backend

In `complaint.service.ts`, replace the signal-based mock data with `HttpClient` calls:

```typescript
// Inject HttpClient
constructor(private http: HttpClient) {}

// Replace mock with API call
getComplaints(): Observable<Complaint[]> {
  return this.http.get<Complaint[]>(`${environment.apiUrl}/complaints`);
}
```

---

## 🧪 Running Tests

```bash
ng test
```

Unit test specs should be added in `*.spec.ts` files alongside each component and service.

---

## 🏗️ Build for Production

```bash
ng build --configuration production
```

Output in `dist/campustrack/`

---

## 📦 Tech Stack

| Layer      | Technology                    |
|-----------|-------------------------------|
| Framework  | Angular 17 (Standalone)       |
| State      | Angular Signals               |
| Routing    | Angular Router (Lazy Loading) |
| Forms      | Angular FormsModule (ngModel) |
| Styling    | CSS Variables + Component CSS |
| Icons      | Emoji (no deps)               |
| Fonts      | Syne + Space Mono (Google)    |
