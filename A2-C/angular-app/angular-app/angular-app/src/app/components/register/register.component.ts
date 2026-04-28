import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import {
  findUserByEmail,
  getUsers,
  saveUsers,
  setCurrentUserEmail,
  type UserRecord,
} from '../../shared/user-store';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <main class="container">
      <section class="form-wrapper">
        <h2>Create Account</h2>
        <p class="subtitle">Please fill in your details.</p>

        <form (ngSubmit)="onSubmit()">
          <div class="form-row">
            <div class="form-group">
              <label for="firstName">First Name</label>
              <input id="firstName" name="firstName" [(ngModel)]="firstName" required [class.invalid]="submitted && !firstName.trim()" />
            </div>
            <div class="form-group">
              <label for="lastName">Last Name</label>
              <input id="lastName" name="lastName" [(ngModel)]="lastName" required [class.invalid]="submitted && !lastName.trim()" />
            </div>
            <div class="form-group">
              <label for="gender">Gender</label>
              <select id="gender" name="gender" [(ngModel)]="gender" required>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="email">Email Address</label>
              <input id="email" name="email" type="email" [(ngModel)]="email" required [class.invalid]="submitted && !email.trim()" />
            </div>
            <div class="form-group">
              <label for="phone">Phone Number</label>
              <input id="phone" name="phone" [(ngModel)]="phone" required [class.invalid]="submitted && !phone.trim()" />
            </div>
            <div class="form-group">
              <label for="dob">Date of Birth</label>
              <input id="dob" name="dob" type="date" [(ngModel)]="dob" required [class.invalid]="submitted && !dob" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="password">Password</label>
              <input id="password" name="password" type="password" [(ngModel)]="password" required [class.invalid]="submitted && !password" />
            </div>
            <div class="form-group">
              <label for="confirmPassword">Confirm Password</label>
              <input id="confirmPassword" name="confirmPassword" type="password" [(ngModel)]="confirmPassword" required [class.invalid]="submitted && (!confirmPassword || password !== confirmPassword)" />
            </div>
          </div>

          <div class="form-group">
            <label for="address">Address</label>
            <textarea id="address" name="address" rows="2" [(ngModel)]="address" required [class.invalid]="submitted && !address.trim()"></textarea>
          </div>

          <span class="error-message">{{ errorMessage }}</span>

          <button type="submit">Register</button>

          <div class="links">
            <span>Already have an account? </span>
            <a routerLink="/login">Login here</a>
          </div>
        </form>
      </section>
    </main>
  `,
})
export class RegisterComponent {
  public firstName = '';
  public lastName = '';
  public email = '';
  public phone = '';
  public gender = 'Male';
  public dob = '';
  public address = '';
  public password = '';
  public confirmPassword = '';

  public submitted = false;
  public errorMessage = '';

  public constructor(private readonly router: Router) {}

  public onSubmit(): void {
    this.submitted = true;
    this.errorMessage = '';

    if (
      !this.firstName.trim() ||
      !this.lastName.trim() ||
      !this.email.trim() ||
      !this.phone.trim() ||
      !this.dob ||
      !this.address.trim() ||
      !this.password ||
      !this.confirmPassword
    ) {
      this.errorMessage = 'Please fill all required fields';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match';
      return;
    }

    const users = getUsers();
    if (findUserByEmail(users, this.email)) {
      this.errorMessage = 'User with this email already exists';
      return;
    }

    const user: UserRecord = {
      firstName: this.firstName.trim(),
      lastName: this.lastName.trim(),
      email: this.email.trim().toLowerCase(),
      phone: this.phone.trim(),
      gender: this.gender,
      dob: this.dob,
      address: this.address.trim(),
      password: this.password,
      registeredAt: new Date().toISOString(),
    };

    users.push(user);
    saveUsers(users);
    setCurrentUserEmail(user.email);
    void this.router.navigate(['/profile']);
  }
}
