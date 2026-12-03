import { requireAuth, jsonError, handleAuthError } from '@/lib/auth-guard';
import { readStoredFile } from '@/lib/storage';

export async function GET(request: Request) {
  try {
    await requireAuth();
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');
    if (!key) return jsonError('Missing file key', 400);

    const file = await readStoredFile(key);
    return new Response(new Uint8Array(file.buffer), {
      status: 200,
      headers: {
        'Content-Type': file.contentType,
        'Content-Disposition': `inline; filename="${file.fileName}"`,
        'Cache-Control': 'private, max-age=3600',
      },
    });
  } catch (err: any) {
    if (err?.code === 'ENOENT' || String(err?.message).includes('not found')) {
      return jsonError('File not found', 404);
    }
    return handleAuthError(err);
  }
}
