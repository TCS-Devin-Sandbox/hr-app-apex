import type { FormEventHandler, ReactNode } from 'react';
import Box from '@mui/material/Box';
import Dialog, { type DialogProps } from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Drawer from '@mui/material/Drawer';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

interface OverlayProps {
  title: string;
  open?: boolean;
  onClose: () => void;
  /** makes the content a <form>; pass `form.handleSubmit(...)` */
  onSubmit?: FormEventHandler<HTMLFormElement>;
  /** buttons: Cancel, Delete, Save / Create ... */
  actions?: ReactNode;
  children: ReactNode;
}

/** APEX "modal dialog" page: a dialog over the list page that owns the route (see README, overlay routes). */
export function FormDialog({ title, open = true, onClose, onSubmit, actions, children, maxWidth = 'sm' }: OverlayProps & Pick<DialogProps, 'maxWidth'>) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth={maxWidth} fullWidth aria-label={title}>
      <Box component={onSubmit ? 'form' : 'div'} onSubmit={onSubmit} noValidate>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>{children}</Stack>
        </DialogContent>
        {actions && <DialogActions>{actions}</DialogActions>}
      </Box>
    </Dialog>
  );
}

/** APEX "drawer" page: a right-hand drawer over the list page that owns the route. */
export function FormDrawer({ title, open = true, onClose, onSubmit, actions, children, width = 520 }: OverlayProps & { width?: number }) {
  return (
    <Drawer anchor="right" open={open} onClose={onClose} PaperProps={{ sx: { width: { xs: '100%', sm: width } }, role: 'dialog', 'aria-label': title }}>
      <Box component={onSubmit ? 'form' : 'div'} onSubmit={onSubmit} noValidate sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Typography component="h2" variant="h6" sx={{ px: 3, py: 2, borderBottom: 1, borderColor: 'divider' }}>
          {title}
        </Typography>
        <Stack spacing={2} sx={{ p: 3, flex: 1, overflowY: 'auto' }}>
          {children}
        </Stack>
        {actions && (
          <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ px: 3, py: 2, borderTop: 1, borderColor: 'divider' }}>
            {actions}
          </Stack>
        )}
      </Box>
    </Drawer>
  );
}
