'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

function formatRupiah(num) {
  return new Intl.NumberFormat('id-ID').format(num || 0);
}

export default function ListPage() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDocs();
  }, []);

  const fetchDocs = async () => {
    try {
      const { supabase } = await import('@/lib/supabase');
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDocs(data || []);
    } catch (err) {
      console.error(err);
      alert('Gagal mengambil data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 sm:p-12">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-800">Daftar Penawaran</h2>
            <p className="text-gray-500 text-sm">Kelola semua surat penawaran yang telah dibuat</p>
          </div>
          <div className="flex gap-2">
            <Link href="/" className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium">
              &larr; Menu Utama
            </Link>
            <Link href="/penawaran/create" className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-medium transition-colors shadow-sm">
              + Buat Baru
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
          </div>
        ) : docs.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-gray-200 rounded-xl p-20 text-center">
            <p className="text-gray-400 font-medium">Belum ada penawaran yang dibuat.</p>
            <Link href="/penawaran/create" className="text-blue-600 font-semibold mt-2 inline-block hover:underline">
              Mulai buat penawaran pertama &rarr;
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {docs.map((doc) => {
              const payload = doc.payload || {};
              return (
                <div key={doc.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${doc.status === 'draft' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                        {doc.status}
                      </span>
                      <span className="text-xs text-gray-400">ID: {doc.id.slice(0, 8)}</span>
                    </div>
                    <h3 className="text-lg font-bold text-gray-800">{payload.instansi?.name || 'Tanpa Nama Instansi'}</h3>
                    <p className="text-sm text-gray-500 italic">
                      {payload.meta?.tanggal ? new Date(payload.meta.tanggal).toLocaleDateString('id-ID', { dateStyle: 'long' }) : 'Tanggal tidak diset'}
                    </p>
                  </div>

                  <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-4 md:pt-0">
                    <div className="text-right">
                      <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Total</p>
                      <p className="text-lg font-extrabold text-blue-600">Rp {formatRupiah(payload.summary?.grand_total)}</p>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/penawaran/${doc.id}/preview`} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-blue-100">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                      </Link>
                      <a href={`/api/documents/${doc.id}/download`} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors border border-emerald-100">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
