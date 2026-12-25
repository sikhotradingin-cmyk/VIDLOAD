import { handleStreamRequest } from '../../../../lib/api-runtime';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  return handleStreamRequest(request);
}
