'use client';

import React, { useState } from 'react';
import { 
  Layers, 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  ArrowRight, 
  Loader2, 
  CheckCircle2, 
  Building2, 
  Users2, 
  Briefcase, 
  Code2, 
  HeartHandshake, 
  ReceiptIndianRupee 
} from 'lucide-react';
import { UserRole } from '../../types';

interface LoginPageProps {
  onLoginSuccess: (user: any) => void;
}

interface DemoAccount {
  role: UserRole;
  title: string;
  email: string;
  pass: string;
  department: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const demoAccounts: DemoAccount[] = [
    {
      role: 'Super Admin',
      title: 'Managing Director & Super Admin',
      email: 'admin@crm.local',
      pass: 'Admin@123',
      department: 'Executive HQ',
      icon: ShieldCheck,
      color: 'bg-zinc-950 text-white border-zinc-900',
    },
    {
      role: 'Sales Lead',
      title: 'VP Enterprise Sales',
      email: 'ananya@smartindia.internal',
      pass: 'Password@123',
      department: 'Enterprise Sales',
      icon: Users2,
      color: 'bg-blue-50 text-blue-800 border-blue-200',
    },
    {
      role: 'Project Manager',
      title: 'Lead Technical PM',
      email: 'sameer@smartindia.internal',
      pass: 'Password@123',
      department: 'Product Delivery',
      icon: Briefcase,
      color: 'bg-violet-50 text-violet-800 border-violet-200',
    },
    {
      role: 'Developer',
      title: 'Principal Backend Engineer',
      email: 'amitav@smartindia.internal',
      pass: 'Password@123',
      department: 'Engineering',
      icon: Code2,
      color: 'bg-orange-50 text-orange-800 border-orange-200',
    },
    {
      role: 'HR Manager',
      title: 'Head of People & Culture',
      email: 'nidhi@smartindia.internal',
      pass: 'Password@123',
      department: 'People & Culture',
      icon: HeartHandshake,
      color: 'bg-pink-50 text-pink-800 border-pink-200',
    },
    {
      role: 'Finance Officer',
      title: 'Chief Financial Controller',
      email: 'kavita@smartindia.internal',
      pass: 'Password@123',
      department: 'Finance & Accounts',
      icon: ReceiptIndianRupee,
      color: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    },
    {
      role: 'Client',
      title: 'Client Stakeholder SPOC',
      email: 'rajesh@singhanialogistics.com',
      pass: 'Client@123',
      department: 'Singhania Logistics',
      icon: Building2,
      color: 'bg-teal-50 text-teal-800 border-teal-200',
    },
  ];

  const handleLogin = async (e?: React.FormEvent, customEmail?: string, customPass?: string) => {
    if (e) e.preventDefault();
    const loginEmail = customEmail || email;
    const loginPass = customPass || password;

    if (!loginEmail || !loginPass) {
      setErrorMessage('Please enter both work email and password.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Authentication failed. Please verify credentials.');
      }

      onLoginSuccess(data.user);
    } catch (err: any) {
      setErrorMessage(err.message || 'Unable to connect to authentication server.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectDemo = (acc: DemoAccount) => {
    setEmail(acc.email);
    setPassword(acc.pass);
    handleLogin(undefined, acc.email, acc.pass);
  };

  return (
    <div className="min-h-screen bg-[#f4f4f5] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 selection:bg-zinc-200 selection:text-zinc-950 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        
        {/* Brand Header */}
        <div className="flex items-center justify-center gap-3 mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-zinc-950 shadow-sm shrink-0">
            <Layers className="h-5 w-5 text-white" strokeWidth={1.75} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[17px] font-bold tracking-tight text-zinc-950">SMARTINDIA</span>
              <span className="rounded-[5px] bg-zinc-200/80 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-zinc-700 border border-zinc-300 uppercase">
                Enterprise
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 leading-tight">Unified Operations & Delivery Kernel</p>
          </div>
        </div>

        <h2 className="text-center text-xl font-bold tracking-tight text-zinc-900 mt-2">
          Sign in to your CRM workspace
        </h2>
        <p className="text-center text-xs text-zinc-500 mt-1">
          Role-governed access for Executives, Staff & Enterprise Clients
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white py-7 px-5 sm:px-8 shadow-sm border border-zinc-200 rounded-xl space-y-6">
          
          {/* Error Message */}
          {errorMessage && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={(e) => handleLogin(e)} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-600 mb-1.5">
                Work Email Address
              </label>
              <div className="relative rounded-lg shadow-2xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                  <Mail className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@smartindia.internal"
                  required
                  className="block w-full rounded-lg border border-zinc-200 pl-9 pr-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-600">
                  Password
                </label>
                <span className="text-[11px] text-zinc-400 font-mono">Encrypted (bcrypt)</span>
              </div>
              <div className="relative rounded-lg shadow-2xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                  <Lock className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="block w-full rounded-lg border border-zinc-200 pl-9 pr-10 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 flex items-center justify-center gap-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 disabled:opacity-50 text-white px-4 py-2.5 text-xs font-semibold shadow-xs transition-colors"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Authenticating with PostgreSQL...</span>
                </>
              ) : (
                <>
                  <span>Sign In to CRM</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick 1-Click Role Login Selector */}
          <div className="pt-4 border-t border-zinc-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                1-Click Instant Role Sign-in (Demo & Testing)
              </span>
              <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                Live Postgres Seed
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {demoAccounts.map((acc) => {
                const Icon = acc.icon;
                return (
                  <button
                    key={acc.role}
                    type="button"
                    onClick={() => handleSelectDemo(acc)}
                    disabled={isLoading}
                    className="flex items-center gap-2.5 p-2 rounded-lg border border-zinc-200 bg-zinc-50/70 hover:bg-zinc-100/90 text-left transition-all hover:border-zinc-300 group disabled:opacity-50"
                  >
                    <div className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-white border border-zinc-200 shadow-2xs shrink-0 group-hover:scale-105 transition-transform">
                      <Icon className="h-3.5 w-3.5 text-zinc-700" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11.5px] font-bold text-zinc-900 truncate">
                          {acc.role}
                        </span>
                        <span className="text-[9px] font-mono text-zinc-400 shrink-0">
                          {acc.pass}
                        </span>
                      </div>
                      <p className="text-[10px] text-zinc-500 truncate leading-none mt-0.5">
                        {acc.email}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Security footnote */}
          <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-[10px] text-zinc-400">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>TLS 256-Bit • NextAuth v5 JWT Guard</span>
            </div>
            <span className="font-mono">Cluster: 187.127.150.158</span>
          </div>

        </div>
      </div>
    </div>
  );
};
