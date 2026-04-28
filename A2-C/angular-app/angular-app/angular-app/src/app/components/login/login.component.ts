import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { findUserByEmail, getUsers, setCurrentUserEmail } from '../../shared/user-store';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <main class="container">
      <section class="form-wrapper" style="max-width: 520px; margin: 0 auto;">
        <h2>Welcome Back</h2>
        <p class="subtitle">Please login to your account.</p>

        <form (ngSubmit)="onSubmit()" #loginForm="ngForm">
          <div class="form-group">
            <label for="email">Email Address</label>
            <input
              id="email"
              name="email"
              type="email"
              [(ngModel)]="email"
              required
              [class.invalid]="submitted && !email"
            />
            <span class="error-message">{{ submitted && !email ? 'Email is required' : '' }}</span>
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              [(ngModel)]="password"
              required
              [class.invalid]="submitted && !password"
            />
            <span class="error-message">{{ submitted && !password ? 'Password is required' : '' }}</span>
          </div>

          <span class="error-message" style="margin-top: 0.25rem;">{{ errorMessage }}</span>

          <button type="submit">Login</button>

          <div class="links">
            <span>Don't have an account? </span>
            <a routerLink="/register">Register here</a>
          </div>
        </form>
      </section>
    </main>
  `,
})
export class LoginComponent {
  public email = '';
  public password = '';
  public submitted = false;
  public errorMessage = '';

  public constructor(private readonly router: Router) {}

  public onSubmit(): void {
    this.submitted = true;
    this.errorMessage = '';

    if (!this.email.trim() || !this.password) {
      return;
    }

    const users = getUsers();
    const user = findUserByEmail(users, this.email);

    if (!user || user.password !== this.password) {
      this.errorMessage = 'Invalid email or password';
      return;
    }

    setCurrentUserEmail(user.email);
    void this.router.navigate(['/profile']);
  }
}
