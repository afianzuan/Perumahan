<?php

namespace App\Http\Controllers\Admin;

use App\Enums\StatusWarga;
use App\Enums\TipeTransaksi;
use App\Http\Controllers\Controller;
use App\Models\KartuKeluarga;
use App\Models\Kegiatan;
use App\Models\Keuangan;
use App\Models\PembayaranIuran;
use App\Models\Pengaduan;
use App\Models\Pengumuman;
use App\Models\TelegramLog;
use App\Models\User;
use App\Models\Warga;
use Carbon\Carbon;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        // Get statistics
        $stats = [
            'total_warga' => Warga::where('status_warga', StatusWarga::AKTIF->value)->count(),
            'total_kartu_keluarga' => KartuKeluarga::count(),
            'total_pengaduan' => Pengaduan::count(),
            'pengaduan_pending' => Pengaduan::where('status_penyelesaian', 'diajukan')->count(),
            'total_pembayaran_bulan_ini' => PembayaranIuran::whereMonth('tgl_pembayaran', Carbon::now()->month)
                ->whereYear('tgl_pembayaran', Carbon::now()->year)
                ->whereNotNull('tgl_pembayaran')
                ->count(),
            'total_nominal_bulan_ini' => PembayaranIuran::whereMonth('tgl_pembayaran', Carbon::now()->month)
                ->whereYear('tgl_pembayaran', Carbon::now()->year)
                ->where('status_validasi', 'diterima')
                ->whereNotNull('tgl_pembayaran')
                ->sum('nominal'),
            'pengumuman_aktif' => Pengumuman::active()->count(),
            'pembayaran_pending' => PembayaranIuran::where('status_validasi', 'pending')->count(),
            'pembayaran_outstanding' => PembayaranIuran::where('status_validasi', 'outstanding')->count(),
            'telegram_connected' => User::whereNotNull('telegram_chat_id')
                ->where('telegram_chat_id', '!=', '')
                ->count(),
            'telegram_sent_today' => TelegramLog::whereDate('created_at', Carbon::today())
                ->where('status', 'sent')
                ->count(),
        ];

        // Get keuangan stats for grafik
        $keuanganStats = [
            'total_pemasukan' => Keuangan::where('tipe_transaksi', TipeTransaksi::PEMASUKAN->value)->sum('nominal'),
            'total_pengeluaran' => Keuangan::where('tipe_transaksi', TipeTransaksi::PENGELUARAN->value)->sum('nominal'),
            'saldo' => Keuangan::where('tipe_transaksi', TipeTransaksi::PEMASUKAN->value)->sum('nominal') -
                Keuangan::where('tipe_transaksi', TipeTransaksi::PENGELUARAN->value)->sum('nominal'),
        ];

        // Get monthly financial data for chart (last 6 months)
        $monthlyData = [];
        for ($i = 5; $i >= 0; $i--) {
            $month = Carbon::now()->subMonths($i);
            $pemasukan = Keuangan::where('tipe_transaksi', TipeTransaksi::PEMASUKAN->value)
                ->whereMonth('tanggal', $month->month)
                ->whereYear('tanggal', $month->year)
                ->sum('nominal');
            $pengeluaran = Keuangan::where('tipe_transaksi', TipeTransaksi::PENGELUARAN->value)
                ->whereMonth('tanggal', $month->month)
                ->whereYear('tanggal', $month->year)
                ->sum('nominal');

            $monthlyData[] = [
                'month' => $month->format('M Y'),
                'pemasukan' => $pemasukan,
                'pengeluaran' => $pengeluaran,
            ];
        }

        // Get recent kegiatan with photos
        $fotoKegiatan = Kegiatan::published()
            ->latest()
            ->limit(6)
            ->get()
            ->map(function ($kegiatan) {
                return [
                    'id' => $kegiatan->id,
                    'judul' => $kegiatan->judul,
                    'foto_kegiatan' => $kegiatan->foto_kegiatan,
                    'tanggal_kegiatan' => $kegiatan->tanggal_kegiatan->format('d M Y'),
                    'kategori' => $kegiatan->kategori,
                    'kategori_label' => $kegiatan->kategori_label,
                ];
            });

        // Get recent activities
        $recent = [
            'pengaduan_terbaru' => Pengaduan::with(['warga.user', 'kategoriSurat'])
                ->latest()
                ->limit(5)
                ->get()
                ->map(function ($pengaduan) {
                    return [
                        'id' => $pengaduan->id,
                        'nama_warga' => $pengaduan->warga->nama_lengkap ?? 'N/A',
                        'kategori_surat' => $pengaduan->kategoriSurat->nama_kategori ?? 'N/A',
                        'status' => $pengaduan->status_penyelesaian,
                        'created_at' => $pengaduan->created_at->toISOString(),
                    ];
                }),

            'pembayaran_terbaru' => PembayaranIuran::with(['user.warga', 'jenisIuran'])
                ->whereIn('status_validasi', ['pending', 'outstanding'])
                ->latest()
                ->limit(5)
                ->get()
                ->map(function ($pembayaran) {
                    return [
                        'id' => $pembayaran->id,
                        'nama_warga' => $pembayaran->user->warga->nama_lengkap ?? $pembayaran->user->name ?? 'N/A',
                        'jenis_iuran' => $pembayaran->jenisIuran->nama_iuran ?? 'N/A',
                        'jumlah_bayar' => $pembayaran->nominal,
                        'status' => $pembayaran->status_validasi,
                        'created_at' => $pembayaran->created_at->toISOString(),
                    ];
                }),

            'pengumuman_terbaru' => Pengumuman::active()
                ->with('user')
                ->latest()
                ->limit(5)
                ->get()
                ->map(function ($pengumuman) {
                    return [
                        'id' => $pengumuman->id,
                        'judul' => $pengumuman->judul,
                        'tipe_pengumuman' => $pengumuman->tipe_pengumuman,
                        'created_at' => $pengumuman->created_at->toISOString(),
                        'is_aktif' => $pengumuman->is_aktif,
                    ];
                }),
        ];

        return Inertia::render('admin/dashboard', [
            'stats' => $stats,
            'recent' => $recent,
            'keuanganStats' => $keuanganStats,
            'monthlyData' => $monthlyData,
            'fotoKegiatan' => $fotoKegiatan,
        ]);
    }
}
