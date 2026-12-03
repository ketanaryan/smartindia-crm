import type { Metadata } from 'next';
import { VisitorChat } from '@/components/public/VisitorChat';

export const metadata: Metadata = {
  title: 'Ask about our packages',
};

export default function ChatPage() {
  return <VisitorChat />;
}
