import { requireAuth, handleAuthError, jsonSuccess } from '@/lib/auth-guard';

export const dynamic = 'force-dynamic';

/** Legal and banking details printed on invoices, read from the server environment. */
export async function GET() {
  try {
    await requireAuth();
    const env = (key: string) => process.env[key]?.trim() || '';
    return jsonSuccess({
      name: env('COMPANY_NAME') || 'SMARTINDIA',
      address: env('COMPANY_ADDRESS'),
      gstin: env('COMPANY_GSTIN'),
      pan: env('COMPANY_PAN'),
      bankName: env('COMPANY_BANK_NAME'),
      bankAccount: env('COMPANY_BANK_ACCOUNT'),
      bankIfsc: env('COMPANY_BANK_IFSC'),
      bankBranch: env('COMPANY_BANK_BRANCH')
    });
  } catch (error) {
    return handleAuthError(error);
  }
}
