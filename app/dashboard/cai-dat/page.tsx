'use client';

import React, { useEffect, useState } from 'react';
import { Key, Save, CheckCircle2 } from 'lucide-react';

export default function TeacherSettingsPage() {
  const [apiKey, setApiKey] = useState('');
  const [maskedKey, setMaskedKey] = useState('');
  const [hasSystemKey, setHasSystemKey] = useState(false);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const loadSettings = async () => {
    const res = await fetch('/api/settings');
    const data = await res.json();
    if (res.ok) {
      setMaskedKey(data.maskedKey || '');
      setHasSystemKey(Boolean(data.hasSystemKey));
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ geminiApiKey: apiKey }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(data.message);
        setApiKey('');
        loadSettings();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <Key className="h-5 w-5 text-indigo-600" />
          <span>Cài đặt khóa API Google Gemini</span>
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Dùng để bóc tách câu hỏi từ file Word (.docx), PDF và sinh đề Toán 12 tương tự bằng model{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold">
            gemini-3.8-flash
          </code>
          .
        </p>
      </div>

      <div className="rounded-xl bg-slate-50 p-4 text-xs text-slate-700 space-y-1">
        <p>
          • Trạng thái khóa cá nhân:{' '}
          {maskedKey ? (
            <strong className="text-emerald-700">Đã lưu ({maskedKey})</strong>
          ) : (
            <span className="text-slate-500">Chưa nhập</span>
          )}
        </p>
        <p>
          • Khóa mặc định của hệ thống (Vercel):{' '}
          {hasSystemKey ? (
            <strong className="text-indigo-700">Đang khả dụng</strong>
          ) : (
            <span className="text-slate-500">Không cấu hình</span>
          )}
        </p>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          <span>{message}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Nhập khóa Gemini API mới (để trống và bấm Lưu nếu muốn xóa khóa cá nhân)
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="AIzaSy..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Đang lưu...' : 'Lưu cài đặt'}</span>
        </button>
      </form>
    </div>
  );
}
