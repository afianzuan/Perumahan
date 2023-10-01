<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice Pembayaran Iuran</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            color: #333;
        }

        .header {
            text-align: center;
            border-bottom: 2px solid #007bff;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }

        .header h1 {
            color: #007bff;
            margin: 0;
            font-size: 24px;
        }

        .header p {
            margin: 5px 0;
            color: #666;
        }

        .invoice-info {
            display: table;
            width: 100%;
            margin-bottom: 30px;
        }

        .invoice-info div {
            display: table-cell;
            width: 50%;
            vertical-align: top;
        }

        .invoice-info h3 {
            color: #007bff;
            margin: 0 0 10px 0;
            font-size: 16px;
        }

        .info-row {
            margin-bottom: 8px;
        }

        .info-label {
            font-weight: bold;
            display: inline-block;
            width: 120px;
        }

        .payment-details {
            background-color: #f8f9fa;
            border: 1px solid #dee2e6;
            border-radius: 5px;
            padding: 20px;
            margin-bottom: 30px;
        }

        .payment-details h3 {
            color: #007bff;
            margin: 0 0 15px 0;
        }

        .amount {
            font-size: 24px;
            font-weight: bold;
            color: #28a745;
            text-align: center;
            margin: 20px 0;
        }

        .status {
            text-align: center;
            padding: 15px;
            margin: 20px 0;
            border-radius: 5px;
        }

        .status-diterima {
            background-color: #d4edda;
            border: 1px solid #c3e6cb;
            color: #155724;
        }

        .status-pending {
            background-color: #fff3cd;
            border: 1px solid #ffeaa7;
            color: #856404;
        }

        .status-ditolak {
            background-color: #f8d7da;
            border: 1px solid #f5c6cb;
            color: #721c24;
        }

        .footer {
            margin-top: 50px;
            text-align: center;
            font-size: 12px;
            color: #666;
            border-top: 1px solid #dee2e6;
            padding-top: 20px;
        }
    </style>
</head>

<body>
    <div class="header">
        <h1>INVOICE PEMBAYARAN IURAN</h1>
        <p>Kompleks Perumahan</p>
        <p>{{ config('app.name', 'Laravel') }}</p>
    </div>

    <div class="invoice-info">
        <div>
            <h3>Informasi Pembayaran</h3>
            <div class="info-row">
                <span class="info-label">Kode Pembayaran:</span>
                {{ $pembayaran->kode_pembayaran }}
            </div>
            <div class="info-row">
                <span class="info-label">Tanggal Bayar:</span>
                {{ \Carbon\Carbon::parse($pembayaran->tgl_pembayaran)->format('d/m/Y') }}
            </div>
            <div class="info-row">
                <span class="info-label">Metode Pembayaran:</span>
                {{ ucfirst(str_replace('_', ' ', $pembayaran->metode_pembayaran)) }}
            </div>
        </div>

        <div>
            <h3>Informasi Warga</h3>
            <div class="info-row">
                <span class="info-label">Nama:</span>
                {{ $pembayaran->warga->nama_lengkap ?? 'N/A' }}
            </div>
            <div class="info-row">
                <span class="info-label">NIK:</span>
                {{ $pembayaran->warga->nik ?? 'N/A' }}
            </div>
            <div class="info-row">
                <span class="info-label">No. KK:</span>
                {{ $pembayaran->no_kk }}
            </div>
            <div class="info-row">
                <span class="info-label">RT/RW:</span>
                {{ $pembayaran->warga->kartuKeluarga->rt ?? 'N/A' }}/{{ $pembayaran->warga->kartuKeluarga->rw ?? 'N/A' }}
            </div>
        </div>
    </div>

    <div class="payment-details">
        <h3>Detail Pembayaran</h3>
        <div class="info-row">
            <span class="info-label">Jenis Iuran:</span>
            {{ $pembayaran->jenisIuran->nama_iuran }}
        </div>
        <div class="info-row">
            <span class="info-label">Periode:</span>
            {{ $bulan_nama }} {{ $pembayaran->tahun }}
        </div>

        <div class="amount">
            {{ 'Rp ' . number_format($pembayaran->nominal, 0, ',', '.') }}
        </div>
    </div>

    <div class="status status-{{ $pembayaran->status_validasi }}">
        <strong>Status:
            @if ($pembayaran->status_validasi === 'diterima')
                DITERIMA
            @elseif($pembayaran->status_validasi === 'pending')
                MENUNGGU VALIDASI
            @else
                DITOLAK
            @endif
        </strong>

        @if ($pembayaran->status_validasi === 'diterima')
            <p>Pembayaran telah diverifikasi dan diterima pada
                {{ \Carbon\Carbon::parse($pembayaran->validated_at)->format('d/m/Y H:i') }}</p>
        @elseif($pembayaran->status_validasi === 'pending')
            <p>Pembayaran sedang dalam proses verifikasi oleh admin</p>
        @else
            <p>Pembayaran ditolak. {{ $pembayaran->catatan_validasi }}</p>
        @endif
    </div>

    @if ($pembayaran->catatan_validasi && $pembayaran->status_validasi !== 'ditolak')
        <div style="margin-top: 20px;">
            <strong>Catatan:</strong> {{ $pembayaran->catatan_validasi }}
        </div>
    @endif

    <div class="footer">
        <p>Invoice ini digenerate secara otomatis pada {{ now()->format('d/m/Y H:i:s') }}</p>
        <p>{{ config('app.name', 'Laravel') }} - Sistem Manajemen Perumahan</p>
    </div>
</body>

</html>
