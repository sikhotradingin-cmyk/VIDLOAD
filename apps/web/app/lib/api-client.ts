export type ClientErrorMessages = {
  serviceUnavailable: string;
  rateLimited: string;
  timeout: string;
  network: string;
  invalidUrl: string;
  generic: string;
};

export type ParsedApiResult<T> =
  | { ok: true; data: T; requestId?: string }
  | { ok: false; code: string; message: string; status: number; requestId?: string };

const SAFE_REQ_ID_RE = /^[a-zA-Z0-9_-]{6,32}$/;

function cleanRequestId(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  return SAFE_REQ_ID_RE.test(trimmed) ? trimmed : undefined;
}

function appendRef(message: string, requestId?: string): string {
  return requestId ? `${message} (Ref: ${requestId})` : message;
}

function fallbackMessageForStatus(status: number, messages: ClientErrorMessages): { code: string; message: string } {
  if (status === 400) return { code: 'INVALID_REQUEST', message: messages.invalidUrl };
  if (status === 401 || status === 403) return { code: 'RESTRICTED_MEDIA', message: messages.generic };
  if (status === 404) return { code: 'UNAVAILABLE_MEDIA', message: messages.serviceUnavailable };
  if (status === 422) return { code: 'INTEGRATION_BLOCKED', message: messages.serviceUnavailable };
  if (status === 429) return { code: 'RATE_LIMITED', message: messages.rateLimited };
  if (status === 504) return { code: 'PROVIDER_TIMEOUT', message: messages.timeout };
  if (status >= 500) return { code: 'SERVICE_UNAVAILABLE', message: messages.serviceUnavailable };
  return { code: 'API_ERROR', message: messages.generic };
}

/**
 * Safely reads and validates any API HTTP response without blindly calling response.json().
 * Handles JSON, plain-text edge errors, HTML pages, empty bodies, and malformed JSON cleanly.
 */
export async function safeParseApiResponse<T>(
  response: Response,
  messages: ClientErrorMessages,
): Promise<ParsedApiResult<T>> {
  const headerReqId = cleanRequestId(response.headers.get('x-request-id'));
  const contentType = (response.headers.get('content-type') ?? '').toLowerCase();

  let rawText = '';
  try {
    rawText = await response.text();
  } catch {
    return {
      ok: false,
      code: 'READ_ERROR',
      message: appendRef(messages.network, headerReqId),
      status: response.status,
      ...(headerReqId ? { requestId: headerReqId } : {}),
    };
  }

  const trimmed = rawText.trim();
  const mightBeJson = contentType.includes('application/json') || trimmed.startsWith('{') || trimmed.startsWith('[');
  let parsed: unknown;
  let jsonValid = false;

  if (trimmed && mightBeJson) {
    try {
      parsed = JSON.parse(trimmed);
      jsonValid = true;
    } catch {
      jsonValid = false;
    }
  }

  if (response.ok) {
    if (!jsonValid || !parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {
        ok: false,
        code: 'INVALID_RESPONSE',
        message: appendRef(messages.serviceUnavailable, headerReqId),
        status: response.status,
        ...(headerReqId ? { requestId: headerReqId } : {}),
      };
    }
    const bodyReqId = cleanRequestId((parsed as Record<string, unknown>).requestId) ?? headerReqId;
    return {
      ok: true,
      data: parsed as T,
      ...(bodyReqId ? { requestId: bodyReqId } : {}),
    };
  }

  // Non-2xx response with structured API error JSON
  if (jsonValid && parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    const errObj = (parsed as { error?: unknown }).error;
    if (errObj && typeof errObj === 'object' && !Array.isArray(errObj)) {
      const rec = errObj as Record<string, unknown>;
      const code = typeof rec.code === 'string' && rec.code.length <= 64 ? rec.code : 'API_ERROR';
      const bodyReqId = cleanRequestId(rec.requestId) ?? headerReqId;
      const safeMsg =
        typeof rec.message === 'string' && rec.message.trim().length > 0 && rec.message.length <= 320 && !rec.message.includes('<html')
          ? rec.message.trim()
          : fallbackMessageForStatus(response.status, messages).message;
      return {
        ok: false,
        code,
        message: appendRef(safeMsg, bodyReqId),
        status: response.status,
        ...(bodyReqId ? { requestId: bodyReqId } : {}),
      };
    }
  }

  // Non-JSON error (e.g., Vercel 502 plain text "An error occurred...", HTML error pages, empty bodies)
  const fb = fallbackMessageForStatus(response.status, messages);
  return {
    ok: false,
    code: fb.code,
    message: appendRef(fb.message, headerReqId),
    status: response.status,
    ...(headerReqId ? { requestId: headerReqId } : {}),
  };
}

export function classifyFetchException(error: unknown, messages: ClientErrorMessages): { code: string; message: string } {
  if (error instanceof Error && (error.name === 'AbortError' || error.name === 'TimeoutError')) {
    return { code: 'TIMEOUT', message: messages.timeout };
  }
  if (error instanceof TypeError) {
    return { code: 'NETWORK_ERROR', message: messages.network };
  }
  return { code: 'NETWORK_ERROR', message: messages.serviceUnavailable };
}
