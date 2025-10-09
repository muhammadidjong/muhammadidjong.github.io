import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Edit, DollarSign, Clock } from 'lucide-react';

const TransactionDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            to="/finance"
            className="text-gray-400 hover:text-gray-600"
          >
            <ArrowLeft className="h-6 w-6" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Detail Transaksi
            </h1>
            <p className="text-sm text-gray-500">
              ID: {id}
            </p>
          </div>
        </div>
        <button className="btn btn-primary flex items-center">
          <Edit className="h-4 w-4 mr-2" />
          Edit Transaksi
        </button>
      </div>

      <div className="card">
        <div className="text-center py-12">
          <DollarSign className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Detail Transaksi</h3>
          <p className="mt-1 text-sm text-gray-500">
            Fitur ini sedang dalam pengembangan.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TransactionDetail;