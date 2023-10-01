<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use App\Models\Pengumuman;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class PengumumanController extends Controller
{
    /**
     * Display pengumuman for warga
     */
    public function index(Request $request)
    {
        try {
            $search = $request->input('search');

            $query = Pengumuman::query()
                ->where(function ($q) {
                    $q->where('target_audience', 'semua')
                        ->orWhere('target_audience', 'warga');
                })
                ->active()
                ->with(['createdBy:id,name']);

            if ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('judul', 'like', "%{$search}%")
                        ->orWhere('konten', 'like', "%{$search}%");
                });
            }

            $pengumuman = $query->latest()->paginate(10)->withQueryString();

            return Inertia::render('warga/pengumuman/index', [
                'pengumuman' => $pengumuman,
                'filters' => [
                    'search' => $search,
                    'status' => 'active',
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('Error in pengumuman method: '.$e->getMessage());

            return back()->with('error', 'Terjadi kesalahan saat memuat pengumuman.');
        }
    }

    /**
     * Show pengumuman detail
     */
    public function show(Pengumuman $pengumuman)
    {
        try {
            // Check if warga can access this pengumuman
            if (
                $pengumuman->target_audience !== 'semua' &&
                $pengumuman->target_audience !== 'warga'
            ) {
                return redirect()->route('warga.pengumuman.index')
                    ->with('error', 'Anda tidak memiliki akses untuk melihat pengumuman ini.');
            }

            // Pastikan pengumuman masih aktif
            if (! $pengumuman->is_aktif) {
                return redirect()->route('warga.pengumuman.index')
                    ->with('error', 'Pengumuman tidak tersedia.');
            }

            $pengumuman->load(['createdBy:id,name']);

            return Inertia::render('warga/pengumuman/show', [
                'pengumuman' => $pengumuman,
            ]);
        } catch (\Exception $e) {
            Log::error('Error in pengumumanDetail method: '.$e->getMessage());

            return back()->with('error', 'Terjadi kesalahan saat memuat detail pengumuman.');
        }
    }
}
