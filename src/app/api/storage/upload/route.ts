import { requireAuth, jsonSuccess, jsonError, handleAuthError } from '@/lib/auth-guard';
import { saveStoredFile, isS3Configured } from '@/lib/storage';

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      return jsonError('No file provided', 400);
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const saved = await saveStoredFile({
      originalName: file.name,
      buffer,
      contentType: file.type || 'application/octet-stream',
      ownerId: user.id,
    });

    const lower = file.name.toLowerCase();
    const attachmentType: 'pdf' | 'image' | 'code' =
      lower.endsWith('.png') || lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.webp')
        ? 'image'
        : lower.endsWith('.json') || lower.endsWith('.ts') || lower.endsWith('.js') || lower.endsWith('.txt')
        ? 'code'
        : 'pdf';

    const sizeLabel =
      file.size >= 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`;

    return jsonSuccess({
      key: saved.key,
      url: saved.url,
      name: file.name,
      size: sizeLabel,
      type: attachmentType,
      backend: isS3Configured() ? 's3' : 'local',
    });
  } catch (err: any) {
    return handleAuthError(err);
  }
}
