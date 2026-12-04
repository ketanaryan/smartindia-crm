/**
 * Built-in website replies, used when no AI key is set or the AI service fails.
 * It matches keywords against the knowledge file and the published packages,
 * and picks up contact details so inquiries still become leads.
 */
import type { ServicePackage } from '@prisma/client';
import type { AssistantAnswer, ChatTurn } from '@/lib/assistant';
import { ABOUT, TOPICS } from '@/lib/knowledge';

const EMAIL = /[^\s@,;<>()]+@[^\s@,;<>()]+\.[a-z]{2,}/i;
const PHONE = /(?:\+?\d[\s-]?){9,14}\d/;
const GREETING = /^\s*(hi+|hello|hey|namaste|good (morning|afternoon|evening))\b[\s!.,]*$/i;
const THANKS = /\b(thanks|thank you|dhanyavaad|bye)\b/i;
const PRICE = /\b(price|pricing|cost|charges?|rates?|fees?|how much|quot(e|ation)|packages?|plans?|kitna|kitne ka)\b/i;
const HUMAN = /\b(call me|call back|talk to|speak (to|with)|human|real person|agent|executive|contact me|urgent)\b/i;
const NEED = /\b(need|want|looking|require|build|make|create|chahiye|banana|banwana)\b/i;

// Words too common to tell one package from another.
const GENERIC = new Set(['website', 'websites', 'package', 'plan', 'basic', 'custom', 'web', 'site', 'and', 'the']);

const money = (n: number) => `Rs. ${n.toLocaleString('en-IN')}`;

const priceOf = (p: ServicePackage) =>
  p.price == null ? 'quoted after discussion' : `${money(p.price)}${p.billingNote ? ` (${p.billingNote})` : ''}`;

function describe(p: ServicePackage) {
  return [
    `${p.name}: ${p.description}`,
    `Price: ${priceOf(p)}`,
    p.deliveryTime && `Delivery: ${p.deliveryTime}`,
    p.features.length && `Includes:\n${p.features.map((f) => `• ${f}`).join('\n')}`,
  ]
    .filter(Boolean)
    .join('\n');
}

function findPackage(message: string, packages: ServicePackage[]) {
  const lower = message.toLowerCase();
  const exact = packages.find((p) => lower.includes(p.name.toLowerCase()));
  if (exact) return exact;
  const words = new Set(lower.match(/[a-z-]+/g) || []);
  return packages.find((p) =>
    p.name
      .toLowerCase()
      .split(/\s+/)
      .some((w) => w.length > 2 && !GENERIC.has(w) && words.has(w))
  );
}

// Words that show the text before a number is not a name.
const NOT_NAME = /\b(hi|hello|hey|yes|sure|ok|okay|phone|email|mail|number|no|contact|call|me|my|mobile|whatsapp|please|here|is)\b/i;

function findName(message: string) {
  const said = message.match(/\b(?:my name is|name is|name:|mera naam)\s+([a-z][a-z.' ]{1,40})/i)?.[1];
  // "Rahul Verma, 9876543210": the words before a contact detail are usually the name.
  const beside = (EMAIL.test(message) || PHONE.test(message)) && message.match(/^\s*([a-z]+(?: [a-z]+){0,2})\s*[,:\-]/i)?.[1];
  const name = (said || (beside && !NOT_NAME.test(beside) ? beside : '')).split(/\s+(?:and|from|here|hai|my)\b|[,.]/i)[0].trim();
  return name.replace(/\b[a-z]/g, (c) => c.toUpperCase());
}

function findBudget(message: string) {
  const m = message.match(/(?:budget[^\d]{0,20}|rs\.?\s*|₹\s*)([\d,]+(?:\.\d+)?)\s*(k|thousand|lakhs?|lacs?)?/i);
  const short = message.match(/\b(\d+(?:\.\d+)?)\s*(k|thousand|lakhs?|lacs?)\b/i);
  const found = m || short;
  if (!found) return 0;
  const unit = (found[2] || '').toLowerCase();
  const factor = unit.startsWith('la') ? 100_000 : unit ? 1000 : 1;
  return Number(found[1].replace(/,/g, '')) * factor || 0;
}

function collect(history: ChatTurn[], packages: ServicePackage[]) {
  const said = history.filter((t) => t.role === 'user').map((t) => t.content);
  const latest = <T>(find: (m: string) => T | undefined | '' | 0) => [...said].reverse().map(find).find(Boolean) as T | undefined;
  return {
    name: latest(findName) || '',
    company: latest((m) => m.match(/\b(?:company|business) (?:name )?is\s+([^,.\n]{2,60})/i)?.[1].trim()) || '',
    email: latest((m) => m.match(EMAIL)?.[0].replace(/\.$/, '')) || '',
    phone: latest((m) => m.match(PHONE)?.[0].trim()) || '',
    interestedPackage: latest((m) => findPackage(m, packages))?.name || '',
    requirements: said.filter((m) => NEED.test(m) || TOPICS.some((t) => t.match.test(m))).join(' | '),
    budgetInr: latest(findBudget) || 0,
    timeline: latest((m) => m.match(/\b(?:in|within)\s+\d+\s*(?:days?|weeks?|months?)\b/i)?.[0]) || '',
  };
}

export function scriptedAnswer(history: ChatTurn[], packages: ServicePackage[], company: string): AssistantAnswer {
  const message = history[history.length - 1]?.content || '';
  const details = collect(history, packages);
  const needsHuman = HUMAN.test(message);
  const gaveContact = EMAIL.test(message) || PHONE.test(message);
  const contact = details.email || details.phone;

  const pkg = findPackage(message, packages);
  const topics = TOPICS.filter((t) => t.match.test(message));
  const parts: string[] = [];

  if (gaveContact) {
    parts.push(`Thank you${details.name ? `, ${details.name}` : ''}! I have noted your details and our team will contact you shortly.`);
    if (!details.requirements) parts.push('Could you tell me what you would like us to build?');
  } else if (pkg) {
    parts.push(describe(pkg));
  } else if (PRICE.test(message)) {
    parts.push(
      packages.length
        ? `Here are our packages:\n${packages.map((p) => `• ${p.name}: ${priceOf(p)}`).join('\n')}\nAsk me about any of them for full details.`
        : 'Pricing depends on your requirement. Our team will share options and a quotation.'
    );
  } else if (topics.length) {
    parts.push(...topics.slice(0, 2).map((t) => t.answer));
  } else if (needsHuman) {
    parts.push('Sure, a member of our team can speak with you.');
  } else if (GREETING.test(message)) {
    parts.push(`Hello! Welcome to ${company}. ${ABOUT} What can I help you with?`);
  } else if (THANKS.test(message)) {
    parts.push('You are welcome! Feel free to ask anything else.');
  } else {
    parts.push('I can help with our services, packages, prices and delivery time. For anything else, our team will confirm.');
  }

  if (!contact && !GREETING.test(message) && !THANKS.test(message)) {
    parts.push('Please share your name and phone number or email, so our team can follow up.');
  }

  return { ...details, reply: parts.join('\n\n'), needsHuman };
}
