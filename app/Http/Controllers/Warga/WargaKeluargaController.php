<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use App\Http\Controllers\EnumController;
use App\Models\Warga;
use App\Models\KartuKeluarga;
use App\Enums\JenisKelamin;
use App\Enums\StatusPernikahan;
use App\Enums\Pendidikan;
use App\Enums\Agama;
use App\Enums\StatusRumah;
use App\Enums\StatusDalamKeluarga;
use App\Enums\StatusWarga;
use App\Enums\StatusKK;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Carbon\Carbon;
use Inertia\Inertia;

class WargaKeluargaController extends Controller
{
    /**
     * Display the family data for the authenticated warga
     */
    public function index()
    {
        $user = Auth::user();
        $warga = $user->warga;

        if (!$warga) {
            return redirect()->route('register.warga')
                ->with('warning', 'Silakan lengkapi data warga terlebih dahulu.');
        }

        // Get kartu keluarga
        $kartuKeluarga = KartuKeluarga::where('no_kk', $warga->no_kk)
            ->where('status_kk', StatusKK::AKTIF->value)
            ->first();

        if (!$kartuKeluarga) {
            return redirect()->route('kk.create')
                ->with('warning', 'Silakan buat kartu keluarga terlebih dahulu.');
        }

        // Get all family members
        $anggotaKeluarga = Warga::where('no_kk', $warga->no_kk)
            ->where('status_warga', StatusWarga::AKTIF->value)
            ->orderBy('status_dalam_keluarga')
            ->orderBy('tanggal_lahir')
            ->get();

        return Inertia::render('warga/keluarga', [
            'warga' => $warga,
            'kartuKeluarga' => $kartuKeluarga,
            'anggotaKeluarga' => $anggotaKeluarga,
            'enumOptions' => EnumController::getFormOptions(),
        ]);
    }

    /**
     * Show the form for editing the kartu keluarga
     */
    public function edit(KartuKeluarga $kartuKeluarga)
    {
        try {
            $user = Auth::user();
            $warga = $user->warga;

            if (!$warga) {
                return redirect()->route('register.warga')
                    ->with('error', 'Data warga tidak ditemukan.');
            }

            // Check if current user is kepala keluarga and belongs to this KK
            if ($warga->status_dalam_keluarga !== StatusDalamKeluarga::KEPALA_KELUARGA->value || $warga->no_kk !== $kartuKeluarga->no_kk) {
                return redirect()->route('warga.keluarga')
                    ->with('error', 'Hanya kepala keluarga yang dapat mengedit kartu keluarga.');
            }

            return Inertia::render('warga/keluarga/edit', [
                'kartuKeluarga' => $kartuKeluarga,
                'warga' => $warga,
                'enumOptions' => EnumController::getFormOptions(),
            ]);
        } catch (\Exception $e) {
            Log::error('Error in WargaKeluargaController@edit: ' . $e->getMessage());
            return back()->with('error', 'Terjadi kesalahan saat memuat form edit.');
        }
    }

