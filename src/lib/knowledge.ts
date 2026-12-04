/**
 * Everything the website chatbot knows about the business, apart from packages
 * (those are edited in the CRM under "AI Assistant").
 *
 * Edit the text here to change what the bot says. Both the AI model and the
 * built-in replies (used when no AI key is set) read from this file.
 */

export const ABOUT =
  'We design and build websites, online stores and custom business software such as CRMs.';

export interface Topic {
  id: string;
  /** Quick-reply button label in the chat; topics without one have no button. */
  chip?: string;
  /** Matches visitor messages, in English or Hinglish. */
  match: RegExp;
  answer: string;
}

// More specific topics come first: the built-in replies answer with the first matches.
export const TOPICS: Topic[] = [
  {
    id: 'ecommerce',
    match: /\b(e-?commerce|online (store|shop)|shopping|sell(ing)? (products|online)|payment gateway|cart)\b/i,
    answer:
      'We build online stores with a product catalogue, cart, online payments, order management and an admin panel so you can add products yourself.',
  },
  {
    id: 'software',
    match: /\b(crm|erp|software|web ?app(lication)?|dashboard|portal|automation|mobile app|android|ios)\b/i,
    answer:
      'We also build custom business software such as CRMs, dashboards, client portals and workflow automation. Scope and price are fixed after we understand your process.',
  },
  {
    id: 'redesign',
    match: /\b(re-?design|revamp|old (web)?site|existing (web)?site|upgrade|slow (web)?site)\b/i,
    answer:
      'Yes, we can redesign an existing website with a modern, mobile friendly look and better speed, while keeping your current content and domain.',
  },
  {
    id: 'domain',
    match: /\b(domain|hosting|server|ssl|https)\b/i,
    answer:
      'We can help you buy a domain and set up hosting and the SSL certificate. If you already have them, we use yours. Our team will confirm the yearly charges.',
  },
  {
    id: 'seo',
    match: /\b(seo|google|search (engine|results?)|rank(ing)?|digital marketing|ads?)\b/i,
    answer:
      'Our websites are built to be search friendly: fast loading, proper page titles and mobile ready. Ongoing SEO and ad campaigns can be discussed separately.',
  },
  {
    id: 'support',
    match: /\b(support|maintenance|maintain|bug|update(s)?|after (delivery|launch)|amc)\b/i,
    answer:
      'We offer support and maintenance after launch, covering fixes, content updates and backups. The team will confirm what is included for your project.',
  },
  {
    id: 'process',
    chip: 'How do you work?',
    match: /\b(process|how (do|does) (you|it) work|steps|procedure|get started|start a project)\b/i,
    answer:
      'Our process: 1) we understand your requirement, 2) share a quotation, 3) design for your approval, 4) development, 5) testing, 6) launch and support.',
  },
  {
    id: 'timeline',
    chip: 'How long does it take?',
    match: /\b(how long|time ?line|delivery|deadline|how many (days|weeks)|kitne din|when .* ready)\b/i,
    answer:
      'Delivery depends on the number of pages and features. Each package shows its usual delivery time, and we confirm the exact date with your quotation.',
  },
  {
    id: 'payment',
    match: /\b(payment terms|advance|instal?lments?|emi|how (do|to) (i )?pay|refund)\b/i,
    answer: 'Payment terms are written in your quotation. Our team will confirm them before any work starts.',
  },
  {
    id: 'portfolio',
    match: /\b(portfolio|previous work|past work|samples?|examples?|clients?|demo)\b/i,
    answer:
      'Our team can share relevant samples for your type of business. Please leave your phone number or email and tell us your industry.',
  },
  {
    id: 'services',
    chip: 'What services do you offer?',
    match: /\b(services?|what (do|can) you (do|offer|make|build|sell)|what you (do|offer)|about (you|your company)|who are you|kya (karte|bante|banate))\b/i,
    answer:
      'We offer business websites, landing pages, e-commerce stores, website redesign, custom web apps and CRMs, plus hosting help, SEO basics and maintenance.',
  },
  {
    id: 'website',
    match: /\b(web ?sites?|web ?pages?|landing page|portfolio site)\b/i,
    answer:
      'We make mobile friendly websites for businesses, from a single landing page to a multi page company site with an enquiry form.',
  },
];

/** The facts above as plain text for the AI model's instructions. */
export function knowledgeText() {
  return [ABOUT, ...TOPICS.map((t) => `- ${t.id}: ${t.answer}`)].join('\n');
}
