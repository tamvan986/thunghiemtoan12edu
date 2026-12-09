'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { FolderOpen, Download, Search, FileText } from 'lucide-react';

interface MaterialItem {
  id: string;
  title: string;
  description: string;
  category: string;
  file_name: string;
  author_name: string;
  created_at: string;
}

export default function PublicMaterialsPage() {
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/materials')
      .then((res) => res.json())
      .then((data) => setMaterials(data.materials || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = materials.filter(
    (m) =>
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
              <FolderOpen className="h-6 w-6 text-indigo-600" />
              <span>Kho học liệu Toán 12 công khai</span>
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Tài liệu ôn tập, chuyên đề và phiếu bài tập do giáo viên chia sẻ miễn phí cho học sinh
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên tài liệu, chuyên đề..."
              className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm"
            />
          </div>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-500">Đang tải danh sách học liệu...</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Chưa có học liệu công khai nào phù hợp.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                    {item.category}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-slate-900">{item.title}</h3>
                  {item.description && (
                    <p className="mt-1 text-xs text-slate-600 line-clamp-2">{item.description}</p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1 truncate max-w-[180px]">
                    <FileText className="h-3.5 w-3.5 shrink-0" />
                    {item.author_name}
                  </span>

                  <a
                    href={`/api/materials/${item.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Tải về</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
