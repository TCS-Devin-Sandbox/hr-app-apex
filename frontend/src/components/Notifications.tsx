import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import Alert, { type AlertColor } from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import { errorMessage } from '../api/client';

interface Notification {
  key: number;
  message: string;
  severity: AlertColor;
}

export interface Notify {
  success(message: string): void;
  info(message: string): void;
  /** Accepts a text or any thrown value (uses the API error message). */
  error(error: unknown): void;
}

const NotifyContext = createContext<Notify | null>(null);

/** Snackbar for success and error messages of actions (the APEX success message area). */
export function NotificationProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<Notification | null>(null);
  const show = useCallback((message: string, severity: AlertColor) => {
    setCurrent({ key: Date.now(), message, severity });
  }, []);
  const notify = useMemo<Notify>(
    () => ({
      success: (message) => show(message, 'success'),
      info: (message) => show(message, 'info'),
      error: (error) => show(typeof error === 'string' ? error : errorMessage(error), 'error'),
    }),
    [show],
  );
  return (
    <NotifyContext.Provider value={notify}>
      {children}
      <Snackbar
        key={current?.key}
        open={current !== null}
        autoHideDuration={current?.severity === 'error' ? 8000 : 4000}
        onClose={(_event, reason) => {
          if (reason !== 'clickaway') setCurrent(null);
        }}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {current ? (
          <Alert severity={current.severity} variant="filled" onClose={() => setCurrent(null)}>
            {current.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </NotifyContext.Provider>
  );
}

export function useNotify(): Notify {
  const value = useContext(NotifyContext);
  if (!value) throw new Error('useNotify must be used inside <NotificationProvider>');
  return value;
}
