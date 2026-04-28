import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import {
  clearCurrentUserEmail,
  formatDate,
  getCurrentUserEmail,
  getUsers,
  type UserRecord,
} from '../../shared/user-store';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [],
  template: `
    <main class="container" style="max-width: 1100px;">
      <section class="list-wrapper">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin-bottom: 1.5rem;">
          <h2 style="margin: 0; text-align: left;">User Profile</h2>
          <button
            type="button"
            (click)="logout()"
            style="width: auto; margin: 0; padding: 0.65rem 1.2rem; background: #ef4444;"
          >
            Logout
          </button>
        </div>

        @if (currentUser) {
          <div class="form-wrapper" style="box-shadow: none; padding: 1.4rem; margin-bottom: 1.8rem;">
            <h3 style="margin-bottom: 1rem;">Personal Information</h3>
            <div class="form-row">
              <div class="form-group">
                <label>Name</label>
                <strong>{{ currentUser.firstName }} {{ currentUser.lastName }}</strong>
              </div>
              <div class="form-group">
                <label>Email</label>
                <strong>{{ currentUser.email }}</strong>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Phone</label>
                <strong>{{ currentUser.phone }}</strong>
              </div>
              <div class="form-group">
                <label>Gender</label>
                <strong>{{ currentUser.gender }}</strong>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Date of Birth</label>
                <strong>{{ formatDate(currentUser.dob) }}</strong>
              </div>
            </div>

            <div class="form-group" style="margin-bottom: 0;">
              <label>Address</label>
              <strong>{{ currentUser.address }}</strong>
            </div>
          </div>
        }

        <h3 style="font-size: 2rem; margin-bottom: 1rem;">All Registered Users</h3>
        <div class="table-container">
          @if (users.length) {
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Gender</th>
                  <th>Reg Date</th>
                </tr>
              </thead>
              <tbody>
                @for (user of users; track user.email) {
                  <tr>
                    <td>{{ user.firstName }} {{ user.lastName }}</td>
                    <td>{{ user.email }}</td>
                    <td>{{ user.phone }}</td>
                    <td>{{ user.gender }}</td>
                    <td>{{ formatDate(user.registeredAt) }}</td>
                  </tr>
                }
              </tbody>
            </table>
          } @else {
            <p class="empty-state">No users found.</p>
          }
        </div>
      </section>
    </main>
  `,
})
export class ProfileComponent implements OnInit {
  public users: UserRecord[] = [];
  public currentUser: UserRecord | null = null;

  public constructor(private readonly router: Router) {}

  public ngOnInit(): void {
    this.users = getUsers();

    const email = getCurrentUserEmail();
    if (!email) {
      void this.router.navigate(['/login']);
      return;
    }

    this.currentUser = this.users.find((user) => user.email.toLowerCase() === email.toLowerCase()) ?? null;
    if (!this.currentUser) {
      clearCurrentUserEmail();
      void this.router.navigate(['/login']);
    }
  }

  public formatDate(value: string): string {
    return formatDate(value);
  }

  public logout(): void {
    clearCurrentUserEmail();
    void this.router.navigate(['/login']);
  }
}
