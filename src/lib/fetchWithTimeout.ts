const TRANSIENT_STATUSES = new Set([429, 502, 503, 504]);

export async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = 15_000
): Promise<Response> {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new RangeError("fetchWithTimeout requires a positive finite timeoutMs");
  }
  const safeTimeoutMs = Math.min(timeoutMs, 120_000);
  const controller = new AbortController();
  const externalSignal = init.signal;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  const timer = setTimeout(() => controller.abort(), safeTimeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }
}

export async function fetchWithRetry(
  input: RequestInfo | URL,
  init: RequestInit = {},
  opts: { timeoutMs?: number; maxRetries?: number; baseDelayMs?: number } = {}
): Promise<Response> {
  const timeoutMs = opts.timeoutMs ?? 12_000;
  const maxRetries = Math.min(Math.max(opts.maxRetries ?? 2, 0), 3);
  const baseDelayMs = opts.baseDelayMs ?? 350;

  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetchWithTimeout(input, init, timeoutMs);
      if (res.ok || !TRANSIENT_STATUSES.has(res.status) || attempt === maxRetries) {
        return res;
      }
    } catch (err) {
      lastError = err;
      if (init.signal?.aborted || attempt === maxRetries) {
        throw err;
      }
    }

    const jitter = Math.floor(Math.random() * 180);
    const delay = baseDelayMs * Math.pow(2, attempt) + jitter;
    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  throw lastError instanceof Error ? lastError : new Error("Request failed");
}
