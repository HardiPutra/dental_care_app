import { forwardRef } from "react";
import logo from "../assets/struk.png";

const KLINIK = {
  nama: "RS DENTAL CARE",
  alamat: "Jorong Pasar Baru, (Depan Dealer Yamaha) Sungai Rumbai, Dharmasraya",
  telp: "0822-8739-1357",
  dokter: "drg. Rahmalita Sari",
};

const formatRupiah = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(n) || 0);

// Format nomor invoice dari id transaksi: 123 → INV-000123
const formatNoInvoice = (txId) => (txId ? `INV-${String(txId).padStart(6, "0")}` : "-");

const InvoiceTemplate = forwardRef(({ data }, ref) => {
  if (!data) return null;

  const rincian = Array.isArray(data.rincian) ? data.rincian : [];
  const subtotal = rincian.reduce((sum, item) => sum + (Number(item.harga) || 0), 0);
  const diskonPersen = Number(data.diskon_persen) || 0;
  const nominalDiskon = (subtotal * diskonPersen) / 100;
  const total = subtotal - nominalDiskon;

  // Tanggal & pukul dari waktu transaksi dibuat
  const waktu = data.tx_created ? new Date(data.tx_created) : new Date();
  const tanggal = waktu.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const pukul = waktu.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div ref={ref} className="invoice-print">
      {/* CSS khusus printer thermal 80mm */}
      <style>{`
        @page {
          size: auto;
          margin: 15mm;
        }
        @media print {
          html, body {
            width: 100%;
            margin: 0;
            padding: 0;
          }
        }

        .invoice-print {
          width: 100%;
          max-width: 100%;
          padding: 3mm 10mm 3mm 10mm;
          font-family: Arial, Helvetica, sans-serif;
          font-size: 18px;
          line-height: 1.6;
          color: #000;
        }
        .invoice-print, .invoice-print * {
          font-weight: bold;
        }
        .inv-center { text-align: center; }
        .inv-bold { font-weight: bold; }
        .inv-logo {
          width: 25%;
          height: auto;
          object-fit: contain;
          margin: 0 auto ;
          display: block;
        }
        .inv-title { font-size: 28px; font-weight: bold; margin-top: -2px; margin-bottom: 4px; }
        .inv-sub { font-size: 16px; }
        .inv-hr {
          border: none;
          border-top: 1px dashed #000;
          margin: 10px 0;
        }
        .inv-row {
          display: flex;
          justify-content: space-between;
          gap: 8px;
        }
        .inv-row-label {
          flex-shrink: 0;
          font-family: Arial, Helvetica, sans-serif;
        }
        .inv-row-value {
          text-align: right;
          word-break: break-word;
          font-family: Arial, Helvetica, sans-serif;
        }
        .inv-item {
          display: flex;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 4px;
        }
        .inv-item-nama {
          flex: 1;
          word-break: break-word;
          font-family: Arial, Helvetica, sans-serif;
        }
        .inv-item-harga {
          flex-shrink: 0;
          text-align: right;
          font-family: Arial, Helvetica, sans-serif;
        }
        .inv-total {
          display: flex;
          justify-content: space-between;
          font-weight: bold;
          font-size: 24px;
          margin-top: 6px;
        }
        .inv-footer {
          text-align: center;
          font-size: 16px;
          margin-top: 12px;
        }
      `}</style>

      {/* ===== HEADER KLINIK ===== */}
      <div className="inv-center">
        <img src={logo} alt="" className="inv-logo" />
        <div className="inv-title">{KLINIK.nama}</div>
        <div className="inv-sub">{KLINIK.alamat}</div>
        <div className="inv-sub">Telp: {KLINIK.telp}</div>
      </div>

      <hr className="inv-hr" />

      {/* ===== INFO INVOICE ===== */}
      <div className="inv-row">
        <span className="inv-row-label">No. Invoice</span>
        <span className="inv-row-value">{formatNoInvoice(data.tx_id)}</span>
      </div>
      <div className="inv-row">
        <span className="inv-row-label">Dokter</span>
        <span className="inv-row-value">{KLINIK.dokter}</span>
      </div>
      <div className="inv-row">
        <span className="inv-row-label">Pasien</span>
        <span className="inv-row-value">{data.nama}</span>
      </div>
      <div className="inv-row">
        <span className="inv-row-label">Tanggal</span>
        <span className="inv-row-value">{tanggal}</span>
      </div>
      <div className="inv-row">
        <span className="inv-row-label">Pukul</span>
        <span className="inv-row-value">{pukul} WIB</span>
      </div>

      <hr className="inv-hr" />

      {/* ===== RINCIAN TINDAKAN ===== */}
      {rincian.length === 0 ? (
        <div className="inv-center inv-sub">Tidak ada rincian biaya</div>
      ) : (
        rincian.map((item, i) => (
          <div key={i} className="inv-item">
            <span className="inv-item-nama">{item.nama}</span>
            <span className="inv-item-harga">{formatRupiah(item.harga)}</span>
          </div>
        ))
      )}

      <hr className="inv-hr" />

      {/* ===== SUBTOTAL + DISKON + TOTAL ===== */}
      {diskonPersen > 0 && (
        <>
          <div className="inv-row">
            <span className="inv-row-label">Subtotal</span>
            <span className="inv-row-value">{formatRupiah(subtotal)}</span>
          </div>
          <div className="inv-row">
            <span className="inv-row-label">Diskon {diskonPersen}%</span>
            <span className="inv-row-value">- {formatRupiah(nominalDiskon)}</span>
          </div>
        </>
      )}
      <div className="inv-total">
        <span>TOTAL</span>
        <span>{formatRupiah(total)}</span>
      </div>

      <hr className="inv-hr" />

      {/* ===== FOOTER ===== */}
      <div className="inv-footer">
        <div>Terima kasih atas kunjungan Anda</div>
        <div>Semoga lekas sembuh</div>
      </div>
    </div>
  );
});

InvoiceTemplate.displayName = "InvoiceTemplate";

export default InvoiceTemplate;
