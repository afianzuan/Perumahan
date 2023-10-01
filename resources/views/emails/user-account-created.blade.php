<!DOCTYPE html>
<html>

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Akun Anda Telah Dibuat</title>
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
            background-color: #2563eb;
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

        .credentials {
            background-color: white;
            padding: 20px;
            border-radius: 8px;
            border: 1px solid #e5e7eb;
            margin: 20px 0;
        }

        .btn {
            display: inline-block;
            background-color: #2563eb;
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
    </style>
</head>

<body>
    <div class="container">
        <div class="header">
            <h1>Akun Sistem Perumahan</h1>
            <p>Akun Anda telah berhasil dibuat</p>
        </div>

        <div class="content">
            <h2>Halo, {{ $user->name }}!</h2>

            <p>Akun Anda untuk sistem perumahan telah berhasil dibuat oleh administrator. Berikut adalah detail login
                Anda:</p>

            <div class="credentials">
                <h3>Detail Akun</h3>
                <table>
                    <tr>
                        <td><strong>Nama:</strong></td>
                        <td>{{ $user->name }}</td>
                    </tr>
                    <tr>
                        <td><strong>Email/Username:</strong></td>
                        <td>{{ $user->email }}</td>
                    </tr>
                    <tr>
                        <td><strong>Password:</strong></td>
                        <td><code
                                style="background-color: #f3f4f6; padding: 4px 8px; border-radius: 4px;">{{ $password }}</code>
                        </td>
                    </tr>
                </table>
            </div>

            <div class="warning">
                <strong>⚠️ Penting:</strong> Untuk keamanan akun Anda, segera ubah password setelah login pertama kali.
            </div>

            <p>Anda dapat login ke sistem menggunakan tombol di bawah ini:</p>

            <a href="{{ $loginUrl }}" class="btn">Login ke Sistem</a>

            <h3>Informasi Tambahan</h3>
            <ul>
                <li>Simpan email ini dengan aman sebagai referensi</li>
                <li>Jangan bagikan password Anda kepada siapa pun</li>
                <li>Hubungi administrator jika mengalami kesulitan login</li>
                <li>Password bersifat case-sensitive (huruf besar/kecil berpengaruh)</li>
            </ul>

            <p>Data warga yang terhubung dengan akun ini:</p>
            <ul>
                <li><strong>Nama:</strong> {{ $warga->nama_lengkap }}</li>
                <li><strong>NIK:</strong> {{ $warga->nik }}</li>
                @if ($warga->no_kk)
                    <li><strong>No. KK:</strong> {{ $warga->no_kk }}</li>
                @endif
            </ul>
        </div>

        <div class="footer">
            <p>Email ini dikirim secara otomatis oleh sistem. Jangan membalas email ini.</p>
            <p>&copy; {{ date('Y') }} Sistem Perumahan. All rights reserved.</p>
        </div>
    </div>
</body>

</html>
