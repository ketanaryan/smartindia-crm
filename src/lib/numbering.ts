import type { Prisma, PrismaClient } from '@prisma/client';

type Db = PrismaClient | Prisma.TransactionClient;

/** Indian financial year label, e.g. "2026-27" (April to March). */
function financialYear(date = new Date()) {
  const start = date.getMonth() >= 3 ? date.getFullYear() : date.getFullYear() - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
}

function nextInSeries(prefix: string, existing: string[]) {
  const highest = existing.reduce((max, n) => Math.max(max, Number(n.slice(prefix.length)) || 0), 0);
  return `${prefix}${String(highest + 1).padStart(4, '0')}`;
}

export async function nextInvoiceNumber(db: Db) {
  const prefix = `SMART/${financialYear()}/`;
  const rows = await db.invoice.findMany({
    where: { invoiceNumber: { startsWith: prefix } },
    select: { invoiceNumber: true },
  });
  return nextInSeries(prefix, rows.map((r) => r.invoiceNumber));
}

export async function nextQuotationNumber(db: Db) {
  const prefix = `SMART/${financialYear()}/QT-`;
  const rows = await db.quotation.findMany({
    where: { quotationNumber: { startsWith: prefix } },
    select: { quotationNumber: true },
  });
  return nextInSeries(prefix, rows.map((r) => r.quotationNumber));
}