    /**
     * Update the kartu keluarga
     */
    public function update(Request $request, KartuKeluarga $kartuKeluarga)
    {
        $user = Auth::user();
        $warga = $user->warga;

        if (!$warga) {
            return back()->with('error', 'Data warga tidak ditemukan.');
        }

        // Check if current user is kepala keluarga and belongs to this KK
        if ($warga->status_dalam_keluarga !== StatusDalamKeluarga::KEPALA_KELUARGA->value || $warga->no_kk !== $kartuKeluarga->no_kk) {
            return back()->with('error', 'Hanya kepala keluarga yang dapat mengedit kartu keluarga.');
        }

        $validated = $request->validate([
            'alamat' => 'required|string|max:500',
            'rt' => 'required|string|max:3',
            'rw' => 'required|string|max:3',
            'kelurahan' => 'required|string|max:100',
            'kecamatan' => 'required|string|max:100',
            'kota' => 'required|string|max:100',
            'provinsi' => 'required|string|max:100',
            'kode_pos' => 'required|string|max:10',
            'no_rumah' => 'nullable|string|max:10',
            'blok_rumah' => 'nullable|string|max:10',
            'status_rumah' => ['nullable', Rule::enum(StatusRumah::class)],
            'plat_kendaraan' => 'nullable|array',
            'plat_kendaraan.*' => 'nullable|string|max:15',
        ], [
            'alamat.required' => 'Alamat wajib diisi',
            'rt.required' => 'RT wajib diisi',
            'rw.required' => 'RW wajib diisi',
            'kelurahan.required' => 'Kelurahan wajib diisi',
            'kecamatan.required' => 'Kecamatan wajib diisi',
            'kota.required' => 'Kota/Kabupaten wajib diisi',
            'provinsi.required' => 'Provinsi wajib diisi',
            'kode_pos.required' => 'Kode pos wajib diisi',
            'status_rumah' => 'Status rumah tidak valid',
        ]);

        // Filter out empty plat_kendaraan values
        if (isset($validated['plat_kendaraan'])) {
            $validated['plat_kendaraan'] = array_filter($validated['plat_kendaraan'], function ($plat) {
                return !empty(trim($plat));
            });
            $validated['plat_kendaraan'] = array_values($validated['plat_kendaraan']); // Re-index array
        }


        $kartuKeluarga->update($validated);

        return redirect()->route('warga.keluarga')
            ->with('success', 'Data kartu keluarga berhasil diperbarui.');
    }

    /**
     * Update family member data (only for kepala keluarga)
     */
    public function updateMember(Request $request, Warga $warga)
    {
            $user = Auth::user();
            $currentWarga = $user->warga;

            if (!$currentWarga) {
            return back()->with('error', 'Data warga tidak ditemukan.');
            }

            // Check if current user is kepala keluarga
             if ($currentWarga->status_dalam_keluarga !== StatusDalamKeluarga::KEPALA_KELUARGA->value) {
            return back()->with('error', 'Hanya kepala keluarga yang dapat mengedit data anggota keluarga.');
            }


            // Check if target warga is in the same family
            if ($warga->no_kk !== $currentWarga->no_kk) {
            return back()->with('error', 'Anda tidak dapat mengedit data anggota keluarga lain.');
            }

            // Prevent editing own data as kepala keluarga
            if ($warga->id === $currentWarga->id) {
            return back()->with('error', 'Gunakan menu profil untuk mengedit data Anda sendiri.');
            }

            $validated = $request->validate([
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
        ], [
            'nama_lengkap.required' => 'Nama lengkap wajib diisi',
            'tempat_lahir.required' => 'Tempat lahir wajib diisi',
            'tanggal_lahir.required' => 'Tanggal lahir wajib diisi',
            'jenis_kelamin.required' => 'Jenis kelamin wajib dipilih',
            'agama.required' => 'Agama wajib diisi',
            'status_pernikahan.required' => 'Status pernikahan wajib dipilih',
            'pekerjaan.required' => 'Pekerjaan wajib diisi',
            'pendidikan.required' => 'Pendidikan wajib dipilih',
            'status_dalam_keluarga.required' => 'Status dalam keluarga wajib diisi',
            'email.email' => 'Format email tidak valid',
        ]);
            // Calculate age
        $tanggalLahir = Carbon::parse($validated['tanggal_lahir']);
        $validated['umur'] = $tanggalLahir->age;

           try {
            $warga->update($validated);

        } catch (\Exception $e) {
            Log::error('Error updating anggota keluarga: ' . $e->getMessage());
            return back()->with('error', 'Terjadi kesalahan saat memperbarui data anggota keluarga.');
        }

        return back()->with('success', 'Data anggota keluarga berhasil diperbarui.');
    }
    /**
     * Show form to add new family member (only for kepala keluarga)
     */
    public function createMember()
    {
        $user = Auth::user();
        $currentWarga = $user->warga;

        if (!$currentWarga) {
            return redirect()->route('register.warga')
                ->with('error', 'Data warga tidak ditemukan.');
        }

        // Check if current user is kepala keluarga
        if ($currentWarga->status_dalam_keluarga !== StatusDalamKeluarga::KEPALA_KELUARGA->value) {
            return redirect()->route('warga.keluarga')
                ->with('error', 'Hanya kepala keluarga yang dapat menambah anggota keluarga.');
        }

        return Inertia::render('warga/keluarga/add-member', [
            'enumOptions' => EnumController::getFormOptions(),
        ]);
    }

