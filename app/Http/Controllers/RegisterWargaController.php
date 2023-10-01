<?php

namespace App\Http\Controllers;

use App\Models\Warga;
use App\Models\KartuKeluarga;
use App\Http\Controllers\EnumController;
use App\Http\Requests\RegisterWargaRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class RegisterWargaController extends Controller
{
    public function create()
    {
        return Inertia::render('auth/register-warga', [
            'enumOptions' => EnumController::getFormOptions(),
        ]);
    }

    public function store(RegisterWargaRequest $request)
    {
        Log::info('RegisterWargaController store method called', [
            'user_id' => Auth::id(),
        ]);

        $user = Auth::user();
        $data = $request->validated();

        Log::info('Validation passed', ['validated_data' => $data]);

        // Check if KK exists
        $kartuKeluarga = null;
        $shouldCreateKK = false;
        if (!empty($data['no_kk'])) {
            $kartuKeluarga = KartuKeluarga::where('no_kk', $data['no_kk'])
                ->where('status_kk', 'active')
                ->first();

            if (!$kartuKeluarga) {
                // KK not found, we'll create warga first then redirect to KK creation
                $shouldCreateKK = true;
            }
        }

        try {
            DB::beginTransaction();

            $warga = Warga::create([
                'user_id' => $user->id,
                'nik' => $data['nik'],
                'nama_lengkap' => $data['nama_lengkap'],
                'tempat_lahir' => $data['tempat_lahir'],
                'tanggal_lahir' => $data['tanggal_lahir'],
                'jenis_kelamin' => $data['jenis_kelamin'],
                'agama' => $data['agama'],
                'pendidikan' => $data['pendidikan'] ?? null,
                'pekerjaan' => $data['pekerjaan'] ?? null,
                'status_pernikahan' => $data['status_pernikahan'],
                'status_dalam_keluarga' => $data['status_dalam_keluarga'],
                'no_kk' => $data['no_kk'] ?? null,
                'no_telp' => $data['no_telp'] ?? null,
                'status_warga' => 'pending', // Set default to pending for approval
            ]);

            DB::commit();

            Log::info('Warga registration successful', [
                'user_id' => $user->id,
                'warga_id' => $warga->id,
                'nik' => $warga->nik,
                'nama_lengkap' => $warga->nama_lengkap,
                'no_kk' => $warga->no_kk,
                'kk_exists' => $kartuKeluarga ? true : false,
            ]);

            // If KK exists in database, registration is complete
            if ($kartuKeluarga) {
                return redirect()->route('warga.waiting')
                    ->with('success', 'Registrasi berhasil! Data Anda telah dikirim untuk verifikasi admin. Silakan tunggu proses verifikasi untuk dapat mengakses sistem perumahan.');
            }

            // If KK number was provided but not found in database, redirect to KK creation with the number
            if ($shouldCreateKK) {
                return redirect()->route('kk.create')
                    ->with('info', 'Data warga berhasil disimpan untuk verifikasi. Nomor Kartu Keluarga ' . $data['no_kk'] . ' belum terdaftar di sistem. Silakan daftarkan Kartu Keluarga ini untuk melengkapi registrasi.')
                    ->with('no_kk', $data['no_kk']);
            }

            // If no KK number provided, redirect to KK creation
            return redirect()->route('kk.create')
                ->with('info', 'Data warga berhasil disimpan untuk verifikasi. Silakan daftarkan Kartu Keluarga untuk melengkapi registrasi.');
        } catch (\Exception $e) {
            DB::rollback();

            Log::error('Warga registration failed', [
                'user_id' => $user->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return redirect()->back()
                ->with('error', 'Terjadi kesalahan saat menyimpan data warga. Silakan coba lagi.')
                ->withInput();
        }
    }
}
