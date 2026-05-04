'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams } from 'next/navigation';

function formatRupiah(num) {
  return new Intl.NumberFormat('id-ID').format(num || 0);
}

export default function PreviewPage() {
  const { id } = useParams();

  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      try {
        const res = await fetch(`/api/documents/${id}/preview`);

        if (!res.ok) throw new Error('Gagal ambil data');

        const json = await res.json();

        console.log('DOC:', json); // DEBUG penting

        setDoc(json);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // 🔥 STANDARDISASI DATA (INI KUNCI FIX KAMU)
  const payload = useMemo(() => {
    return doc?.payload ?? doc ?? {};
  }, [doc]);

  const items = useMemo(() => {
    return Array.isArray(payload?.items) ? payload.items : [];
  }, [payload]);

  const getItemTotal = (item) => {
    return (item?.qty || 0) * (item?.price || 0);
  };

  const grandTotal = useMemo(() => {
    return items.reduce((sum, item) => sum + getItemTotal(item), 0);
  }, [items]);

  const handleFinalize = async () => {
    setActionLoading(true);

    try {
      const res = await fetch('/api/documents/finalize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });

      if (!res.ok) throw new Error('Finalize gagal');

      const updated = await res.json();

      // 🔥 update state tanpa reload (lebih clean)
      setDoc((prev) => ({
        ...prev,
        status: 'final'
      }));

      alert('Dokumen berhasil di-lock');
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div style={{ padding: 20 }}>Loading...</div>;
  if (error) return <div style={{ padding: 20, color: 'red' }}>{error}</div>;

  return (
    <div style={{ padding: 30, maxWidth: 900, margin: 'auto' }}>
      <h2>Preview Penawaran</h2>

      <p>Status: <b>{doc?.status || '-'}</b></p>

      <div style={{ marginBottom: 20 }}>
        <p><b>Instansi:</b> {payload?.instansi?.name || '-'}</p>
        <p><b>Tanggal:</b> {payload?.meta?.tanggal || '-'}</p>
      </div>

      <h3>Daftar Barang</h3>

      {items.length === 0 && (
        <p style={{ color: 'gray' }}>Tidak ada barang</p>
      )}

      {items.map((item, i) => (
        <div key={i} style={{ borderBottom: '1px solid #ddd', padding: 8 }}>
          <b>{i + 1}. {item?.name}</b><br />
          Qty: {item?.qty} × Rp {formatRupiah(item?.price)}<br />
          Total: Rp {formatRupiah(getItemTotal(item))}
        </div>
      ))}

      <div style={{ marginTop: 20 }}>
        <h3>Grand Total: Rp {formatRupiah(grandTotal)}</h3>
      </div>

      {/* ACTION */}
      <div style={{ marginTop: 30, display: 'flex', gap: 10 }}>
        
        <button
          disabled={doc?.status !== 'final'}
          onClick={() => {
            window.open(`/api/documents/${id}/download`, '_blank');
          }}
          style={{
            padding: '10px 20px',
            background: doc?.status === 'final' ? 'blue' : 'gray',
            color: 'white',
            border: 'none',
            cursor: doc?.status === 'final' ? 'pointer' : 'not-allowed'
          }}
        >
          Download DOCX
        </button>

        {doc?.status !== 'final' && (
          <button
            onClick={handleFinalize}
            disabled={actionLoading}
            style={{
              padding: '10px 20px',
              background: 'black',
              color: 'white',
              border: 'none'
            }}
          >
            {actionLoading ? 'Processing...' : 'Finalize (Lock)'}
          </button>
        )}

      </div>
    </div>
  );
}