    /**
     * Add new family member (only for kepala keluarga)
     */
    public function addMember(Request $request)
    {
        $user = Auth::user();
        $currentWarga = $user->warga;

        if (!$currentWarga) {
        return back()->with('error', 'Data warga tidak ditemukan.');
        }
           // Check if current user is kepala keluarga
        if ($currentWarga->status_dalam_keluarga !== StatusDalamKeluarga::KEPALA_KELUARGA->value) {
            return back()->with('error', 'Hanya kepala keluarga yang dapat menambah anggota keluarga.');
        }

        $validated = $request->validate([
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
        ], [
            'nama_lengkap.required' => 'Nama lengkap wajib diisi',
            'tempat_lahir.required' => 'Tempat lahir wajib diisi',
            'tanggal_lahir.required' => 'Tanggal lahir wajib diisi',
            'jenis_kelamin.required' => 'Jenis kelamin wajib dipilih',
            'agama.required' => 'Agama wajib diisi',
            'status_pernikahan.required' => 'Status pernikahan wajib dipilih',
            'pekerjaan.required' => 'Pekerjaan wajib diisi',
            'pendidikan.required' => 'Pendidikan wajib dipilih',
            'status_dalam_keluarga.required' => 'Status dalam keluarga wajib diisi',
            'email.email' => 'Format email tidak valid',
        ]);

           // Calculate age
        $tanggalLahir = Carbon::parse($validated['tanggal_lahir']);
        $validated['umur'] = $tanggalLahir->age;


            // Add family data
        $validated['no_kk'] = $currentWarga->no_kk;
        $validated['status_warga'] = StatusWarga::AKTIF->value;

        try {
            // Create new family member
            Warga::create($validated);
        } catch (\Exception $e) {
            Log::error('Error adding anggota keluarga: ' . $e->getMessage());
            return back()->with('error', 'Terjadi kesalahan saat menambah anggota keluarga.');
        }
        return redirect()->route('warga.keluarga')
            ->with('success', 'Anggota keluarga berhasil ditambahkan.');
    }

    /**
     * Remove family member (only for kepala keluarga)
     */
    public function removeMember(Warga $warga)
    {
        try {
            $user = Auth::user();
            $currentWarga = $user->warga;

            if (!$currentWarga) {
                return back()->with('error', 'Data warga tidak ditemukan.');
            }

            // Check if current user is kepala keluarga
            if ($currentWarga->status_dalam_keluarga !== StatusDalamKeluarga::KEPALA_KELUARGA->value) {
                return back()->with('error', 'Hanya kepala keluarga yang dapat mengeluarkan anggota keluarga.');
            }

            // Prevent removing self
            if ($warga->id === $currentWarga->id) {
                return back()->with('error', 'Kepala keluarga tidak dapat mengeluarkan diri sendiri.');
            }

            // Check if the member is in the same family
            if ($warga->no_kk !== $currentWarga->no_kk) {
                return back()->with('error', 'Anggota keluarga tidak ditemukan dalam kartu keluarga yang sama.');
            }

            // Check if the member has a user account
            if ($warga->user) {
                // Now we can safely delete the warga record, user will be deleted via observer
                $warga->delete();
                return back()->with('success', 'Anggota keluarga dan akun user berhasil dihapus.');
            } else {
                // If no user account, we can safely delete the record
                $warga->delete();
                return back()->with('success', 'Anggota keluarga berhasil dihapus.');
            }
        } catch (\Exception $e) {
            Log::error('Error removing anggota keluarga: ' . $e->getMessage());
            return back()->with('error', 'Terjadi kesalahan saat mengeluarkan anggota keluarga.');
        }
    }
}
