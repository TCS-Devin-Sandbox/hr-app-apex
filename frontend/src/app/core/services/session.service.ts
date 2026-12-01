import { Injectable, signal } from '@angular/core';
import { ApiService, Login, Profile, Role, User } from './api.service';
import { switchMap, tap } from 'rxjs';

// APEX: f101 P9999 Login, export/f101/readable/application/pages/p09999.yaml:281.
// APEX: f101 Navigation Menu and Bar, export/f101/readable/application/shared_components/lists.yaml:2.
// ASSUMPTION: A2, A7, A30, A32.
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly accessToken = signal('');
  private readonly activeUser = signal<User | null>(null);
  private readonly activeProfile = signal<Profile | null>(null);
  private readonly securityNotice = signal('');
  readonly user = this.activeUser.asReadonly();
  readonly profile = this.activeProfile.asReadonly();
  readonly token = this.accessToken.asReadonly();
  readonly notice = this.securityNotice.asReadonly();

  constructor(private readonly api: ApiService) {}

  signIn(username: string, password: string) {
    this.clear();
    return this.api.call<Login>('login', { body: { username, password } }).pipe(
      tap(({ token, user }) => {
        this.accessToken.set(token);
        this.activeUser.set(user);
      }),
      switchMap(() => this.api.call<Profile>('profile')),
      tap({
        next: profile => this.activeProfile.set(profile),
        error: () => this.clear(),
      }),
    );
  }

  has(role: Role) {
    return this.user()?.roles.includes(role) ?? false;
  }

  setNotice(message: string) {
    this.securityNotice.set(message);
  }

  clear() {
    this.accessToken.set('');
    this.activeUser.set(null);
    this.activeProfile.set(null);
    this.securityNotice.set('');
  }
}
