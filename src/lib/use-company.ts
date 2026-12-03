import { useEffect, useState } from 'react';
import { api } from './api-client';

export interface Company {
  name: string;
  address: string;
  gstin: string;
  pan: string;
  bankName: string;
  bankAccount: string;
  bankIfsc: string;
  bankBranch: string;
}

export function useCompany() {
  const [company, setCompany] = useState<Company | null>(null);
  useEffect(() => {
    api<Company>('/api/company').then(setCompany).catch(() => setCompany(null));
  }, []);
  return company;
}
