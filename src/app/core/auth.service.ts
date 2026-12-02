import { Injectable, computed, signal } from '@angular/core';

export interface User {
  name: string;
  email: string;
  role: string;
}

const STORAGE_KEY = 'ulap.session';

/**
 * Mock auth for the template. Replace `signIn` with a call to your API
 * (e.g. HttpClient.post('/api/login', ...)) and store the real token.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = signal<User | null>(this.restore());
  readonly isSignedIn = computed(() => this.user() !== null);

  async signIn(email: string, password: string): Promise<User> {
    await new Promise((r) => setTimeout(r, 700)); // simulate network
    if (password.length < 6) {
      throw new Error('That email and password don’t match. Check them and try again.');
    }
    const user: User = { name: 'Andrea Reyes', email, role: 'Store manager' };
    this.user.set(user);
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(user)); } catch {}
    return user;
  }

  signOut() {
    this.user.set(null);
    try { sessionStorage.removeItem(STORAGE_KEY); } catch {}
  }

  private restore(): User | null {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }
}
