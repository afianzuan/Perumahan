<!DOCTYPE html>
<html>

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Password Anda Telah Direset</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
        }

        .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }

        .header {
            background-color: #dc2626;
            color: white;
            padding: 20px;
            text-align: center;
            border-radius: 8px 8px 0 0;
        }

        .content {
            background-color: #f9fafb;
            padding: 30px;
            border-radius: 0 0 8px 8px;
        }

        .password-box {
            background-color: white;
            padding: 20px;
            border-radius: 8px;
            border: 2px solid #dc2626;
            margin: 20px 0;
            text-align: center;
        }

        .btn {
            display: inline-block;
            background-color: #dc2626;
            color: white;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 6px;
            margin: 10px 0;
        }

        .footer {
            text-align: center;
            color: #6b7280;
            font-size: 14px;
            margin-top: 30px;
        }

        .warning {
            background-color: #fef3c7;
            border: 1px solid #f59e0b;
            padding: 15px;
            border-radius: 6px;
            margin: 20px 0;
        }

        .security-tips {
            background-color: #e0f2fe;
            border: 1px solid #0891b2;
            padding: 15px;
            border-radius: 6px;
            margin: 20px 0;
        }
    </style>
</head>

<body>
    <div class="container">
        <div class="header">
            <h1>🔒 Password Reset</h1>
            <p>Password Anda telah direset oleh administrator</p>
        </div>

        <div class="content">
            <h2>Halo, {{ $user->name }}!</h2>

            <p>Password akun Anda untuk sistem perumahan telah direset oleh administrator sistem. Berikut adalah detail
                login terbaru Anda:</p>

            <div class="password-box">
                <h3>🔑 Password Baru Anda</h3>
                <p
                    style="font-size: 24px; font-weight: bold; color: #dc2626; font-family: monospace; letter-spacing: 2px;">
                    {{ $newPassword }}
                </p>
                <p style="margin-top: 15px; color: #6b7280; font-size: 14px;">
                    Salin password ini dengan hati-hati
                </p>
            </div>

            <div class="warning">
                <strong>⚠️ Penting - Langkah Keamanan:</strong>
                <ul style="margin: 10px 0; padding-left: 20px;">
                    <li>Segera login dan ubah password ini dengan yang baru</li>
                    <li>Jangan bagikan password kepada siapa pun</li>
                    <li>Hapus email ini setelah mengganti password</li>
                </ul>
            </div>

            <p>Anda dapat login ke sistem menggunakan tombol di bawah ini:</p>

            <a href="{{ $loginUrl }}" class="btn">🔐 Login ke Sistem</a>

            <div class="security-tips">
                <h3>💡 Tips Keamanan Password</h3>
                <ul style="margin: 10px 0; padding-left: 20px;">
                    <li>Gunakan kombinasi huruf besar, kecil, angka, dan simbol</li>
                    <li>Minimal 8 karakter panjang</li>
                    <li>Jangan gunakan informasi pribadi (nama, tanggal lahir, dll)</li>
                    <li>Simpan password di tempat yang aman</li>
                </ul>
            </div>

            <h3>Informasi Reset</h3>
            <ul>
                <li><strong>Akun:</strong> {{ $user->email }}</li>
                <li><strong>Nama:</strong> {{ $user->name }}</li>
                <li><strong>Tanggal Reset:</strong> {{ date('d F Y, H:i') }} WIB</li>
                <li><strong>Direset oleh:</strong> {{ $resetBy->name }} (Administrator)</li>
            </ul>

            <p>Data warga yang terhubung dengan akun ini:</p>
            <ul>
                <li><strong>Nama:</strong> {{ $warga->nama_lengkap }}</li>
                <li><strong>NIK:</strong> {{ $warga->nik }}</li>
                @if ($warga->no_kk)
                    <li><strong>No. KK:</strong> {{ $warga->no_kk }}</li>
                @endif
            </ul>

            <div
                style="margin-top: 30px; padding: 20px; background-color: #fef2f2; border: 1px solid #fecaca; border-radius: 6px;">
                <h4 style="color: #dc2626; margin-top: 0;">🚨 Jika Anda tidak meminta reset password:</h4>
                <p style="margin-bottom: 0;">Segera hubungi administrator sistem untuk melaporkan aktivitas yang
                    mencurigakan. Kemungkinan ada yang mencoba mengakses akun Anda.</p>
            </div>
        </div>

        <div class="footer">
            <p>Email ini dikirim secara otomatis oleh sistem. Jangan membalas email ini.</p>
            <p>&copy; {{ date('Y') }} Sistem Perumahan. All rights reserved.</p>
        </div>
    </div>
</body>

</html>
