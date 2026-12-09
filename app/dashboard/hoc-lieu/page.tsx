'use client';

import React, { useEffect, useState } from 'react';
import { Upload, Download, Trash2, Lock, Users, Globe } from 'lucide-react';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type MaterialRow = any;

export default function TeacherMaterialsPage() {
  const [materials, setMaterials] = useState<MaterialRow[]>([]);
  const [currentUserId, setCurrentUserId] = useState('');

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Chuyên đề Toán 12');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState<'private' | 'teachers' | 'public'>('public');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const loadMaterials = async () => {
    const res = await fetch('/api/materials');
    const data = await res.json();
    setMaterials(data.materials || []);
    setCurrentUserId(data.currentUserId || '');
  };

  useEffect(() => {
    loadMaterials();
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title.trim()) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('category', category);
      formData.append('description', description);
      formData.append('visibility', visibility);
      formData.append('file', file);

      const res = await fetch('/api/materials', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Lỗi tải học liệu lên.');
      } else {
        setTitle('');
        setDescription('');
        setFile(null);
        loadMaterials();
      }
    } finally {
      setUploading(false);
    }
  };

  const renderBadge = (vis: string) => {
    if (vis === 'private')
      return (
        <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
          <Lock className="h-3 w-3" /> Riêng tư
        </span>
      );
    if (vis === 'teachers')
      return (
        <span className="inline-flex items-center gap-1 rounded bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700">
          <Users className="h-3 w-3" /> Chia sẻ giáo viên
        </span>
      );
    return (
      <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700">
        <Globe className="h-3 w-3" /> Công khai (HS xem được)
      </span>
    );
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
        <h1 className="mb-4 text-xl font-bold text-slate-900">Tải học liệu lên kho</h1>

        <form onSubmit={handleUpload} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Tiêu đề học liệu *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Chuyên đề Tích phân và Ứng dụng"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Phân loại</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Mức độ chia sẻ</label>
            <select
              value={visibility}
              onChange={(e) => setVisibility(e.target.value as 'private' | 'teachers' | 'public')}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="public">Công khai (Học sinh xem không cần đăng nhập)</option>
              <option value="teachers">Chia sẻ giáo viên (Chỉ đồng nghiệp thấy)</option>
              <option value="private">Riêng tư (Chỉ mình tôi)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Tệp đính kèm (PDF, Word, Excel... tối đa 4MB) *
            </label>
            <input
              type="file"
              required
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mô tả ngắn gọn nội dung tài liệu..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={uploading}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              <span>{uploading ? 'Đang tải lên...' : 'Tải lên kho học liệu'}</span>
            </button>
          </div>
        </form>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {materials.map((m) => (
          <div
            key={m.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                {renderBadge(m.visibility)}
                <span className="text-xs text-slate-400">GV: {m.author_name}</span>
              </div>
              <h3 className="mt-2 font-bold text-slate-900">{m.title}</h3>
              <p className="mt-1 text-xs text-slate-500">{m.file_name}</p>
            </div>

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
              <a
                href={`/api/materials/${m.id}`}
                className="flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                <Download className="h-3.5 w-3.5" /> Tải xuống
              </a>
              {m.teacher_id === currentUserId && (
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm('Xóa học liệu này?')) return;
                    await fetch(`/api/materials/${m.id}`, { method: 'DELETE' });
                    loadMaterials();
                  }}
                  className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
