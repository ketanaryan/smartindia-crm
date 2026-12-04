/**
 * Starter website packages for the chatbot. THE PRICES ARE SAMPLES: replace them
 * under "AI Assistant" in the CRM. Existing packages are never overwritten.
 * Run: npx tsx --env-file=.env prisma/sample-packages.ts
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const PACKAGES = [
  {
    name: 'Landing Page',
    description: 'A single page website to promote one product, service or campaign.',
    price: 7999,
    billingNote: 'one time',
    deliveryTime: '3-5 working days',
    features: ['Mobile friendly design', 'Enquiry form', 'WhatsApp and call buttons', 'Basic on-page SEO'],
  },
  {
    name: 'Business Website',
    description: 'A professional multi page website for a company, shop, clinic or institute.',
    price: 19999,
    billingNote: 'one time',
    deliveryTime: '1-2 weeks',
    features: ['Up to 6 pages', 'Mobile friendly design', 'Enquiry form and Google Map', 'Photo gallery', 'Basic on-page SEO'],
  },
  {
    name: 'E-commerce Store',
    description: 'An online store to sell your products and accept payments.',
    price: 49999,
    billingNote: 'one time',
    deliveryTime: '3-4 weeks',
    features: ['Product catalogue and cart', 'Online payment gateway', 'Order management', 'Admin panel', 'Mobile friendly design'],
  },
  {
    name: 'Custom CRM / Web App',
    description: 'Software built around your business process.',
    price: null,
    billingNote: null,
    deliveryTime: 'Depends on scope',
    features: ['Requirement study', 'Role based logins', 'Dashboards and reports', 'Training and handover'],
  },
];

async function main() {
  const { count } = await prisma.servicePackage.createMany({ data: PACKAGES, skipDuplicates: true });
  console.log(`Added ${count} sample package(s).`);
}

main().finally(() => prisma.$disconnect());
