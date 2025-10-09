import React from 'react';
import { FileText, Download, BarChart3, PieChart, TrendingUp } from 'lucide-react';

const Reports: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Laporan</h1>
        <p className="mt-1 text-sm text-gray-500">
          Generate dan unduh laporan sistem
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="card hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex items-center">
            <div className="p-3 rounded-md bg-blue-500">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Laporan Pasien</h3>
              <p className="text-sm text-gray-500">Data pasien dan statistik</p>
            </div>
          </div>
        </div>

        <div className="card hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex items-center">
            <div className="p-3 rounded-md bg-green-500">
              <BarChart3 className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Laporan Janji Temu</h3>
              <p className="text-sm text-gray-500">Jadwal dan statistik janji temu</p>
            </div>
          </div>
        </div>

        <div className="card hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex items-center">
            <div className="p-3 rounded-md bg-purple-500">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Laporan Keuangan</h3>
              <p className="text-sm text-gray-500">Pendapatan dan pengeluaran</p>
            </div>
          </div>
        </div>

        <div className="card hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex items-center">
            <div className="p-3 rounded-md bg-yellow-500">
              <PieChart className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Laporan Inventori</h3>
              <p className="text-sm text-gray-500">Stok barang dan obat-obatan</p>
            </div>
          </div>
        </div>

        <div className="card hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex items-center">
            <div className="p-3 rounded-md bg-red-500">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Laporan Karyawan</h3>
              <p className="text-sm text-gray-500">Data karyawan dan HR</p>
            </div>
          </div>
        </div>

        <div className="card hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex items-center">
            <div className="p-3 rounded-md bg-indigo-500">
              <Download className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Laporan Umum</h3>
              <p className="text-sm text-gray-500">Dashboard dan ringkasan</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="text-center py-12">
          <FileText className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Halaman Laporan</h3>
          <p className="mt-1 text-sm text-gray-500">
            Fitur ini sedang dalam pengembangan.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Reports;