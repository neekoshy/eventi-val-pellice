let lastCapturedError: unknown = null;

export function captureError(err: unknown) {
  lastCapturedError = err;
}

export function consumeLastCapturedError(): unknown {
  const err = lastCapturedError;
  lastCapturedError = null;
  return err;
}
