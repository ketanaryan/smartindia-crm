import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { ServicePackage } from '@prisma/client';
import { scriptedAnswer } from '@/lib/scripted-assistant';
import { cleanDetails, hasContact } from '@/lib/inquiries';
import { signPasswordResetToken, signSessionToken, verifyPasswordResetToken, verifySessionToken } from '@/lib/session';
import { rateLimit } from '@/lib/rate-limit';
import { passwordProblem } from '@/lib/password';
import { fileKeyFromUrl, fileUrl, isOwnKey } from '@/lib/attachments';

const pkg = { name: 'Landing Page', description: 'One page site.', price: 7999, billingNote: 'one time', deliveryTime: '5 days', features: ['Enquiry form'] } as ServicePackage;
const ask = (message: string) => scriptedAnswer([{ role: 'user', content: message }], [pkg], 'SMARTINDIA');

describe('built-in chatbot', () => {
  it('quotes the published price, also for Hinglish', () => {
    assert.match(ask('price kitna hai?').reply, /Landing Page: Rs\. 7,999/);
  });
  it('captures name and phone, including a lowercase name', () => {
    const a = ask('aryan , 9812345678');
    assert.equal(a.name, 'Aryan');
    assert.equal(a.phone, '9812345678');
  });
  it('does not mistake "call me" for a name', () => {
    assert.equal(ask('call me, 9812345678').name, '');
  });
  it('captures email and budget', () => {
    const a = ask('mail me at test@example.com, budget 25k');
    assert.equal(a.email, 'test@example.com');
    assert.equal(a.budgetInr, 25000);
  });
  it('flags a request for a person', () => {
    assert.equal(ask('can someone call me').needsHuman, true);
  });
});

describe('inquiry details', () => {
  it('drops invalid contact details', () => {
    const d = cleanDetails({ email: 'not-an-email', phone: '123' });
    assert.equal(hasContact(d), false);
  });
});

describe('sessions', () => {
  const user = { id: 'u1', email: 'a@b.co', name: 'A', role: 'ADMIN' as const };
  it('accepts its own token and rejects a tampered or expired one', () => {
    const token = signSessionToken(user);
    assert.equal(verifySessionToken(token)?.id, 'u1');
    assert.equal(verifySessionToken(`x${token}`), null);
    assert.equal(verifySessionToken(signSessionToken(user, -10)), null);
  });
  it('keeps reset tokens and session tokens separate', () => {
    const reset = signPasswordResetToken('u1', 'a@b.co', 'hash-value-123456');
    assert.equal(verifyPasswordResetToken(reset)?.uid, 'u1');
    assert.equal(verifySessionToken(reset), null);
  });
});

describe('limits and rules', () => {
  it('blocks after the rate limit', () => {
    assert.deepEqual([1, 2, 3].map(() => rateLimit('t', 2, 1000)), [true, true, false]);
  });
  it('rejects weak passwords', () => {
    for (const weak of ['abc123', 'abcdefghijkl', '1234567890123']) assert.ok(passwordProblem(weak));
    assert.equal(passwordProblem('Strongpass42'), '');
  });
  it('accepts only our own file links', () => {
    assert.equal(fileKeyFromUrl(fileUrl('crm/u1/a.pdf')), 'crm/u1/a.pdf');
    for (const bad of ['javascript:alert(1)', 'https://evil.example/x', fileUrl('crm/../secret')]) assert.equal(fileKeyFromUrl(bad), '');
    assert.equal(isOwnKey('crm/u2/a.pdf', 'u1'), false);
  });
});
