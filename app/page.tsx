import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center border border-gray-100">
        <h1 className="text-3xl font-extrabold text-blue-600 mb-2">Penawaran-Ku</h1>
        <p className="text-gray-500 mb-8 font-medium text-sm">Sistem Pembuatan Surat Penawaran Cepat & Profesional</p>
        
        <div className="space-y-4">
          <Link href="/penawaran/create" className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-1">
            + Buat Penawaran Baru
          </Link>
          
          <Link href="/penawaran/list" className="block w-full bg-white border-2 border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold py-3 px-6 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md transform hover:-translate-y-1">
            Lihat Daftar Penawaran
          </Link>
        </div>
        
        <div className="mt-10 pt-6 border-t border-gray-100">
          <p className="text-xs text-gray-400">v0.1.0 • Template System Ready</p>
        </div>
      </div>
    </main>
  );
}
