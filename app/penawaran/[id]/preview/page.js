'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';

function formatRupiah(num) {
  return new Intl.NumberFormat('id-ID').format(num || 0);
}

export default function PreviewPage({ params }) {
  const { id } = use(params);
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [finalizing, setFinalizing] = useState(false);

  const fetchDoc = async () => {
    try {
      const { supabase } = await import('@/lib/supabase');
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setDoc(data);
    } catch (err) {
      console.error(err);
      alert('Gagal mengambil data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoc();
  }, [id]);

  const handleFinalize = async () => {
    if (!confirm('Apakah Anda yakin ingin memfinalisasi dokumen ini? Dokumen yang sudah difinalisasi tidak dapat diedit lagi.')) {
      return;
    }

    setFinalizing(true);
    try {
      const res = await fetch('/api/documents/finalize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal finalisasi');

      alert('Dokumen berhasil difinalisasi');
      fetchDoc(); // Refresh data
    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setFinalizing(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );

  if (!doc) return <div className="p-10 text-center">Dokumen tidak ditemukan</div>;

  const data = doc.payload;
  const isFinalized = doc.status === 'finalized';

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-6 text-gray-800">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <Link href="/penawaran/list" className="text-gray-600 hover:text-gray-900 font-medium flex items-center gap-2">
              &larr; Kembali
            </Link>
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${isFinalized ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' : 'bg-amber-100 text-amber-700 border border-amber-200'}`}>
              {doc.status}
            </span>
          </div>
          
          <div className="flex gap-3">
            {!isFinalized && (
              <button 
                onClick={handleFinalize}
                disabled={finalizing}
                className="bg-white border-2 border-amber-500 text-amber-600 hover:bg-amber-50 px-6 py-2 rounded-lg font-bold transition-all disabled:opacity-50"
              >
                {finalizing ? 'Processing...' : 'Finalisasi Dokumen'}
              </button>
            )}
            <a 
              href={`/api/documents/${id}/download`}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg font-bold shadow-md transition-all flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
              Download Word
            </a>
          </div>
        </div>

        {/* PAPER PREVIEW */}
        <div className="bg-white shadow-2xl rounded-sm p-16 min-h-[1000px] border border-gray-200 mx-auto overflow-hidden relative">
          {/* HEADER PLACEHOLDER */}
          <div className="border-b-4 border-double border-gray-800 pb-4 mb-10 flex justify-between items-end">
            <div>
              <h1 className="text-2xl font-serif font-bold uppercase tracking-widest text-gray-900">Surat Penawaran</h1>
              <p className="text-sm font-serif text-gray-500">Nomor: {id.slice(0, 8).toUpperCase()}/PENAWARAN/2026</p>
            </div>
            <div className="text-right font-serif">
              <p className="font-bold">Penawaran-Ku System</p>
              <p className="text-xs">Automated Professional Document</p>
            </div>
          </div>

          {/* CONTENT */}
          <div className="font-serif leading-relaxed space-y-8">
            <div className="flex justify-between">
              <div>
                <p className="font-bold mb-1 uppercase text-xs text-gray-400">Kepada Yth:</p>
                <p className="text-lg font-bold">{data.instansi?.name || '-'}</p>
                <p>Di Tempat</p>
              </div>
              <div className="text-right">
                <p className="font-bold mb-1 uppercase text-xs text-gray-400">Tanggal:</p>
                <p>{data.meta?.tanggal ? new Date(data.meta.tanggal).toLocaleDateString('id-ID', { dateStyle: 'long' }) : '-'}</p>
              </div>
            </div>

            <div>
              <p className="mb-4">Dengan hormat,</p>
              <p>Bersama dengan surat ini, kami bermaksud menyampaikan penawaran harga untuk kebutuhan barang/jasa dengan rincian sebagai berikut:</p>
            </div>

            {/* TABLE */}
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-gray-50 text-xs uppercase font-bold text-gray-600">
                  <th className="border border-gray-300 p-3 text-center w-12">No</th>
                  <th className="border border-gray-300 p-3 text-left">Deskripsi Barang</th>
                  <th className="border border-gray-300 p-3 text-center w-20">Qty</th>
                  <th className="border border-gray-300 p-3 text-right">Harga Satuan</th>
                  <th className="border border-gray-300 p-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {(data.items || []).map((item, i) => (
                  <tr key={i} className="text-sm">
                    <td className="border border-gray-300 p-3 text-center">{i + 1}</td>
                    <td className="border border-gray-300 p-3">
                      <div 
                        dangerouslySetInnerHTML={{ __html: item.name }} 
                        className="prose prose-sm max-w-none font-medium text-gray-800"
                      />
                    </td>
                    <td className="border border-gray-300 p-3 text-center">{item.qty}</td>
                    <td className="border border-gray-300 p-3 text-right">Rp {formatRupiah(item.price)}</td>
                    <td className="border border-gray-300 p-3 text-right font-bold">Rp {formatRupiah(item.qty * item.price)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-50">
                  <td colSpan="4" className="border border-gray-300 p-3 text-right font-bold uppercase text-xs">Grand Total</td>
                  <td className="border border-gray-300 p-3 text-right font-black text-blue-700">Rp {formatRupiah(data.summary?.grand_total)}</td>
                </tr>
              </tfoot>
            </table>

            <div className="pt-10">
              <p className="mb-12">Demikian penawaran ini kami sampaikan. Atas perhatian dan kerjasamanya, kami ucapkan terima kasih.</p>
              
              <div className="flex justify-end">
                <div className="text-center w-64">
                  <p className="mb-20 font-bold uppercase text-xs text-gray-400 underline underline-offset-4">Hormat Kami,</p>
                  <div className="w-32 h-px bg-gray-400 mx-auto mb-2"></div>
                  <p className="font-bold text-gray-900">Authorized Signature</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <style jsx global>{`
        .preview-content p { margin: 0; }
      `}</style>
    </div>
  );
}
