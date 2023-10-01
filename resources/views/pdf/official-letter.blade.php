<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Surat Resmi - {{ $kategori->nama_kategori }}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Times New Roman', serif;
            line-height: 1.6;
            color: #000;
            font-size: 12pt;
            position: relative;
            margin: 1.5cm 2cm 1.5cm 2cm;
            /* Top Right Bottom Left margins */
            padding: 0;
        }

        @page {
            margin: 1.5cm 2cm 1.5cm 2cm;
            size: A4;
        }

        /* Watermark styles */
        .watermark {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(-45deg);
            z-index: -1;
            opacity: 0.08;
            pointer-events: none;
        }

        .watermark img {
            width: 350px;
            height: auto;
        }

        /* Alternative text watermark for fallback */
        .watermark-text {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(-45deg);
            z-index: -1;
            opacity: 0.03;
            font-size: 48pt;
            font-weight: bold;
            color: #ccc;
            pointer-events: none;
            white-space: nowrap;
        }

        .letterhead {
            border-bottom: 3px solid #000;
            padding-bottom: 20px;
            margin-bottom: 30px;
            position: relative;
        }

        .letterhead::after {
            content: '';
            position: absolute;
            bottom: -6px;
            left: 0;
            right: 0;
            height: 1px;
            background-color: #000;
        }

        .letterhead-logo {
            width: 120px;
            height: 120px;
            margin: 0 auto 15px;
            display: block;
        }

        .letterhead-title {
            font-size: 16pt;
            font-weight: bold;
            margin-bottom: 3px;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #000;
        }

        .letterhead-subtitle {
            font-size: 14pt;
            font-weight: bold;
            margin-bottom: 8px;
            color: #333;
            text-transform: uppercase;
        }

        .letterhead-address {
            font-size: 10pt;
            line-height: 1.4;
            color: #555;
            margin-top: 10px;
        }

        .location-date {
            text-align: right;
            font-size: 11pt;
            margin-top: 20px;
            margin-bottom: 25px;
            font-weight: normal;
        }

        .letter-meta {
            margin-bottom: 25px;
        }

        .letter-meta table {
            width: 100%;
            border-collapse: collapse;
            font-size: 11pt;
        }

        .letter-meta td {
            padding: 4px 0;
            vertical-align: top;
        }

        .letter-meta .label {
            width: 22%;
            font-weight: normal;
        }

        .letter-meta .colon {
            width: 3%;
            text-align: center;
        }

        .letter-meta .value {
            width: 75%;
            font-weight: normal;
        }

        .letter-content {
            text-align: justify;
            margin-bottom: 35px;
            line-height: 1.8;
            font-size: 12pt;
        }

        .letter-content p {
            margin-bottom: 15px;
            text-indent: 1.5cm;
        }

        .letter-content p:first-child {
            text-indent: 1.5cm;
        }

        .letter-content table {
            margin: 20px 0;
            border-collapse: collapse;
            width: 100%;
            font-size: 11pt;
        }

        .letter-content table td,
        .letter-content table th {
            border: 1px solid #333;
            padding: 8px;
            vertical-align: top;
        }

        .letter-content table th {
            background-color: #f8f9fa;
            font-weight: bold;
            text-align: center;
        }

        .signature-section {
            margin-top: 40px;
            page-break-inside: avoid;
        }

        .signature-place {
            margin-bottom: 8px;
            font-size: 11pt;
        }

        .signature-title {
            margin-bottom: 70px;
            font-weight: bold;
            font-size: 11pt;
        }

        .signature-name {
            font-weight: bold;
            text-decoration: underline;
            font-size: 11pt;
        }

        .signature-position {
            font-style: italic;
            font-size: 10pt;
            margin-top: 3px;
        }

        /* Official stamp area */
        .stamp-area {
            position: absolute;
            right: 120px;
            bottom: 40px;
            width: 120px;
            height: 120px;
            border: 2px dashed #ccc;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 9pt;
            color: #999;
            text-align: center;
        }

        .page-break {
            page-break-before: always;
        }

        @media print {
            body {
                print-color-adjust: exact;
            }
        }
    </style>
</head>

