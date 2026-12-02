import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { Logo } from '../../layout/logo';
import { Alert } from '../../shared/ui';

@Component({
  selector: 'app-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatCheckboxModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, Alert, Logo,
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['andrea@ulapstore.ph', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    remember: [true],
  });

  /** [x, y, scale] for the decorative constellation */
  protected readonly stars: [number, number, number][] = [
    [120, 230, 0.8], [260, 170, 1.0], [380, 260, 1.6], [470, 190, 0.7], [420, 400, 0.9],
    [300, 470, 1.1], [180, 420, 0.7], [530, 330, 0.5], [70, 120, 0.5], [520, 80, 0.6], [240, 330, 0.4],
  ];

  protected readonly showPassword = signal(false);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  async submit() {
    this.error.set(null);
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.loading.set(true);
    const { email, password } = this.form.getRawValue();
    try {
      const user = await this.auth.signIn(email, password);
      this.router.navigateByUrl('/dashboard');
      this.toast.success(`Welcome back, ${user.name.split(' ')[0]}`, { message: 'You have 3 new notifications.' });
    } catch (e) {
      this.error.set((e as Error).message);
    } finally {
      this.loading.set(false);
    }
  }
}
