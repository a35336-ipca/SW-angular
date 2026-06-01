import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly STORAGE_KEY = 'stockwatch-authenticated';
  private readonly USER = {
    email: 'user@email.com',
    password: '1234',
  };

  authentication$ = new BehaviorSubject<boolean>(false);

  get exampleEmail(): string {
    return this.USER.email;
  }

  get examplePassword(): string {
    return this.USER.password;
  }

  constructor() {
    const isAuthenticated = localStorage.getItem(this.STORAGE_KEY) === 'true';
    this.authentication$.next(isAuthenticated);
  }

  login(email: string, password: string): boolean {
    const shouldAuthenticate =
      email.trim().toLowerCase() === this.USER.email &&
      password === this.USER.password;

    if (shouldAuthenticate) {
      localStorage.setItem(this.STORAGE_KEY, 'true');
      this.authentication$.next(true);
      return true;
    }

    return false;
  }

  logout(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.authentication$.next(false);
  }
}
