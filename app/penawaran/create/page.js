'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import 'react-quill-new/dist/quill.snow.css';

// Import Quill secara dinamis untuk menghindari error SSR
const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false });

function getToday() {
  return new Date().toISOString().split('T')[0];
}

function getHari(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('id-ID', {
    weekday: 'long'
  });
}

function formatRupiah(num) {
  return new Intl.NumberFormat('id-ID').format(num || 0);
}

export default function CreatePage() {
  const [form, setForm] = useState({
    meta: { 
      tanggal: getToday(),
      line_spacing: 1.5 // Default line spacing
    },
    instansi: { name: '' },
    items: []
  });

  const [hari, setHari] = useState(getHari(getToday()));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setHari(getHari(form.meta.tanggal));
  }, [form.meta.tanggal]);

  const addItem = () => {
    setForm({
      ...form,
      items: [...form.items, { permintaan: '', name: '', qty: 1, price: 0 }]
    });
  };

  const updateItem = (index, field, value) => {
    const items = [...form.items];
    items[index][field] = value;
    setForm({ ...form, items });
  };

  const removeItem = (index) => {
    const items = form.items.filter((_, i) => i !== index);
    setForm({ ...form, items });
  };

  const getItemTotal = (item) => {
    return (item.qty || 0) * (item.price || 0);
  };

  const getGrandTotal = () => {
    return form.items.reduce((sum, item) => {
      return sum + getItemTotal(item);
    }, 0);
  };

  const quillModules = useMemo(() => ({
    toolbar: [
      ['bold', 'italic', 'underline'],
      [{ 'color': [] }, { 'background': [] }],
      ['clean']
    ],
  }), []);

  const validate = () => {
    if (!form.meta.tanggal) return 'Tanggal wajib diisi';
    if (!form.instansi.name) return 'Instansi wajib diisi';
    if (form.items.length === 0) return 'Minimal 1 barang';

    for (const item of form.items) {
      if (!item.name || item.name === '<p><br></p>') return 'Nama barang kosong';
      if (item.qty <= 0) return 'Qty harus > 0';
      if (item.price <= 0) return 'Harga harus > 0';
    }

    return null;
  };

  const submit = async (redirect = true) => {
    const errorMsg = validate();
    if (errorMsg) {
      alert(errorMsg);
      return;
    }

    setLoading(true);

    const payload = {
      ...form,
      summary: {
        grand_total: getGrandTotal()
      }
    };

    try {
      const res = await fetch('/api/documents/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const text = await res.text();
        console.error(text);
        alert('Gagal simpan');
        setLoading(false);
        return;
      }

      const data = await res.json();

      if (redirect) {
        window.location.href = `/penawaran/${data.id}/preview`;
      } else {
        alert('Draft tersimpan');
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      alert('Error jaringan');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-6">
      <div className="max-w-5xl mx-auto">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-extrabold text-gray-800">Buat Penawaran</h2>
            <p className="text-gray-500">Editor Profesional ala Google Docs/Word</p>
          </div>
          <Link href="/" className="text-gray-500 hover:text-gray-800 font-medium flex items-center gap-1 transition-colors">
             &larr; Kembali
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* MAIN FORM */}
          <div className="lg:col-span-3 space-y-6">
            {/* CARD: PENGATURAN DOKUMEN */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
                <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs">1</span>
                Pengaturan Dokumen
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Tanggal Surat</label>
                  <input
                    type="date"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    value={form.meta.tanggal}
                    onChange={(e) => setForm({ ...form, meta: { ...form.meta, tanggal: e.target.value } })}
                  />
                  <p className="text-[10px] text-blue-500 mt-1 uppercase font-bold tracking-wider">Hari: {hari}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Nama Instansi</label>
                  <input
                    placeholder="Contoh: PT. Maju Bersama"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    value={form.instansi.name}
                    onChange={(e) => setForm({ ...form, instansi: { ...form.instansi, name: e.target.value } })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Line Spacing (Word)</label>
                  <select 
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    value={form.meta.line_spacing}
                    onChange={(e) => setForm({ ...form, meta: { ...form.meta, line_spacing: Number(e.target.value) } })}
                  >
                    <option value={1}>Single (1.0)</option>
                    <option value={1.15}>1.15</option>
                    <option value={1.5}>1.5 (Standard)</option>
                    <option value={2}>Double (2.0)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* CARD: DAFTAR BARANG */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-gray-700 flex items-center gap-2">
                  <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs">2</span>
                  Daftar Barang & Deskripsi
                </h3>
                <button 
                  onClick={addItem}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-blue-700 transition-colors shadow-sm"
                >
                  + Tambah Barang
                </button>
              </div>

              {form.items.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                  <p className="text-gray-400">Belum ada barang. Klik tombol di atas untuk memulai.</p>
                </div>
              ) : (
                <div className="space-y-8">
                  {form.items.map((item, i) => (
                    <div key={i} className="relative p-6 bg-gray-50 rounded-2xl border border-gray-200 group transition-all hover:border-blue-300 hover:shadow-md">
                      <button 
                        onClick={() => removeItem(i)}
                        className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full p-2 shadow-lg hover:bg-red-600 transition-colors z-20"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                      </button>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div className="space-y-4">
                           <div>
                              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Permintaan Barang</label>
                              <input
                                placeholder="Contoh: Kertas A4 80gsm"
                                className="w-full bg-white px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                value={item.permintaan}
                                onChange={(e) => updateItem(i, 'permintaan', e.target.value)}
                              />
                           </div>
                           <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Qty</label>
                                <input
                                  type="number"
                                  className="w-full bg-white px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                  value={item.qty}
                                  onChange={(e) => updateItem(i, 'qty', Number(e.target.value))}
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Harga Satuan</label>
                                <input
                                  type="number"
                                  className="w-full bg-white px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                  value={item.price}
                                  onChange={(e) => updateItem(i, 'price', Number(e.target.value))}
                                />
                              </div>
                           </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Nama Barang / Deskripsi (Rich Text)</label>
                          <div className="bg-white rounded-lg overflow-hidden border border-gray-200 focus-within:ring-2 focus-within:ring-blue-500 transition-all">
                            <ReactQuill 
                              theme="snow"
                              value={item.name}
                              onChange={(val) => updateItem(i, 'name', val)}
                              modules={quillModules}
                              className="h-32"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-end items-center pt-4 border-t border-gray-200 border-dashed">
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Subtotal</p>
                          <p className="text-xl font-black text-blue-600">Rp {formatRupiah(getItemTotal(item))}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* SIDEBAR */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-xl border border-blue-50 sticky top-6">
              <h3 className="text-lg font-bold text-gray-800 mb-6 pb-2 border-b border-gray-100 uppercase tracking-tighter">Ringkasan Penawaran</h3>
              
              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Total Items:</span>
                  <span className="font-bold text-gray-800">{form.items.length}</span>
                </div>
                <div className="pt-4 border-t border-gray-100 text-right">
                  <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Total Keseluruhan</p>
                  <p className="text-3xl font-black text-blue-600 leading-none tracking-tighter">Rp {formatRupiah(getGrandTotal())}</p>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => submit(true)}
                  disabled={loading}
                  className="w-full bg-blue-600 text-white font-black py-4 rounded-xl shadow-lg hover:bg-blue-700 transition-all active:scale-[0.98] disabled:opacity-50"
                >
                  {loading ? 'Memproses...' : 'SIMPAN & PREVIEW'}
                </button>
                <button
                  onClick={() => submit(false)}
                  disabled={loading}
                  className="w-full bg-white border-2 border-gray-100 text-gray-500 font-bold py-3 rounded-xl hover:bg-gray-50 transition-all active:scale-[0.98] disabled:opacity-50"
                >
                  SIMPAN SEBAGAI DRAFT
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* GLOBAL QUILL STYLES */}
      <style jsx global>{`
        .ql-container {
          font-family: inherit;
          font-size: 14px;
        }
        .ql-toolbar.ql-snow {
          border: none;
          border-bottom: 1px solid #f3f4f6;
          background: #f9fafb;
        }
        .ql-container.ql-snow {
          border: none;
        }
        .ql-editor {
          min-height: 100px;
        }
      `}</style>
    </div>
  );
}
