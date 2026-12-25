import { handleResolveRequest } from '../../../lib/api-runtime';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<Response> {
  return handleResolveRequest(request);
}
