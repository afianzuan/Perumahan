<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\EnumController;
use App\Http\Requests\StoreKartuKeluargaRequest;
use App\Http\Requests\UpdateKartuKeluargaRequest;
use App\Http\Resources\KartuKeluargaResource;
use App\Http\Resources\KartuKeluargaCollection;
use App\Models\KartuKeluarga;
use App\Services\KartuKeluargaService;
use App\Enums\JenisKelamin;
use App\Enums\StatusPernikahan;
use App\Enums\Pendidikan;
use App\Enums\Agama;
use App\Enums\StatusRumah;
use App\Enums\StatusDalamKeluarga;
use App\Enums\StatusWarga;
use App\Enums\StatusKK;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class KartuKeluargaController extends Controller
{
    /**
     * KartuKeluarga service instance
     */
    protected KartuKeluargaService $kartuKeluargaService;

    /**
     * Constructor with dependency injection
     */
    public function __construct(KartuKeluargaService $kartuKeluargaService)
    {
        $this->kartuKeluargaService = $kartuKeluargaService;
    }

    /**
     * Display a listing of kartu keluarga with filters and search
     */
    public function index(Request $request)
    {
        try {
            // Get paginated kartu keluarga data
            $kartuKeluarga = $this->kartuKeluargaService->getPaginatedKartuKeluarga($request);

            // Transform data using Resource Collection
            $kartuKeluargaCollection = new KartuKeluargaCollection($kartuKeluarga);

            // Get statistics and filter options
            $stats = $this->kartuKeluargaService->getKartuKeluargaStatistics();
            $rtRwOptions = $this->kartuKeluargaService->getRtRwOptions();

            return Inertia::render('admin/kartu-keluarga/index', [
                'kartuKeluarga' => $kartuKeluargaCollection,
                'stats' => $stats,
                'filters' => $request->only(['search', 'status', 'rt', 'rw', 'kelurahan']),
                'rtRwOptions' => $rtRwOptions,
                'enumOptions' => EnumController::getFormOptions(),
                'sortBy' => $request->get('sort_by', 'no_kk'),
                'sortOrder' => $request->get('sort_order', 'asc'),
            ]);
        } catch (\Exception $e) {
            Log::error('Error in KartuKeluargaController@index: ' . $e->getMessage(), [
                'request' => $request->all(),
                'trace' => $e->getTraceAsString()
            ]);

            return redirect()->back()
                ->with('error', 'Terjadi kesalahan saat memuat data kartu keluarga.');
        }
    }

    /**
     * Show the form for creating a new kartu keluarga
     */
    public function create()
    {
        try {
            $wargaOptions = $this->kartuKeluargaService->getWargaOptions();

            return Inertia::render('admin/kartu-keluarga/create', [
                'wargaOptions' => $wargaOptions,
                'enumOptions' => EnumController::getFormOptions(),
            ]);
        } catch (\Exception $e) {
            Log::error('Error in KartuKeluargaController@create: ' . $e->getMessage());

            return redirect()->route('admin.kartu-keluarga.index')
                ->with('error', 'Terjadi kesalahan saat memuat halaman tambah kartu keluarga.');
        }
    }

    /**
     * Store a newly created kartu keluarga
     */
    public function store(StoreKartuKeluargaRequest $request)
    {
        $kartuKeluarga = $this->kartuKeluargaService->createKartuKeluarga($request->validated());

        return redirect()->route('admin.kartu-keluarga.index')
            ->with('success', 'Data kartu keluarga berhasil ditambahkan.');
    }

    /**
     * Display the specified kartu keluarga
     */
    public function show(KartuKeluarga $kartuKeluarga)
    {
        $kartuKeluargaWithRelations = $this->kartuKeluargaService->getKartuKeluargaWithRelations($kartuKeluarga);
        $kartuKeluargaResource = new KartuKeluargaResource($kartuKeluargaWithRelations);

        // Get anggota keluarga with comprehensive data
        $anggotaKeluarga = $kartuKeluarga->warga()
            ->orderByRaw("CASE
                    WHEN status_dalam_keluarga = 'Kepala Keluarga' THEN 1
                    WHEN status_dalam_keluarga IN ('Istri', 'Suami') THEN 2
                    WHEN status_dalam_keluarga = 'Anak' THEN 3
                    ELSE 4
                    END")
            ->get()
            ->map(function ($warga) {
                return [
                    'id' => $warga->id,
                    'nik' => $warga->nik,
                    'nama_lengkap' => $warga->nama_lengkap,
                    'jenis_kelamin' => $warga->jenis_kelamin,
                    'jenis_kelamin_label' => $warga->jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan',
                    'tempat_lahir' => $warga->tempat_lahir,
                    'tanggal_lahir' => $warga->tanggal_lahir?->format('Y-m-d'),
                    'tanggal_lahir_formatted' => $warga->tanggal_lahir?->format('d/m/Y'),
                    'umur' => $warga->umur,
                    'agama' => $warga->agama,
                    'status_pernikahan' => $warga->status_pernikahan,
                    'pekerjaan' => $warga->pekerjaan,
                    'pendidikan' => $warga->pendidikan,
                    'status_dalam_keluarga' => $warga->status_dalam_keluarga,
                    'hubungan_keluarga' => $warga->hubungan_keluarga,
                    'status_warga' => $warga->status_warga,
                    'no_telp' => $warga->no_telp,
                    'email' => $warga->email,
                    'no_rumah' => $warga->no_rumah,
                    'status_kependudukan' => $warga->status_kependudukan,
                    'keterangan_pindah' => $warga->keterangan_pindah,
                    'is_verified' => $warga->is_verified,
                    'verified_at' => $warga->verified_at?->format('d/m/Y H:i'),
                    'created_at' => $warga->created_at?->format('d/m/Y H:i'),
                    'updated_at' => $warga->updated_at?->format('d/m/Y H:i'),
                    // Add user account info if exists
                    'user_account' => $warga->user ? [
                        'id' => $warga->user->id,
                        'email' => $warga->user->email,
                        'email_verified_at' => $warga->user->email_verified_at?->format('d/m/Y H:i'),
                        'is_active' => $warga->user->is_active,
                        'last_login_at' => $warga->user->last_login_at?->format('d/m/Y H:i'),
                    ] : null,
                ];
            });

        // Get family statistics
        $familyStats = [
            'total_anggota' => $anggotaKeluarga->count(),
            'laki_laki' => $anggotaKeluarga->where('jenis_kelamin', 'L')->count(),
            'perempuan' => $anggotaKeluarga->where('jenis_kelamin', 'P')->count(),
            'active' => $anggotaKeluarga->where('status_warga', 'active')->count(),
            'inactive' => $anggotaKeluarga->where('status_warga', 'inactive')->count(),
            'moved' => $anggotaKeluarga->where('status_warga', 'moved')->count(),
            'deceased' => $anggotaKeluarga->where('status_warga', 'deceased')->count(),
            'verified' => $anggotaKeluarga->where('is_verified', true)->count(),
            'with_account' => $anggotaKeluarga->filter(fn($w) => !is_null($w['user_account']))->count(),
            'age_groups' => [
                'balita' => $anggotaKeluarga->filter(fn($w) => $w['umur'] >= 0 && $w['umur'] <= 5)->count(),
                'anak' => $anggotaKeluarga->filter(fn($w) => $w['umur'] >= 6 && $w['umur'] <= 17)->count(),
                'dewasa' => $anggotaKeluarga->filter(fn($w) => $w['umur'] >= 18 && $w['umur'] <= 59)->count(),
                'lansia' => $anggotaKeluarga->filter(fn($w) => $w['umur'] >= 60)->count(),
            ],
            'education_levels' => $anggotaKeluarga->groupBy('pendidikan')->map->count()->toArray(),
            'religions' => $anggotaKeluarga->groupBy('agama')->map->count()->toArray(),
            'occupations' => $anggotaKeluarga->groupBy('pekerjaan')->map->count()->toArray(),
        ];

        // Get related financial data if exists
        $financialData = [];
        if (class_exists('\App\Models\PembayaranIuran')) {
            $financialData = \App\Models\PembayaranIuran::where('no_kk', $kartuKeluarga->no_kk)
                ->selectRaw('
                        COUNT(*) as total_pembayaran,
                        SUM(CASE WHEN status_validasi = "diterima" THEN nominal ELSE 0 END) as total_lunas,
                        SUM(CASE WHEN status_validasi = "pending" THEN nominal ELSE 0 END) as total_tunggakan,
                        MAX(tgl_pembayaran) as pembayaran_terakhir
                    ')
                ->first();

            $financialData = [
                'total_pembayaran' => $financialData->total_pembayaran ?? 0,
                'total_lunas' => $financialData->total_lunas ?? 0,
                'total_tunggakan' => $financialData->total_tunggakan ?? 0,
                'pembayaran_terakhir' => $financialData->pembayaran_terakhir ?
                    \Carbon\Carbon::parse($financialData->pembayaran_terakhir)->format('d/m/Y') : null,
            ];
        }

        return Inertia::render('admin/kartu-keluarga/show', [
            'kartuKeluarga' => $kartuKeluargaResource->resolve(),
            'anggotaKeluarga' => $anggotaKeluarga,
            'familyStats' => $familyStats,
            'financialData' => $financialData,
            'enumOptions' => EnumController::getFormOptions(),
        ]);
    }

    /**
     * Show the form for editing the specified kartu keluarga
     */
    public function edit(KartuKeluarga $kartuKeluarga)
    {
        $wargaOptions = $this->kartuKeluargaService->getWargaOptions();

        // Transform kartu keluarga data for editing
        $kartuKeluargaData = [
            'id' => $kartuKeluarga->id,
            'no_kk' => $kartuKeluarga->no_kk,
            'kepala_keluarga_nik' => $kartuKeluarga->kepala_keluarga_nik,
            'nama_kepala_keluarga' => $kartuKeluarga->nama_kepala_keluarga,
            'nama_istri' => $kartuKeluarga->nama_istri,
            'nama_anak' => $kartuKeluarga->nama_anak,
            'alamat' => $kartuKeluarga->alamat,
            'rt' => $kartuKeluarga->rt,
            'rw' => $kartuKeluarga->rw,
            'kelurahan' => $kartuKeluarga->kelurahan,
            'kecamatan' => $kartuKeluarga->kecamatan,
            'kota' => $kartuKeluarga->kota,
            'provinsi' => $kartuKeluarga->provinsi,
            'kode_pos' => $kartuKeluarga->kode_pos,
            'no_rumah' => $kartuKeluarga->no_rumah,
            'blok_rumah' => $kartuKeluarga->blok_rumah,
            'status_rumah' => $kartuKeluarga->status_rumah,
            'plat_kendaraan' => $kartuKeluarga->plat_kendaraan ?? [],
            'status_kk' => $kartuKeluarga->status_kk,
            'tgl_pindah' => $kartuKeluarga->tgl_pindah?->format('Y-m-d'),
        ];

        $rtRwOptions = $this->kartuKeluargaService->getRtRwOptions();

        // Get family members
        $familyMembers = \App\Models\Warga::where('no_kk', $kartuKeluarga->no_kk)
            ->orderByRaw("CASE
                WHEN status_dalam_keluarga = 'Kepala Keluarga' THEN 1
                WHEN status_dalam_keluarga IN ('Istri', 'Suami') THEN 2
                WHEN status_dalam_keluarga = 'Anak' THEN 3
                ELSE 4
                END")
            ->get()
            ->map(function ($member) {
                return [
                    'id' => $member->id,
                    'nik' => $member->nik,
                    'nama_lengkap' => $member->nama_lengkap,
                    'jenis_kelamin' => $member->jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan',
                    'tempat_lahir' => $member->tempat_lahir,
                    'tanggal_lahir' => $member->tanggal_lahir,
                    'agama' => $member->agama,
                    'status_pernikahan' => $member->status_pernikahan,
                    'pekerjaan' => $member->pekerjaan,
                    'pendidikan' => $member->pendidikan,
                    'status_dalam_keluarga' => $member->status_dalam_keluarga,
                    'status_warga' => $member->status_warga,
                    'no_telp' => $member->no_telp,
                    'email' => $member->email,
                    'umur' => $member->umur, // Uses the accessor
                ];
            });
        return Inertia::render('admin/kartu-keluarga/edit', [
            'kartuKeluarga' => $kartuKeluargaData,
            'wargaOptions' => $wargaOptions,
            'rtRwOptions' => $rtRwOptions,
            'familyMembers' => $familyMembers,
            'enumOptions' => EnumController::getFormOptions(),
        ]);
    }


    /**
     * Update the specified kartu keluarga
     */
    public function update(UpdateKartuKeluargaRequest $request, KartuKeluarga $kartuKeluarga)
    {
        $this->kartuKeluargaService->updateKartuKeluarga($kartuKeluarga, $request->validated());

        return redirect()->route('admin.kartu-keluarga.index')
            ->with('success', 'Data kartu keluarga berhasil diperbarui.');
    }

    /**
     * Remove the specified kartu keluarga
     */
    public function destroy(KartuKeluarga $kartuKeluarga)
    {
        $this->kartuKeluargaService->deleteKartuKeluarga($kartuKeluarga);

        return redirect()->route('admin.kartu-keluarga.index')
            ->with('success', 'Data kartu keluarga berhasil dihapus.');
    }

    /**
     * Add new family member to kartu keluarga
     */
    public function addMember(Request $request, KartuKeluarga $kartuKeluarga)
    {
        $validated = $request->validate([
            'nik' => 'required|string|size:16|unique:warga,nik',
            'nama_lengkap' => 'required|string|max:255',
            'tempat_lahir' => 'required|string|max:100',
            'tanggal_lahir' => 'required|date',
            'jenis_kelamin' => ['required', Rule::enum(JenisKelamin::class)],
            'agama' => ['required', Rule::enum(Agama::class)],
            'status_pernikahan' => ['required', Rule::enum(StatusPernikahan::class)],
            'pekerjaan' => 'required|string|max:100',
            'pendidikan' => ['required', Rule::enum(Pendidikan::class)],
            'status_dalam_keluarga' => ['required', Rule::enum(StatusDalamKeluarga::class)],
            'no_telp' => 'nullable|string|max:15',
            'email' => 'nullable|email|max:255',
        ]);

        // Enums are already converted to proper values by Rule::enum
        $this->kartuKeluargaService->addFamilyMember($kartuKeluarga, $validated);

        return redirect()->back()
            ->with('success', 'Anggota keluarga berhasil ditambahkan.');
    }

    /**
     * Remove family member from kartu keluarga
     */
    public function removeMember(KartuKeluarga $kartuKeluarga, \App\Models\Warga $warga)
    {
        // Check if warga belongs to this family
        if ($warga->no_kk !== $kartuKeluarga->no_kk) {
            return redirect()->back()
                ->with('error', 'Anggota keluarga tidak ditemukan dalam kartu keluarga ini.');
        }

        // Prevent removing kepala keluarga
        if ($warga->nik === $kartuKeluarga->kepala_keluarga_nik) {
            return redirect()->back()
                ->with('error', 'Tidak dapat menghapus kepala keluarga. Ganti kepala keluarga terlebih dahulu.');
        }

        $this->kartuKeluargaService->removeFamilyMember($warga);

        return redirect()->back()
            ->with('success', 'Anggota keluarga berhasil dihapus.');
    }

    /**
     * Update status kartu keluarga
     */
    public function updateStatus(Request $request, KartuKeluarga $kartuKeluarga)
    {
        $request->validate([
            'status' => ['required', 'in:active,inactive,moved']
        ]);

        DB::transaction(function () use ($request, $kartuKeluarga) {
            // Update status KK
            $kartuKeluarga->update([
                'status_kk' => $request->status,
                'tgl_pindah' => $request->status === 'moved' ? now() : null
            ]);

            // Update status anggota keluarga berdasarkan status KK
            $statusWarga = match ($request->status) {
                'active' => 'active',
                'inactive' => 'inactive',
                'moved' => 'moved',
                default => 'active'
            };

            // Update semua anggota keluarga
            $kartuKeluarga->warga()->update([
                'status_warga' => $statusWarga,
                'tgl_pindah' => $request->status === 'moved' ? now() : null,
            ]);
        });

        return redirect()->back()
            ->with('success', "Status kartu keluarga dan {$kartuKeluarga->warga()->count()} anggota keluarga berhasil diperbarui.");
    }

    /**
     * Bulk delete kartu keluarga
     */
    public function bulkDelete(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:kartu_keluarga,id'
        ]);

        $result = $this->kartuKeluargaService->bulkDeleteKartuKeluarga($request->ids);

        if (!empty($result['errors'])) {
            Log::warning('Some errors occurred during bulk delete', $result['errors']);
        }

        $message = "Berhasil menghapus {$result['deleted_kartu_keluarga']} kartu keluarga";
        if ($result['deleted_members'] > 0) {
            $message .= " dan {$result['deleted_members']} anggota keluarga";
        }

        return redirect()->back()->with('success', $message);
    }

    /**
     * Bulk update status kartu keluarga
     */
    public function bulkStatus(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:kartu_keluarga,id',
            'status' => 'required|in:active,inactive,moved'
        ]);

        $kartuKeluargaList = KartuKeluarga::whereIn('id', $request->ids)->get();
        $count = $kartuKeluargaList->count();
        $totalAnggota = 0;

        DB::transaction(function () use ($request, $kartuKeluargaList, &$totalAnggota) {
            foreach ($kartuKeluargaList as $kk) {
                // Update status KK
                $kk->update([
                    'status_kk' => $request->status,
                    'tgl_pindah' => $request->status === 'moved' ? now() : null
                ]);

                // Update status anggota keluarga berdasarkan status KK
                $statusWarga = match ($request->status) {
                    'active' => 'active',
                    'inactive' => 'inactive',
                    'moved' => 'moved',
                    default => 'active'
                };

                // Update semua anggota keluarga
                $anggotaCount = $kk->anggotaKeluarga()->update([
                    'status_warga' => $statusWarga,
                    'tgl_pindah' => $request->status === 'moved' ? now() : null,
                    'keterangan_pindah' => $request->status === 'moved' ? 'Pindah mengikuti Kartu Keluarga' : null
                ]);

                $totalAnggota += $kk->anggotaKeluarga()->count();
            }
        });

        return redirect()->back()
            ->with('success', "Berhasil mengubah status {$count} kartu keluarga dan {$totalAnggota} anggota keluarga menjadi {$request->status}.");
    }
}
