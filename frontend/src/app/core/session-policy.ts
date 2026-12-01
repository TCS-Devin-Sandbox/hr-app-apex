import { HttpErrorResponse, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { errorsFrom, Role } from './services/api.service';
import { SessionService } from './services/session.service';

// APEX: f101 application authorization schemes, export/f101/readable/application/shared_components/authorizations.yaml:2.
// ASSUMPTION: A2, A7, A19.
@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(private session: SessionService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    if (!this.session.user()) return this.router.createUrlTree(['/login'], { queryParams: { returnTo: state.url } });
    return this.session.has(route.data['role'] as Role) || this.router.createUrlTree(['/']);
  }
}

// APEX: f101 Oracle APEX Accounts, export/f101/readable/application/shared_components/authentications.yaml:20.
// ASSUMPTION: A31, A32.
@Injectable()
export class SessionInterceptor implements HttpInterceptor {
  constructor(private session: SessionService, private router: Router) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler) {
    if (!request.url.startsWith(environment.apiUrl + '/')) return next.handle(request);
    const login = request.url === environment.apiUrl + '/auth/login';
    const token = this.session.token();
    return next.handle(token && !login ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : request).pipe(
      catchError((error: unknown) => {
        if (error instanceof HttpErrorResponse && !login && (error.status === 401 || error.status === 403)) {
          if (error.status === 401) {
            this.session.clear();
            void this.router.navigate(['/login'], { queryParams: { returnTo: this.router.url } });
          }
          this.session.setNotice(errorsFrom(error).map(item => item.message).join(' '));
        }
        return throwError(() => error);
      }),
    );
  }
}
