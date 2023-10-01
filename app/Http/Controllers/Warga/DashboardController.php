<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use App\Enums\TipeTransaksi;
use App\Http\Controllers\EnumController;
use App\Models\Kegiatan;
use App\Models\Pengumuman;
use App\Models\Warga;
use App\Models\Keuangan;
use App\Models\Pengaduan;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the warga dashboard.
     */
    public function index(): Response
    {
        try {
            $user = Auth::user();
            $warga = $user->warga()->with('kartuKeluarga')->first();

            // Ensure kegiatan status is up to date
            Kegiatan::updatePastStatuses();

            if (!$warga) {
                return Inertia::render('auth/register-warga', [
                    'message' => 'Silakan lengkapi data warga terlebih dahulu.',
                    'enumOptions' => EnumController::getFormOptions(),
                ]);
            }

            // Get latest pengumuman for warga
            $pengumuman = Pengumuman::with('createdBy:id,name')
                ->where(function ($q) {
                    $q->where('target_audience', 'semua')
                        ->orWhere('target_audience', 'warga');
                })
                ->active()
                ->latest()
                ->limit(5)
                ->get()
                ->map(function ($item) {
                    return [
                        'id' => $item->id,
                        'judul' => $item->judul,
                        'konten' => $item->konten,
                        'tipe_pengumuman' => $item->tipe_pengumuman,
                        'foto_kegiatan' => $item->foto_kegiatan,
                        'publish_date' => $item->publish_date->format('Y-m-d'),
                        'created_by' => [
                            'name' => $item->createdBy->name ?? 'Admin'
                        ]
                    ];
                });


            $auth = Auth::user();
            // Statistics
            $stats = [
                'total_pengumuman' => Pengumuman::where(function ($q) {
                    $q->where('target_audience', 'semua')
                        ->orWhere('target_audience', 'warga');
                })->active()->count(),
                'upcoming_kegiatan' => Kegiatan::published()->upcoming()->count(),
                'completed_kegiatan' => Kegiatan::published()->completed()->count(),
                'my_payments_this_year' => $user->pembayaranIuran()
                    ->where('tahun', Carbon::now()->year)
                    ->where('status_validasi', 'diterima')
                    ->count(),
                'my_pending_payments' => $user->pembayaranIuran()
                    ->whereIn('status_validasi', ['outstanding', 'pending'])
                    ->count(),
                'my_total_paid_this_year' => $user->pembayaranIuran()
                    ->where('tahun', Carbon::now()->year)
                    ->where('status_validasi', 'diterima')
                    ->sum('nominal'),
                'pengaduan_diproses' => Pengaduan::where('status_penyelesaian', 'diproses')->where('user_id', $auth->id)->count(),
                'pengaduan_selesai' => Pengaduan::where('status_penyelesaian', 'selesai')->where('user_id', $auth->id)->count(),
                'pengaduan_diajukan' => Pengaduan::where('status_penyelesaian', 'diajukan')->where('user_id', $auth->id)->count(),
                'total_pengaduan' => Pengaduan::where('user_id', $auth->id)->count()
            ];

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

            // Get upcoming kegiatan
            $upcomingKegiatan = Kegiatan::published()
                ->upcoming()
                ->orderBy('tanggal_kegiatan')
                ->limit(5)
                ->get()
                ->map(function ($item) {
                    return [
                        'id' => $item->id,
                        'judul' => $item->judul,
                        'deskripsi' => $item->deskripsi,
                        'kategori' => $item->kategori,
                        'kategori_label' => $item->kategori_label,
                        'tanggal_kegiatan' => $item->tanggal_kegiatan->toDateString(),
                        'waktu_mulai' => $item->waktu_mulai?->format('H:i'),
                        'waktu_selesai' => $item->waktu_selesai?->format('H:i'),
                        'lokasi' => $item->lokasi,
                        'foto_kegiatan' => $item->foto_kegiatan,
                        'status' => $item->status,
                        'status_label' => $item->status_label,
                        'status_color' => $item->status_color,
                        'max_peserta' => $item->max_peserta,
                        'is_upcoming' => $item->is_upcoming,
                    ];
                });

            // Get recent kegiatan (completed or past)
            $recentKegiatan = Kegiatan::published()
                ->completed()
                ->orderByDesc('tanggal_kegiatan')
                ->limit(5)
                ->get()
                ->map(function ($item) {
                    return [
                        'id' => $item->id,
                        'judul' => $item->judul,
                        'deskripsi' => $item->deskripsi,
                        'kategori' => $item->kategori,
                        'kategori_label' => $item->kategori_label,
                        'tanggal_kegiatan' => $item->tanggal_kegiatan->toDateString(),
                        'waktu_mulai' => $item->waktu_mulai?->format('H:i'),
                        'waktu_selesai' => $item->waktu_selesai?->format('H:i'),
                        'lokasi' => $item->lokasi,
                        'foto_kegiatan' => $item->foto_kegiatan,
                        'status' => $item->status,
                        'status_label' => $item->status_label,
                        'status_color' => $item->status_color,
                        'max_peserta' => $item->max_peserta,
                        'is_upcoming' => $item->is_upcoming,
                    ];
                });

            // Get recent unpaid bills for this warga
            $recentBills = $user->pembayaranIuran()
                ->with(['jenisIuran'])
                ->whereIn('status_validasi', ['outstanding', 'pending'])
                ->latest()
                ->limit(5)
                ->get()
                ->map(function ($payment) {
                    return [
                        'id' => $payment->id,
                        'kode_pembayaran' => $payment->kode_pembayaran,
                        'jenis_iuran' => $payment->jenisIuran->nama_iuran ?? 'N/A',
                        'nominal' => $payment->nominal,
                        'formatted_nominal' => $payment->formatted_nominal,
                        'bulan' => $payment->bulan,
                        'tahun' => $payment->tahun,
                        'periode_label' => $payment->periode_label,
                        'status_validasi' => $payment->status_validasi,
                        'status_label' => $payment->status_label,
                        'tgl_pembayaran' => $payment->tgl_pembayaran?->format('Y-m-d'),
                        'created_at' => $payment->created_at->format('Y-m-d H:i'),
                    ];
                });

            return Inertia::render('warga/dashboard', [
                'warga' => [
                    'id' => $warga->id,
                    'nama_lengkap' => $warga->nama_lengkap,
                    'nik' => $warga->nik,
                    'no_kk' => $warga->kartuKeluarga->no_kk ?? $warga->no_kk,
                    'jenis_kelamin' => $warga->jenis_kelamin,
                    'status_warga' => $warga->status_warga,
                ],
                'pengumuman' => [
                    'data' => $pengumuman
                ],
                'kegiatan' => [
                    'upcoming' => $upcomingKegiatan,
                    'recent' => $recentKegiatan,
                ],
                'payments' => [
                    'recent' => $recentBills,
                ],
                'stats' => $stats,
                'fotoKegiatan' => $fotoKegiatan,
            ]);
        } catch (\Exception $e) {
            Log::error('Error in Warga\DashboardController@index: ' . $e->getMessage());

            return Inertia::render('warga/dashboard', [
                'warga' => [
                    'nama_lengkap' => 'Warga',
                    'nik' => '',
                    'no_kk' => '',
                    'jenis_kelamin' => '',
                    'status_warga' => '',
                ],
                'pengumuman' => ['data' => []],
                'kegiatan' => [
                    'upcoming' => [],
                    'recent' => [],
                ],
                'payments' => [
                    'recent' => [],
                ],
                'stats' => [
                    'total_pengumuman' => 0,
                    'upcoming_kegiatan' => 0,
                    'completed_kegiatan' => 0,
                    'my_payments_this_year' => 0,
                    'my_pending_payments' => 0,
                    'my_total_paid_this_year' => 0,
                ],
                'fotoKegiatan' => [],
            ]);
        }
    }
}