<body>
    <!-- Watermark - default to logo -->
    @php
        // Prioritas watermark: 1) PDF settings watermark, 2) App logo, 3) Default logo, 4) Fallback text
        $watermarkLogo =
            \App\Models\SistemConfig::getConfig('pdf_settings.watermark_logo') ??
            (\App\Models\SistemConfig::getConfig('app_settings.logo') ?? '/assets/logo.png');

        // Ensure path starts with /
        if ($watermarkLogo && !str_starts_with($watermarkLogo, '/')) {
            $watermarkLogo = '/' . $watermarkLogo;
        }
    @endphp

    @if ($watermarkLogo && file_exists(public_path(ltrim($watermarkLogo, '/'))))
        <div class="watermark">
            <img src="{{ public_path(ltrim($watermarkLogo, '/')) }}" alt="Watermark Logo">
        </div>
    @elseif (isset($watermark_logo) && file_exists(public_path(ltrim($watermark_logo, '/'))))
        <div class="watermark">
            <img src="{{ public_path(ltrim($watermark_logo, '/')) }}" alt="Watermark Logo">
        </div>
    @elseif (file_exists(public_path('assets/logo.png')))
        <div class="watermark">
            <img src="{{ public_path('assets/logo.png') }}" alt="Watermark Logo">
        </div>
    @elseif (file_exists(public_path('logo.svg')))
        <div class="watermark">
            <img src="{{ public_path('logo.svg') }}" alt="Watermark Logo">
        </div>
    @else
        <div class="watermark-text">
            {{ \App\Models\SistemConfig::getConfig('pdf_settings.watermark_text', 'VILLA WINDARO PERMAI') }}
        </div>
    @endif

    <!-- Letterhead -->
    @if (isset($header))
        <div class="">
            {!! $header !!}
        </div>
        <!-- Location and Date below letterhead -->
        <div class="location-date">
            Pekanbaru, {{ $tanggal_surat ?? ($tanggal ?? now()->format('d F Y')) }}
        </div>
    @else
        <div class="letterhead">
            <!-- Logo dan header pemerintah dalam satu baris dengan alignment yang lebih baik -->
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px;">
                <tr>
                    <td style="width: 90px; text-align: center; padding-right: 20px; vertical-align: middle;">
                        @php
                            $appLogo = \App\Models\SistemConfig::getConfig('app_settings.logo') ?? '/assets/logo.png';
                            // Ensure path starts with /
                            if ($appLogo && !str_starts_with($appLogo, '/')) {
                                $appLogo = '/' . $appLogo;
                            }
                        @endphp
                        @if (isset($logo_instansi))
                            <img src="{{ public_path(ltrim($logo_instansi, '/')) }}" alt="Logo"
                                style="width: 75px; height: 75px; display: block; margin: 0 auto;">
                        @elseif ($appLogo && file_exists(public_path(ltrim($appLogo, '/'))))
                            <img src="{{ public_path(ltrim($appLogo, '/')) }}" alt="Logo"
                                style="width: 75px; height: 75px; display: block; margin: 0 auto;">
                        @elseif (file_exists(public_path('assets/logo.png')))
                            <img src="{{ public_path('assets/logo.png') }}" alt="Logo"
                                style="width: 75px; height: 75px; display: block; margin: 0 auto;">
                        @elseif (file_exists(public_path('logo.svg')))
                            <img src="{{ public_path('logo.svg') }}" alt="Logo"
                                style="width: 75px; height: 75px; display: block; margin: 0 auto;">
                        @else
                            <div
                                style="width: 75px; height: 75px; border: 2px solid #333; line-height: 71px; font-size: 8pt; text-align: center; margin: 0 auto;">
                                LOGO
                            </div>
                        @endif
                    </td>
                    <td style="text-align: center; padding: 0 15px; line-height: 1.2; vertical-align: middle;">
                        @php
                            $appName = \App\Models\SistemConfig::getConfig('app_settings.name', 'VILLA WINDARO PERMAI');
                            $department = \App\Models\SistemConfig::getConfig('organization_info.department', '');
                            $subDepartment = \App\Models\SistemConfig::getConfig(
                                'organization_info.sub_department',
                                '',
                            );
                            $fullAddress = \App\Models\SistemConfig::getConfig(
                                'app_settings.full_address',
                                'Villa Windaro Permai, Pekanbaru, Kota Pekanbaru, Provinsi Riau 28292',
                            );
                        @endphp

                        <!-- App Name -->
                        <div
                            style="font-size: 15pt; font-weight: bold; margin-bottom: 2px; color: #000; line-height: 1.1;">
                            {{ $appName }}
                        </div>

                        <!-- Department (optional) -->
                        @if (!empty($department))
                            <div
                                style="font-size: 13pt; font-weight: bold; margin-bottom: 2px; color: #333; line-height: 1.1;">
                                {{ $department }}
                            </div>
                        @endif

                        <!-- Sub Department (optional) -->
                        @if (!empty($subDepartment))
                            <div
                                style="font-size: 14pt; font-weight: bold; margin-bottom: 8px; color: #000; line-height: 1.1;">
                                {{ $subDepartment }}
                            </div>
                        @endif

                        <!-- Full Address -->
                        <div
                            style="font-size: 9pt; line-height: 1.2; color: #555; margin-top: {{ empty($department) && empty($subDepartment) ? '8px' : '3px' }};">
                            {{ $fullAddress }}
                        </div>
                    </td>
                </tr>
            </table>
        </div>
        <!-- Location and Date below letterhead -->
        <div class="location-date">
            Pekanbaru, {{ $tanggal_surat ?? ($tanggal ?? now()->format('d F Y')) }}
        </div>
    @endif

    <!-- Letter Metadata -->
    <div class="letter-meta">
        <table>
            <tr>
                <td class="label">Nomor</td>
                <td class="colon">:</td>
                <td class="value"><strong>{{ $nomor_surat }}</strong></td>
            </tr>
            <tr>
                <td class="label">Lampiran</td>
                <td class="colon">:</td>
                <td class="value">{{ isset($lampiran) ? $lampiran : '-' }}</td>
            </tr>
            <tr>
                <td class="label">Hal</td>
                <td class="colon">:</td>
                <td class="value"><strong>{{ $kategori->nama_kategori ?? 'Tanda Terima Pengaduan' }}</strong></td>
            </tr>
        </table>
    </div>

    <!-- Greeting -->
    <div style="margin-bottom: 18px;">
        <p style="margin-bottom: 0; text-indent: 0;">Dengan hormat,</p>
    </div>

    <!-- Letter Content -->
    <div class="letter-content">
        @if (isset($pengaduan))
            <!-- Pengaduan specific content - simplified -->
            <p>Dengan ini kami menyampaikan tanda terima pengaduan warga dengan rincian sebagai berikut:</p>

            <div style="margin: 20px 0; line-height: 1.8;">
                <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
                    <tr>
                        <td style="width: 25%; padding: 6px 0; vertical-align: top;"><strong>Kode Pengaduan</strong>
                        </td>
                        <td style="width: 3%; padding: 6px 0; text-align: center;">:</td>
                        <td style="padding: 6px 0;">{{ $pengaduan->kode_pengaduan }}</td>
                    </tr>
                    <tr>
                        <td style="padding: 6px 0; vertical-align: top;"><strong>Tanggal Pengaduan</strong></td>
                        <td style="padding: 6px 0; text-align: center;">:</td>
                        <td style="padding: 6px 0;">
                            {{ \Carbon\Carbon::parse($pengaduan->tgl_pengaduan ?? $pengaduan->created_at)->locale('id')->isoFormat('dddd, D MMMM Y') }}
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 6px 0; vertical-align: top;"><strong>Judul</strong></td>
                        <td style="padding: 6px 0; text-align: center;">:</td>
                        <td style="padding: 6px 0;">
                            {{ $pengaduan->judul ?? ($pengaduan->judul_pengaduan ?? 'Tidak tersedia') }}</td>
                    </tr>
                    @if ($pengaduan->lokasi_pengaduan)
                        <tr>
                            <td style="padding: 6px 0; vertical-align: top;"><strong>Lokasi</strong></td>
                            <td style="padding: 6px 0; text-align: center;">:</td>
                            <td style="padding: 6px 0;">{{ $pengaduan->lokasi_pengaduan }}</td>
                        </tr>
                    @endif
                    <tr>
                        <td style="padding: 6px 0; vertical-align: top;"><strong>Status</strong></td>
                        <td style="padding: 6px 0; text-align: center;">:</td>
                        <td style="padding: 6px 0;">{{ ucfirst($pengaduan->status_penyelesaian ?? 'Diajukan') }}</td>
                    </tr>
                </table>
            </div>

            @if (isset($pelapor))
                <p style="margin-top: 20px; margin-bottom: 10px;"><strong>Data Pelapor:</strong></p>
                <table style="width: 100%; border-collapse: collapse; margin: 10px 0;">
                    <tr>
                        <td style="width: 25%; padding: 4px 0; vertical-align: top;"><strong>Nama</strong></td>
                        <td style="width: 3%; padding: 4px 0; text-align: center;">:</td>
                        <td style="padding: 4px 0;">{{ $pelapor['nama'] ?? 'Tidak tersedia' }}</td>
                    </tr>
                    <tr>
                        <td style="padding: 4px 0; vertical-align: top;"><strong>Alamat</strong></td>
                        <td style="padding: 4px 0; text-align: center;">:</td>
                        <td style="padding: 4px 0;">
                            {{ $pelapor['alamat'] ?? 'Tidak tersedia' }}{{ isset($pelapor['rt_rw']) ? ', RT/RW: ' . $pelapor['rt_rw'] : '' }}
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 4px 0; vertical-align: top;"><strong>No. HP</strong></td>
                        <td style="padding: 4px 0; text-align: center;">:</td>
                        <td style="padding: 4px 0;">{{ $pelapor['no_hp'] ?? 'Tidak tersedia' }}</td>
                    </tr>
                </table>
            @endif

            <p style="margin-top: 25px;">Pengaduan ini akan segera ditindaklanjuti sesuai dengan prosedur yang berlaku.
                Terima kasih atas partisipasi Anda dalam menjaga kualitas lingkungan perumahan.</p>
        @elseif ($isi_surat)
            @if (strpos($isi_surat, '<') !== false)
                {!! $isi_surat !!}
            @else
                @php
                    // Process the letter content to handle line breaks and formatting
                    $paragraphs = explode("\n\n", $isi_surat);
                @endphp
                @foreach ($paragraphs as $paragraph)
                    @if (trim($paragraph))
                        <p>{{ trim($paragraph) }}</p>
                    @endif
                @endforeach
            @endif
        @else
            <p>Template surat belum tersedia untuk kategori ini.</p>
        @endif
    </div>

    @if (isset($footer) && !empty($footer))
        <!-- Custom Footer -->
        <div class="letter-footer">
            {!! $footer !!}
        </div>
    @else
        <!-- Default Closing - simplified -->
        <div style="margin-bottom: 20px;">
            <p style="text-indent: 1.5cm;">Demikian surat ini kami sampaikan. Atas perhatian dan kerjasamanya kami
                ucapkan terima kasih.</p>
        </div>

        <!-- Default Signature - positioned to the right -->
        <div class="signature-section">
            <table style="width: 100%; margin-top: 30px;">
                <tr>
                    <td style="width: 50%;"></td>
                    <td style="width: 50%; text-align: center;">
                        <div style="display: inline-block; text-align: center; min-width: 180px;">
                            <div style="margin-bottom: 8px; font-size: 11pt;">
                                Pekanbaru, {{ $tanggal_surat ?? ($tanggal ?? now()->format('d F Y')) }}
                            </div>
                            @php
                                $signerPosition = \App\Models\SistemConfig::getConfig(
                                    'signer_info.position',
                                    'Ketua RT',
                                );
                            @endphp
                            <div style="margin-bottom: 15px; font-weight: bold; font-size: 11pt;">
                                {{ $penandatangan['jabatan'] ?? $signerPosition }}
                            </div>

                            @if (isset($signature) && (isset($signature['signature_data']) || isset($signature['signature_image'])))
                                <div style="margin: 15px 0;">
                                    @if (isset($signature['signature_data']))
                                        {{-- Use base64 data URL first (preferred for PDF) --}}
                                        <img src="{{ $signature['signature_data'] }}" alt="Tanda Tangan Digital"
                                            style="max-width: 120px; height: auto;">
                                    @elseif (isset($signature['signature_image']))
                                        {{-- Fallback to file path for backward compatibility --}}
                                        @php
                                            $signaturePath = $signature['signature_image'];
                                            // Handle both absolute and relative paths
                                            if (str_starts_with($signaturePath, 'storage/')) {
                                                $fullPath = public_path($signaturePath);
                                            } elseif (str_starts_with($signaturePath, '/')) {
                                                $fullPath = public_path(ltrim($signaturePath, '/'));
                                            } else {
                                                $fullPath = Storage::disk('public')->path($signaturePath);
                                            }
                                        @endphp
                                        @if (file_exists($fullPath))
                                            <img src="{{ $fullPath }}" alt="Tanda Tangan Digital"
                                                style="max-width: 120px; height: auto;">
                                        @else
                                            <div style="font-size: 8pt; color: #999; font-style: italic;">
                                                [Tanda tangan tidak ditemukan: {{ $signaturePath }}]
                                            </div>
                                        @endif
                                    @endif
                                </div>
                            @else
                                <div
                                    style="height: 60px; margin: 15px 0; border-bottom: 1px solid #000; width: 180px;">
                                    <!-- Space for signature -->
                                </div>
                            @endif

                            <div
                                style="font-weight: bold; text-decoration: underline; font-size: 11pt; margin-top: 5px;">
                                {{ $penandatangan['nama'] ?? \App\Models\SistemConfig::getConfig('signer_info.name', '( ................................ )') }}
                            </div>
                        </div>
                    </td>
                </tr>
            </table>
        </div>
    @endif

    <!-- Page Footer -->
    <div
        style="position: fixed; bottom: 15px; left: 0; right: 0; text-align: center; font-size: 9pt; color: #666; border-top: 1px solid #ccc; padding-top: 8px;">
        <em>{{ \App\Models\SistemConfig::getConfig('pdf_settings.footer_text', 'Dokumen ini telah ditandatangani secara elektronik dan sah tanpa perlu tanda tangan basah sesuai UU No. 11 Tahun 2008 tentang ITE') }}</em>
    </div>
</body>

</html>
