export function parsePackage(body: any) {
  const name = String(body.name || '').trim().slice(0, 120);
  const description = String(body.description || '').trim().slice(0, 1000);
  if (!name || !description) return null;
  const price = body.price === '' || body.price == null ? null : Number(body.price);
  if (price !== null && !(price >= 0)) return null;
  const features: string[] = Array.isArray(body.features) ? body.features : String(body.features || '').split('\n');
  return {
    name,
    description,
    price,
    billingNote: String(body.billingNote || '').trim().slice(0, 100) || null,
    deliveryTime: String(body.deliveryTime || '').trim().slice(0, 100) || null,
    features: features.map((f) => String(f).trim().slice(0, 200)).filter(Boolean).slice(0, 30),
    active: body.active !== false,
  };
}
