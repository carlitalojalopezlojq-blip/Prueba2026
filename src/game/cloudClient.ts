export function getOfficialServer(): string {
  const configured = import.meta.env.VITE_EVO_SERVER || '';
  if (/^wss?:\/\//.test(configured)) return configured;
  return '';
}

export function getDefaultSameOriginWs(): string {
  if (typeof window === 'undefined') return 'ws://localhost:3000';
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}`;
}

export function resolveEndpoint(customServer?: string): string {
  const official = getOfficialServer();
  if (official) return official;
  const trimmed = (customServer ?? localStorage.getItem('server') ?? '').trim();
  if (/^wss?:\/\//.test(trimmed)) return trimmed;
  return getDefaultSameOriginWs();
}

export function tokenForUrl(url: string): string {
  const token = localStorage.getItem('evoAccountToken') || '';
  const host = localStorage.getItem('evoAccountHost') || '';
  if (!token) return '';
  if (!host || host === url) return token;
  return '';
}

export function isValidWsUrl(url: string): boolean {
  return /^wss?:\/\/.+/.test(url);
}

export function cloudRequest<T = any>(
  action: string,
  data: Record<string, any> = {},
  onStatus?: (text: string) => void,
  customServer?: string,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const url = resolveEndpoint(customServer);
    if (!isValidWsUrl(url)) {
      return reject(new Error('Servidor online aún no configurado.'));
    }
    const deadline = Date.now() + 90000;
    let conn: WebSocket | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let finished = false;
    let sent = false;

    function finish(error: Error | null, value?: T) {
      if (finished) return;
      finished = true;
      if (timer) clearTimeout(timer);
      if (conn) {
        conn.onclose = conn.onerror = conn.onmessage = conn.onopen = null;
        try {
          conn.close();
        } catch {
          // ignore
        }
      }
      if (error) reject(error);
      else resolve(value as T);
    }

    function retry() {
      if (finished) return;
      if (sent) {
        return finish(
          new Error(
            'Conexión interrumpida. Si estabas creando una cuenta, prueba iniciar sesión antes de repetir.',
          ),
        );
      }
      if (Date.now() >= deadline) {
        return finish(new Error('Servidor sin respuesta. Intenta nuevamente.'));
      }
      if (timer) clearTimeout(timer);
      if (conn) {
        conn.onclose = conn.onerror = conn.onopen = conn.onmessage = null;
        try {
          conn.close();
        } catch {
          // ignore
        }
      }
      onStatus?.('Iniciando servidor…');
      timer = setTimeout(attempt, 1800);
    }

    function attempt() {
      if (finished) return;
      try {
        conn = new WebSocket(url);
      } catch {
        return finish(new Error('Dirección del servidor inválida'));
      }
      timer = setTimeout(retry, Math.min(15000, Math.max(1000, deadline - Date.now())));
      conn.onopen = () => {
        if (timer) clearTimeout(timer);
        try {
          conn!.send(
            JSON.stringify({
              type: 'account',
              action,
              token: tokenForUrl(url),
              ...data,
            }),
          );
          sent = true;
        } catch {
          retry();
          return;
        }
        timer = setTimeout(
          () => finish(new Error('El servidor no respondió. Comprueba tu cuenta antes de repetir.')),
          30000,
        );
      };
      conn.onmessage = (e) => {
        try {
          const m = JSON.parse(String(e.data));
          if (m.account) finish(m.error ? new Error(m.error) : null, m as T);
        } catch {
          // ignore malformed packet
        }
      };
      conn.onerror = retry;
      conn.onclose = retry;
    }

    attempt();
  });
}

export function friends82Request<T = any>(token: string, customServer?: string): Promise<T> {
  return new Promise((resolve, reject) => {
    let ws: WebSocket | null = null;
    let done = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const finish = (err: Error | null, v?: T) => {
      if (done) return;
      done = true;
      if (timer) clearTimeout(timer);
      if (ws) {
        ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null;
        try {
          ws.close();
        } catch {
          // ignore
        }
      }
      if (err) reject(err);
      else resolve(v as T);
    };

    try {
      ws = new WebSocket(resolveEndpoint(customServer));
    } catch (e) {
      finish(e instanceof Error ? e : new Error('Sin conexión social'));
      return;
    }

    timer = setTimeout(() => finish(new Error('Sin conexión social')), 10000);
    ws.onopen = () => ws?.send(JSON.stringify({ type: 'account', action: 'friends82', token }));
    ws.onmessage = (e) => {
      try {
        const m = JSON.parse(String(e.data));
        if (m.account) finish(m.error ? new Error(m.error) : null, m as T);
      } catch {
        // ignore
      }
    };
    ws.onclose = ws.onerror = () => finish(new Error('Sin conexión social'));
  });
}
