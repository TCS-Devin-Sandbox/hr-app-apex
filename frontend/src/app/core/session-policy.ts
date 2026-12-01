import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { errorsFrom, Role } from './services/api.service';
import { SessionService } from './services/session.service';

// APEX: f101 application authorization schemes, export/f101/readable/application/shared_components/authorizations.yaml:2.
// ASSUMPTION: A2, A7, A19.
export const requireRole: CanActivateFn = (route, state) => {
  const session = inject(SessionService);
  const router = inject(Router);
  if (!session.user()) return router.createUrlTree(['/login'], { queryParams: { returnTo: state.url } });
  return session.has(route.data['role'] as Role) || router.createUrlTree(['/']);
};

// APEX: f101 Oracle APEX Accounts, export/f101/readable/application/shared_components/authentications.yaml:20.
// ASSUMPTION: A31, A32.
export const sessionInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(environment.apiUrl + '/')) return next(request);
  const session = inject(SessionService);
  const router = inject(Router);
  const login = request.url === environment.apiUrl + '/auth/login';
  const token = session.token();
  return next(token && !login ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : request).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && !login && (error.status === 401 || error.status === 403)) {
        if (error.status === 401) {
          session.clear();
          void router.navigate(['/login'], { queryParams: { returnTo: router.url } });
        }
        session.setNotice(errorsFrom(error).map(item => item.message).join(' '));
      }
      return throwError(() => error);
    }),
  );
};
