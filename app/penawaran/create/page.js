'use client';

import { useState, useEffect } from 'react';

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
    meta: { tanggal: getToday() },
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
      items: [...form.items, { name: '', qty: 1, price: 0 }]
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

  // VALIDASI
  const validate = () => {
    if (!form.meta.tanggal) return 'Tanggal wajib diisi';
    if (!form.instansi.name) return 'Instansi wajib diisi';
    if (form.items.length === 0) return 'Minimal 1 barang';

    for (const item of form.items) {
      if (!item.name) return 'Nama barang kosong';
      if (item.qty <= 0) return 'Qty harus > 0';
      if (item.price <= 0) return 'Harga harus > 0';
    }

    return null;
  };

  // 🔥 GENERIC SUBMIT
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
    <div style={{ padding: 30, maxWidth: 900, margin: 'auto' }}>
      <h2>Buat Penawaran</h2>

      {/* TANGGAL */}
      <div style={{ marginBottom: 20 }}>
        <label>Tanggal Surat</label><br />
        <input
          type="date"
          value={form.meta.tanggal}
          onChange={(e) =>
            setForm({
              ...form,
              meta: { ...form.meta, tanggal: e.target.value }
            })
          }
        />
        <div style={{ fontSize: 12, color: 'gray' }}>
          Hari: {hari}
        </div>
      </div>

      {/* INSTANSI */}
      <div style={{ marginBottom: 20 }}>
        <label>Instansi</label><br />
        <input
          placeholder="Nama Instansi"
          value={form.instansi.name}
          onChange={(e) =>
            setForm({
              ...form,
              instansi: { ...form.instansi, name: e.target.value }
            })
          }
        />
      </div>

      {/* ITEMS */}
      <div style={{ marginBottom: 20 }}>
        <h4>Daftar Barang</h4>

        {form.items.map((item, i) => (
          <div
            key={i}
            style={{
              border: '1px solid #ddd',
              padding: 10,
              marginBottom: 10
            }}
          >
            <input
              placeholder="Nama Barang (*bold* _italic_)"
              value={item.name}
              onChange={(e) => updateItem(i, 'name', e.target.value)}
              style={{ width: '100%', marginBottom: 5 }}
            />

            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <input
                type="number"
                value={item.qty}
                min="1"
                onChange={(e) =>
                  updateItem(i, 'qty', Number(e.target.value))
                }
              />

              <input
                type="number"
                value={item.price}
                min="0"
                onChange={(e) =>
                  updateItem(i, 'price', Number(e.target.value))
                }
              />

              <div>
                Total: <b>{formatRupiah(getItemTotal(item))}</b>
              </div>

              <button onClick={() => removeItem(i)}>
                Hapus
              </button>
            </div>
          </div>
        ))}

        <button onClick={addItem}>+ Tambah Barang</button>
      </div>

      {/* TOTAL */}
      <div style={{ marginBottom: 20 }}>
        <h3>Grand Total: Rp {formatRupiah(getGrandTotal())}</h3>
      </div>

      {/* ACTION */}
      <div style={{ display: 'flex', gap: 10 }}>
        <button
          onClick={() => submit(true)}
          disabled={loading}
        >
          {loading ? 'Loading...' : 'Preview'}
        </button>

        <button
          onClick={() => submit(false)}
          disabled={loading}
        >
          Simpan Draft
        </button>
      </div>
    </div>
  );
}