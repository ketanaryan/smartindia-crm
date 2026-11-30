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
  Building2, 
  Users2, 
  Briefcase, 
  Code2, 
  HeartHandshake, 
  ReceiptIndianRupee,
  Info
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
}

const SHOW_DEMO_LOGIN =
  process.env.NEXT_PUBLIC_ENABLE_DEMO_LOGIN === 'true' ||
  process.env.NODE_ENV !== 'production';

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [forgotNotice, setForgotNotice] = useState(false);

  const demoAccounts: DemoAccount[] = [
    {
      role: 'Super Admin',
      title: 'Managing Director & Super Admin',
      email: 'admin@crm.local',
      pass: 'Admin@123',
      department: 'Executive HQ',
      icon: ShieldCheck,
    },
    {
      role: 'Sales Lead',
      title: 'VP Enterprise Sales',
      email: 'ananya@smartindia.internal',
      pass: 'Password@123',
      department: 'Enterprise Sales',
      icon: Users2,
    },
    {
      role: 'Project Manager',
      title: 'Lead Technical PM',
      email: 'sameer@smartindia.internal',
      pass: 'Password@123',
      department: 'Product Delivery',
      icon: Briefcase,
    },
    {
      role: 'Developer',
      title: 'Principal Backend Engineer',
      email: 'amitav@smartindia.internal',
      pass: 'Password@123',
      department: 'Engineering',
      icon: Code2,
    },
    {
      role: 'HR Manager',
      title: 'Head of People & Culture',
      email: 'nidhi@smartindia.internal',
      pass: 'Password@123',
      department: 'People & Culture',
      icon: HeartHandshake,
    },
    {
      role: 'Finance Officer',
      title: 'Chief Financial Controller',
      email: 'kavita@smartindia.internal',
      pass: 'Password@123',
      department: 'Finance & Accounts',
      icon: ReceiptIndianRupee,
    },
    {
      role: 'Client',
      title: 'External Client Portal',
      email: 'rajesh@singhanialogistics.com',
      pass: 'Client@123',
      department: 'Singhania Logistics',
      icon: Building2,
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
    setForgotNotice(false);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPass, rememberMe }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          `Server returned an unexpected response (${res.status}) instead of JSON. Please verify the deployment proxy is routing /api/* to the Next.js CRM container.`
        );
      }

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
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 selection:bg-slate-200 selection:text-[#0F172A] font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        
        {/* Brand Header */}
        <div className="flex items-center justify-center gap-3 mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#0F172A] shrink-0">
            <Layers className="h-5 w-5 text-white" strokeWidth={1.75} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[17px] font-bold tracking-tight text-[#0F172A]">SMARTINDIA</span>
              <span className="rounded-[5px] bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-slate-700 border border-[#E2E8F0] uppercase">
                Enterprise
              </span>
            </div>
            <p className="text-[11px] text-[#64748B] leading-tight">Unified Operations & Delivery Kernel</p>
          </div>
        </div>

        <h2 className="text-center text-xl font-bold tracking-tight text-[#0F172A] mt-2">
          Sign in to your CRM workspace
        </h2>
        <p className="text-center text-xs text-[#64748B] mt-1">
          Role-governed access for Executives, Staff & Enterprise Clients
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white py-7 px-5 sm:px-8 border border-[#E2E8F0] rounded-xl space-y-6">
          
          {/* Error Message */}
          {errorMessage && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Forgot Password Inline Notice */}
          {forgotNotice && (
            <div className="rounded-lg bg-slate-50 border border-[#E2E8F0] p-3 text-xs text-[#475569] flex items-start gap-2">
              <Info className="h-4 w-4 text-[#0F172A] shrink-0 mt-0.5" />
              <span>
                Password resets are managed by your workspace administrator. Contact{' '}
                <strong className="text-[#0F172A]">it-admin@smartindia.store</strong> or your HR/Super Admin to issue a temporary reset.
              </span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={(e) => handleLogin(e)} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">
                Work Email Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative rounded-lg">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  required
                  className="block w-full rounded-lg border border-[#E2E8F0] pl-9 pr-3 py-2 text-xs text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#0F172A] focus:ring-1 focus:ring-[#0F172A] transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Password <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setForgotNotice((prev) => !prev)}
                  className="text-[11px] font-medium text-[#64748B] hover:text-[#0F172A] transition-colors"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative rounded-lg">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="block w-full rounded-lg border border-[#E2E8F0] pl-9 pr-10 py-2 text-xs text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#0F172A] focus:ring-1 focus:ring-[#0F172A] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-[#0F172A] focus:ring-[#0F172A]"
                />
                <span className="text-[11.5px] text-[#475569] font-medium">Remember me on this device</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 flex items-center justify-center gap-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-50 text-white px-4 py-2.5 text-xs font-semibold transition-colors"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In to CRM</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick 1-Click Role Login Selector (Gated to Non-Production / Demo Mode) */}
          {SHOW_DEMO_LOGIN && (
            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  1-Click Instant Role Sign-in (Demo Mode)
                </span>
                <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                  Sandbox
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {demoAccounts.map((acc) => {
                  const Icon = acc.icon;
                  const isClientCard = acc.role === 'Client';
                  return (
                    <button
                      key={acc.role}
                      type="button"
                      onClick={() => handleSelectDemo(acc)}
                      disabled={isLoading}
                      className={`flex items-center gap-2.5 p-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-slate-100/90 text-left transition-all hover:border-slate-300 group disabled:opacity-50 ${
                        isClientCard ? 'sm:col-span-2 bg-emerald-50/40 border-emerald-200/80 hover:bg-emerald-50/80' : ''
                      }`}
                    >
                      <div className="flex h-7 w-7 items-center justify-center rounded-md bg-white border border-[#E2E8F0] shrink-0 group-hover:scale-105 transition-transform">
                        <Icon className="h-3.5 w-3.5 text-[#0F172A]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11.5px] font-semibold text-[#0F172A] truncate">
                            {isClientCard ? 'External Client Portal — Singhania Logistics' : acc.role}
                          </span>
                          <span className="text-[9.5px] font-mono text-slate-400 shrink-0">
                            {acc.pass}
                          </span>
                        </div>
                        <p className="text-[10px] text-[#64748B] truncate leading-none mt-0.5">
                          {acc.email}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Clean Security Footnote (No exposed IPs or stack details) */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[10.5px] text-[#64748B]">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>Encrypted Session • TLS 1.3</span>
            </div>
            <span>SMARTINDIA Enterprise</span>
          </div>

        </div>
      </div>
    </div>
  );
};
