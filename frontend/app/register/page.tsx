'use client';
import { useState } from 'react';
import api from '@/lib/api';
import Link from 'next/link';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', { email, password });
      setMsg('Success! Now check your VS Code Terminal for the verify link.');
    } catch (err: any) {
      setMsg(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <form onSubmit={handleSubmit} className="p-8 bg-white shadow-xl rounded-xl w-full max-w-md">
        <h2 className="text-3xl font-extrabold mb-6 text-center text-gray-800">Create Account</h2>
        {msg && <p className="mb-4 p-3 bg-blue-50 text-blue-700 rounded text-sm">{msg}</p>}
        <input 
          type="email" placeholder="Email" className="w-full p-3 mb-4 border rounded-lg"
          onChange={(e) => setEmail(e.target.value)} required 
        />
        <input 
          type="password" placeholder="Password (min 6 chars)" className="w-full p-3 mb-6 border rounded-lg"
          onChange={(e) => setPassword(e.target.value)} required 
        />
        <button className="w-full bg-black text-white p-3 rounded-lg font-bold hover:bg-gray-800 transition">
          Register
        </button>
        <p className="mt-6 text-center text-gray-600">
          Already verified? <Link href="/login" className="text-blue-600 font-semibold">Login here</Link>
        </p>
      </form>
    </div>
  );
}