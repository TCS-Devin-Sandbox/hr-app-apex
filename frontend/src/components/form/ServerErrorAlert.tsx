import Alert from '@mui/material/Alert';

/** Form-level error of the server (409 conflict, 403, network, ...). Renders nothing without a message. */
export function ServerErrorAlert({ message }: { message: string | null | undefined }) {
  if (!message) return null;
  return <Alert severity="error">{message}</Alert>;
}
