import React from 'react';

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  menuItem: {
    id: string;
    name: string;
  };
}

interface Order {
  id: string;
  total: number;
  createdAt: string;
  orderItems: OrderItem[];
}

interface BillingSession {
  sessionId: string;
  customerName: string;
  customerPhone: string | null;
  tableNumber: string;
  orders: Order[];
  totalAmount: number;
  isBilled: boolean;
  lastUpdated: string;
}

interface Settings {
  taxPercentage: number;
  serviceCharge: number;
  restaurantName: string;
  currencySymbol: string;
}

interface ProfessionalBillProps {
  session: BillingSession;
  settings?: Settings;
  billNumber?: string;
}

export default function ProfessionalBill({ session, settings, billNumber }: ProfessionalBillProps) {
  // Default settings if not provided
  const restaurantName = settings?.restaurantName || 'Rasoda 91';
  const currencySymbol = settings?.currencySymbol || '₹';
  const taxPercentage = settings?.taxPercentage || 5;
  const serviceChargePercentage = settings?.serviceCharge || 10;

  // Calculate all items with their totals
  const allItems = session.orders.flatMap(order => order.orderItems);
  
  // Calculate subtotal (before tax and service)
  const subtotal = allItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  // Calculate service charge
  const serviceCharge = (subtotal * serviceChargePercentage) / 100;
  
  // Calculate tax on subtotal + service charge
  const taxableAmount = subtotal + serviceCharge;
  const tax = (taxableAmount * taxPercentage) / 100;
  
  // Final total
  const grandTotal = subtotal + serviceCharge + tax;

  const currentDate = new Date();
  const invoiceNumber = billNumber || `INV-${currentDate.getFullYear()}${String(currentDate.getMonth() + 1).padStart(2, '0')}${String(currentDate.getDate()).padStart(2, '0')}-${session.sessionId.substring(0, 6).toUpperCase()}`;

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 text-gray-900" style={{ fontFamily: 'Arial, sans-serif' }}>
      {/* Header */}
      <div className="border-b-4 border-gray-800 pb-6 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">{restaurantName}</h1>
            <p className="text-gray-600">Fine Dining Experience</p>
            <p className="text-sm text-gray-500 mt-2">
              123 Food Street, Gourmet Plaza<br />
              City, State - 123456<br />
              Phone: +91 1234567890<br />
              Email: contact@deliciousbites.com<br />
              GSTIN: 29ABCDE1234F1Z5
            </p>
          </div>
          <div className="text-right">
            <div className="bg-gray-800 text-white px-6 py-3 rounded-lg inline-block mb-3">
              <p className="text-sm font-semibold">TAX INVOICE</p>
            </div>
            <p className="text-sm text-gray-600">
              <strong>Invoice No:</strong> {invoiceNumber}<br />
              <strong>Date:</strong> {currentDate.toLocaleDateString('en-IN')}<br />
              <strong>Time:</strong> {currentDate.toLocaleTimeString('en-IN')}
            </p>
          </div>
        </div>
      </div>

      {/* Customer Details */}
      <div className="mb-6 bg-gray-50 p-4 rounded-lg">
        <h2 className="text-lg font-semibold mb-3 text-gray-800">Customer Details</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-600">Name:</p>
            <p className="font-semibold text-gray-900">{session.customerName}</p>
          </div>
          <div>
            <p className="text-gray-600">Phone:</p>
            <p className="font-semibold text-gray-900">{session.customerPhone || 'N/A'}</p>
          </div>
          <div>
            <p className="text-gray-600">Table Number:</p>
            <p className="font-semibold text-gray-900">{session.tableNumber}</p>
          </div>
          <div>
            <p className="text-gray-600">Session ID:</p>
            <p className="font-semibold text-gray-900 font-mono text-xs">{session.sessionId.substring(0, 12)}</p>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="mb-6">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-800 text-white">
              <th className="text-left py-3 px-4 font-semibold">S.No</th>
              <th className="text-left py-3 px-4 font-semibold">Item Description</th>
              <th className="text-center py-3 px-4 font-semibold">Qty</th>
              <th className="text-right py-3 px-4 font-semibold">Rate</th>
              <th className="text-right py-3 px-4 font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {allItems.map((item, index) => (
              <tr key={item.id} className="border-b border-gray-200 hover:bg-gray-50">
                <td className="py-3 px-4 text-gray-700">{index + 1}</td>
                <td className="py-3 px-4 text-gray-900 font-medium">{item.menuItem.name}</td>
                <td className="py-3 px-4 text-center text-gray-700">{item.quantity}</td>
                <td className="py-3 px-4 text-right text-gray-700">{currencySymbol}{item.price.toFixed(2)}</td>
                <td className="py-3 px-4 text-right text-gray-900 font-semibold">
                  {currencySymbol}{(item.price * item.quantity).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Calculations */}
      <div className="flex justify-end mb-6">
        <div className="w-80">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600">Subtotal:</span>
              <span className="font-semibold text-gray-900">{currencySymbol}{subtotal.toFixed(2)}</span>
            </div>
            
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600">Service Charge ({serviceChargePercentage}%):</span>
              <span className="font-semibold text-gray-900">{currencySymbol}{serviceCharge.toFixed(2)}</span>
            </div>
            
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600">GST ({taxPercentage}%):</span>
              <span className="font-semibold text-gray-900">{currencySymbol}{tax.toFixed(2)}</span>
            </div>
            
            <div className="flex justify-between py-3 border-t-2 border-gray-800 mt-2">
              <span className="text-lg font-bold text-gray-900">Grand Total:</span>
              <span className="text-2xl font-bold text-gray-900">{currencySymbol}{grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Amount in Words */}
      <div className="mb-6 bg-gray-50 p-4 rounded-lg">
        <p className="text-sm text-gray-600">
          <strong>Amount in Words:</strong> <span className="text-gray-900 italic">{numberToWords(grandTotal)} Rupees Only</span>
        </p>
      </div>

      {/* Payment Info */}
      <div className="mb-6 grid grid-cols-2 gap-4 text-sm">
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="font-semibold text-gray-800 mb-2">Payment Details</p>
          <p className="text-gray-600">
            Payment Mode: <span className="font-semibold text-gray-900">Cash/Card/UPI</span><br />
            Status: <span className="font-semibold text-green-600">PAID</span>
          </p>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="font-semibold text-gray-800 mb-2">Order Summary</p>
          <p className="text-gray-600">
            Total Items: <span className="font-semibold text-gray-900">{allItems.length}</span><br />
            Total Quantity: <span className="font-semibold text-gray-900">{allItems.reduce((sum, item) => sum + item.quantity, 0)}</span>
          </p>
        </div>
      </div>

      {/* Terms & Conditions */}
      <div className="border-t border-gray-300 pt-4 mb-6">
        <p className="text-xs text-gray-600 mb-2"><strong>Terms & Conditions:</strong></p>
        <ul className="text-xs text-gray-500 space-y-1 list-disc list-inside">
          <li>This is a computer-generated invoice and does not require a signature.</li>
          <li>Goods once sold will not be taken back or exchanged.</li>
          <li>All disputes are subject to jurisdiction only.</li>
          <li>Please check your bill before leaving the restaurant.</li>
        </ul>
      </div>

      {/* Footer */}
      <div className="text-center border-t-2 border-gray-800 pt-6">
        <p className="text-xl font-semibold text-gray-900 mb-2">Thank You for Dining with Us!</p>
        <p className="text-sm text-gray-600 mb-3">We hope to see you again soon</p>
        <div className="flex justify-center gap-8 text-xs text-gray-500">
          <p>Follow us: @deliciousbites</p>
          <p>|</p>
          <p>www.deliciousbites.com</p>
          <p>|</p>
          <p>Rate us on Google</p>
        </div>
      </div>

      {/* QR Code Placeholder (optional) */}
      <div className="mt-6 text-center">
        <div className="inline-block border-2 border-gray-300 p-4 rounded-lg">
          <div className="w-32 h-32 bg-gray-100 flex items-center justify-center">
            <p className="text-xs text-gray-400">QR Code<br />Digital Receipt</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper function to convert number to words (simplified for Indian numbering)
function numberToWords(num: number): string {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];

  if (num === 0) return 'Zero';

  const roundedNum = Math.floor(num);
  
  if (roundedNum < 10) return ones[roundedNum];
  if (roundedNum < 20) return teens[roundedNum - 10];
  if (roundedNum < 100) {
    const ten = Math.floor(roundedNum / 10);
    const one = roundedNum % 10;
    return tens[ten] + (one ? ' ' + ones[one] : '');
  }
  if (roundedNum < 1000) {
    const hundred = Math.floor(roundedNum / 100);
    const remainder = roundedNum % 100;
    return ones[hundred] + ' Hundred' + (remainder ? ' ' + numberToWords(remainder) : '');
  }
  if (roundedNum < 100000) {
    const thousand = Math.floor(roundedNum / 1000);
    const remainder = roundedNum % 1000;
    return numberToWords(thousand) + ' Thousand' + (remainder ? ' ' + numberToWords(remainder) : '');
  }
  if (roundedNum < 10000000) {
    const lakh = Math.floor(roundedNum / 100000);
    const remainder = roundedNum % 100000;
    return numberToWords(lakh) + ' Lakh' + (remainder ? ' ' + numberToWords(remainder) : '');
  }
  
  return 'Amount Too Large';
}
