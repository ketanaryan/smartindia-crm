import { jsonSuccess, requireStaff, handleAuthError } from '@/lib/auth-guard';
import { listDevelopers } from '@/lib/tasks';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await requireStaff();
    return jsonSuccess(await listDevelopers());
  } catch (error) {
    return handleAuthError(error);
  }
}
