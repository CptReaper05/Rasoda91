'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';
import QRCode from 'qrcode';

interface Table {
  id: string;
  tableNumber: string;
  capacity: number;
  isActive: boolean;
}

export default function QRCodesManagement() {
  const router = useRouter();
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [qrCodes, setQrCodes] = useState<Record<string, string>>({});
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me');
      const data = await response.json();

      if (!data.user || data.user.role !== 'LEAD_MANAGER') {
        router.push('/login');
        return;
      }

      fetchTables();
    } catch (error) {
      console.error('Auth error:', error);
      router.push('/login');
    }
  };

  const fetchTables = async () => {
    try {
      const response = await fetch('/api/admin/tables');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      console.log('Fetched tables:', data);
      setTables(data);
      
      if (data.length === 0) {
        toast.error('No tables found. Please add tables first.');
        setLoading(false);
        return;
      }
      
      // Generate QR codes for all tables
      await generateAllQRCodes(data);
      setLoading(false);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to load tables');
      setLoading(false);
    }
  };

  const generateAllQRCodes = async (tableList: Table[]) => {
    const codes: Record<string, string> = {};
    console.log('Generating QR codes for', tableList.length, 'tables');
    
    for (const table of tableList) {
      const url = `${window.location.origin}/menu?table=${table.tableNumber}`;
      console.log('Generating QR for:', url);
      try {
        const qrDataUrl = await QRCode.toDataURL(url, {
          width: 300,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF',
          },
        });
        codes[table.id] = qrDataUrl;
        console.log('QR code generated for table', table.tableNumber);
      } catch (error) {
        console.error('Error generating QR for table', table.tableNumber, error);
      }
    }
    
    console.log('All QR codes generated:', Object.keys(codes).length);
    setQrCodes(codes);
  };

  const handlePrintAll = () => {
    window.print();
  };

  const handleDownloadQR = (tableNumber: string, qrDataUrl: string) => {
    const link = document.createElement('a');
    link.download = `table-${tableNumber}-qr.png`;
    link.href = qrDataUrl;
    link.click();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-purple-500 border-r-transparent"></div>
          <p className="mt-4 text-white">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Toaster position="top-right" />

      {/* Header - Hide on print */}
      <div className="bg-[#302b63] text-white py-6 shadow-lg print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">📱 QR Code Management</h1>
              <p className="text-orange-100 mt-1">Generate and manage table QR codes</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handlePrintAll}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                🖨️ Print All QR Codes
              </button>
              <Link
                href="/admin"
                className="bg-[#24243e] text-purple-300 px-6 py-2 rounded-lg font-semibold hover:bg-[#0f0c29] transition-colors"
              >
                ← Back
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Screen View */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 print:hidden">
        <div className="bg-[#24243e] rounded-lg shadow-lg p-6 mb-6 border border-[#302b63]">
          <h2 className="text-xl font-bold text-white mb-4">📋 Instructions</h2>
          <ul className="text-purple-200 space-y-2 text-sm">
            <li>✅ Each table has a unique QR code that customers can scan</li>
            <li>📱 Scanning opens a mobile menu where customers can order directly</li>
            <li>🖨️ Print all QR codes at once and place them on tables</li>
            <li>💾 Download individual QR codes as PNG images</li>
            <li>🔗 QR codes contain the table number automatically</li>
          </ul>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tables.length === 0 ? (
            <div className="col-span-full bg-[#24243e] rounded-lg shadow-lg p-12 border border-[#302b63] text-center">
              <p className="text-2xl text-purple-200 mb-4">📋 No tables found</p>
              <p className="text-purple-300 mb-6">Please add tables from the Admin Tables page first.</p>
              <Link
                href="/admin/tables"
                className="inline-block bg-[#302b63] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#0f0c29] transition-colors"
              >
                Go to Tables Management
              </Link>
            </div>
          ) : (
            tables.map((table) => (
              <div
                key={table.id}
                className="bg-[#24243e] rounded-lg shadow-lg p-6 border border-[#302b63] text-center"
              >
                <h3 className="text-2xl font-bold text-white mb-2">
                  Table {table.tableNumber}
                </h3>
                <p className="text-purple-200 text-sm mb-4">
                  Capacity: {table.capacity} seats • {table.isActive ? 'Active' : 'Inactive'}
                </p>
                
                {qrCodes[table.id] ? (
                  <>
                    <div className="bg-white p-4 rounded-lg inline-block mb-4">
                      <img
                        src={qrCodes[table.id]}
                        alt={`QR Code for Table ${table.tableNumber}`}
                        className="w-48 h-48"
                      />
                    </div>
                    
                  <p className="text-xs text-purple-300 mb-4 font-mono break-all">
                    {window.location.origin}/menu?table={table.tableNumber}
                  </p>
                    
                    <button
                      onClick={() => handleDownloadQR(table.tableNumber, qrCodes[table.id])}
                      className="w-full bg-[#302b63] text-white py-2 rounded-lg font-semibold hover:bg-[#0f0c29] transition-colors"
                    >
                      💾 Download QR Code
                    </button>
                  </>
                ) : (
                  <div className="text-purple-300">Generating QR code...</div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Print View */}
      <div className="hidden print:block" ref={printRef}>
        <style jsx global>{`
          @media print {
            @page {
              size: A4;
              margin: 10mm;
            }
            body {
              print-color-adjust: exact;
              -webkit-print-color-adjust: exact;
            }
          }
        `}</style>
        
        <div className="grid grid-cols-2 gap-8 p-8">
          {tables.map((table) => (
            <div
              key={table.id}
              className="border-4 border-gray-800 rounded-2xl p-8 text-center break-inside-avoid"
            >
              <h1 className="text-6xl font-bold mb-4">Table {table.tableNumber}</h1>
              <h2 className="text-3xl font-semibold mb-6 text-gray-700">
                Rasoda 91 Restaurant
              </h2>
              
              {qrCodes[table.id] && (
                <div className="bg-white p-6 inline-block rounded-xl border-2 border-gray-300 mb-6">
                  <img
                    src={qrCodes[table.id]}
                    alt={`QR Code for Table ${table.tableNumber}`}
                    className="w-64 h-64"
                  />
                </div>
              )}
              
              <div className="bg-gray-100 p-4 rounded-lg">
                <p className="text-xl font-semibold mb-2">📱 Scan to Order</p>
                <p className="text-sm text-gray-600">
                  Open your camera and point at the QR code<br />
                  Browse menu and place your order directly
                </p>
              </div>
              
              <p className="text-xs text-gray-400 mt-4">
                Capacity: {table.capacity} people
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
