export function renderErrorPage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error ?? "Errore interno");
  return `<!doctype html>
<html lang="it">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Errore - Eventi Val Pellice</title>
  </head>
  <body style="font-family: system-ui, sans-serif; padding: 2rem;">
    <h1>Si è verificato un errore</h1>
    <p>${message.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>
  </body>
</html>`;
}
