'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { api } from '@/lib/api';
import { Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await api.post('/auth/login', formData);
      const payload = response.data?.data ?? response.data;
      const token = payload?.token;
      const user = payload?.user;
      if (!token || !user) {
        throw new Error('Invalid response from server');
      }
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      router.push('/');
    } catch (err: any) {
      if (err.message?.includes('Network') || err.code === 'ERR_NETWORK' || !err.response) {
        setError('Cannot connect to server. Please ensure the backend is running.');
      } else {
        setError(err.response?.data?.error || 'Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 sm:p-12 animate-fade-in">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-xl bg-primary flex items-center justify-center text-white shadow-xl shadow-primary mb-6">
            <span className="material-symbols-outlined material-symbols-filled text-3xl">deployed_code</span>
          </div>
          <h1 className="text-3xl font-bold text-on-background tracking-tight">Welcome to Speco</h1>
          <p className="text-on-surface-variant mt-2 text-center">
            Sign in to continue to the AI generator
          </p>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl p-8 sm:p-10 shadow-xl shadow-black/5">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="text-sm text-red-600 bg-red-50 p-4 rounded-xl border border-red-100 flex items-center gap-2 animate-shake">
                <span className="material-symbols-outlined text-lg">error</span>
                {error}
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-semibold ml-1">Email Address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="demo@speco.ai"
                className="h-12 px-4 rounded-xl border-outline-variant focus:border-primary focus:ring-primary transition-all"
                required
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <Label htmlFor="password" className="text-sm font-semibold">Password</Label>
                <button type="button" className="text-xs font-semibold text-primary hover:underline">Forgot?</button>
              </div>
              <Input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="h-12 px-4 rounded-xl border-outline-variant focus:border-primary focus:ring-primary transition-all"
                required
              />
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 bg-primary text-white rounded-xl font-bold text-lg shadow-xl shadow-primary hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-70" 
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                'Sign In'
              )}
            </Button>
          </form>

          <div className="mt-8 pt-8 border-t border-surface-container flex flex-col items-center gap-4">
            <p className="text-sm text-on-surface-variant">
              Don't have an account?{' '}
              <button 
                type="button"
                className="font-bold text-primary hover:underline" 
                onClick={() => router.push('/register')}
              >
                Create Account
              </button>
            </p>
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-on-surface-variant/50">
          © 2026 Speco AI. All technical requirements secured.
        </p>
      </div>
    </div>
  );
}
