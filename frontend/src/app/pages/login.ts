import { ChangeDetectionStrategy, Component, DestroyRef, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { environment } from '../../environments/environment';
import { errorsFrom, FieldError } from '../core/services/api.service';
import { SessionService } from '../core/services/session.service';
import { FormFields, Errors } from '../shared/form-fields';
import { makeForm } from '../shared/rules';
import { loginFields } from './data/apex-fields';

const rememberKey = 'hr-app-remembered-user';

// APEX: f101 P9999 Login, Remember username and Set/Get Username Cookie,
// export/f101/readable/application/pages/p09999.yaml:35,189,241–244,281,352,410.
// ASSUMPTION: A30, A32 (backend supplies credentials errors and has no refresh operation).
// ASSUMPTION: A38 (deployment enables username persistence explicitly; the JWT remains in memory).
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, FormFields, Errors],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="panel login-panel">
      <h1>HR APP</h1>
      <app-errors [errors]="errors()" />
      <form [formGroup]="form" (ngSubmit)="submit()">
        <app-form-fields [fields]="fields" [form]="form" [errors]="errors()" />
        <button type="submit" class="primary" [disabled]="busy()">Sign In</button>
      </form>
    </section>
  `,
})
export class LoginPage {
  private readonly rememberEnabled = environment.persistentCookiesEnabled && navigator.cookieEnabled;
  private readonly rememberedUsername = this.rememberEnabled ? localStorage.getItem(rememberKey) : null;
  readonly fields = loginFields.filter(field => this.rememberEnabled || field.key !== 'remember');
  readonly form = makeForm(this.fields, {
    username: this.rememberedUsername ?? '',
    remember: this.rememberedUsername !== null,
  });
  readonly errors = signal<FieldError[]>([]);
  readonly busy = signal(false);

  constructor(private session: SessionService, private router: Router, private route: ActivatedRoute, private destroyRef: DestroyRef) {}

  submit() {
    this.busy.set(true);
    this.errors.set([]);
    const { username, password, remember } = this.form.getRawValue();
    this.session.signIn(username ?? '', password ?? '').pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        if (this.rememberEnabled) {
          if (remember) localStorage.setItem(rememberKey, username);
          else localStorage.removeItem(rememberKey);
        }
        const target = this.route.snapshot.queryParamMap.get('returnTo');
        void this.router.navigateByUrl(target?.startsWith('/') && !target.startsWith('//') && !target.startsWith('/login') ? target : '/');
      },
      error: error => { this.errors.set(errorsFrom(error)); this.busy.set(false); },
    });
  }
}
