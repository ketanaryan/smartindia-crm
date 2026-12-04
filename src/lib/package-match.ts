const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * The package named in a lead form answer or ad text, or undefined. Ignores case,
 * spaces and punctuation, because Meta sends choices like "business_website".
 */
export function matchPackage<T extends { name: string }>(text: string, packages: T[]): T | undefined {
  const haystack = squash(text);
  return [...packages].sort((a, b) => b.name.length - a.name.length).find((p) => squash(p.name) && haystack.includes(squash(p.name)));
}

export const PACKAGE_LINE = 'Package of interest: ';

export const packageFromNotes = (requirements: string) => requirements.match(/Package of interest: (.+)/)?.[1].trim() || '';
