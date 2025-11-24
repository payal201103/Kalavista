"use client";
import { useState } from 'react';

export default function ContactForm() {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  function updateField(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
  const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
  const data = await res.json();
  console.debug('ContactForm response', res.status, data);
      if (res.ok) {
        setStatus('Message sent. We will get back to you soon.');
        setForm({ firstName: '', lastName: '', email: '', message: '' });
      } else {
        setStatus(data?.error || 'Failed to send message');
      }
    } catch (err: any) {
      setStatus(err?.message || 'Failed to send message');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="relative bg-white rounded-xl p-6 lg:p-8 border border-gray-300">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input name="firstName" value={form.firstName} onChange={updateField} placeholder="First Name" className="border border-gray-300 rounded-md px-4 py-3 text-sm w-full focus:outline-none focus:ring-2 focus:ring-gray-400" />
        <input name="lastName" value={form.lastName} onChange={updateField} placeholder="Last Name" className="border border-gray-300 rounded-md px-4 py-3 text-sm w-full focus:outline-none focus:ring-2 focus:ring-gray-400" />
      </div>

      <div className="mt-4">
        <input name="email" value={form.email} onChange={updateField} placeholder="E-Mail" className="border border-gray-300 rounded-md px-4 py-3 text-sm w-full focus:outline-none focus:ring-2 focus:ring-gray-400" />
      </div>

      <div className="mt-4">
        <textarea name="message" value={form.message} onChange={updateField} placeholder="Message" className="border border-gray-300 rounded-md px-4 py-3 text-sm w-full h-32 resize-none focus:outline-none focus:ring-2 focus:ring-gray-400"></textarea>
      </div>

      <div className="mt-6 flex flex-col items-center">
        <button disabled={loading} type="submit" className="bg-[#2b2b2b] hover:bg-[#1a1a1a] text-white px-8 py-3 rounded-full text-sm font-medium transition-colors cursor-pointer disabled:opacity-60">
          {loading ? 'Sending...' : 'Submit'}
        </button>
        {status && <p className="mt-3 text-sm text-center text-gray-700">{status}</p>}
      </div>
    </form>
  );
}
