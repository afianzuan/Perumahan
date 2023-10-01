<?php

namespace App\Http\Controllers;

use App\Models\User;
use Inertia\Inertia;
use App\Models\Warga;
use App\Http\Controllers\EnumController;
use App\Enums\StatusDalamKeluarga;
use Illuminate\Http\Request;
use App\Models\KartuKeluarga;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class KartuKeluargaController extends Controller
{
    public function create()
    {
        // Get pre-filled KK number from session if available
        $user = User::find(Auth::id());
        $warga = $user->warga;
        $no_kk = $warga ? $warga->no_kk : session('no_kk', '');
        $nama_kepala_keluarga = $warga ? ($warga->status_dalam_keluarga === StatusDalamKeluarga::KEPALA_KELUARGA->value ? $warga->nama_lengkap : '') : '';
        $kepala_keluarga_nik = $warga ? ($warga->status_dalam_keluarga === StatusDalamKeluarga::KEPALA_KELUARGA->value ? $warga->nik : '') : '';

        return Inertia::render('auth/register-kk', [
            'no_kk' => $no_kk,
            'nama_kepala_keluarga' => $nama_kepala_keluarga,
            'kepala_keluarga_nik' => $kepala_keluarga_nik,
            'enumOptions' => EnumController::getFormOptions(),
        ]);
    }

    public function store(Request $request)
    {
        $user = Auth::user();
        $warga = $user->warga;

        if (!$warga) {
            return redirect()->route('register.warga')->with('error', 'Data warga belum lengkap.');
        }

        $request->validate([
            'no_kk' => 'required|string|size:16|regex:/^[0-9]{16}$/|unique:kartu_keluarga,no_kk',
            'nama_kepala_keluarga' => 'required|string|max:255',
            'kepala_keluarga_nik' => 'required|string|size:16|regex:/^[0-9]{16}$/|unique:kartu_keluarga,kepala_keluarga_nik',
            'alamat' => 'required|string|max:500',
            'rt' => 'required|string|max:3',
            'rw' => 'required|string|max:3',
            'kelurahan' => 'required|string|max:100',
            'kecamatan' => 'required|string|max:100',
            'kota' => 'required|string|max:100',
            'provinsi' => 'required|string|max:100',
            'kode_pos' => 'required|string|max:5',
        ]);

        try {
            DB::beginTransaction();

            // Update warga dengan kartu keluarga
            // If warga doesn't have KK number yet, or if it matches the created KK
            if (!$warga->no_kk || $warga->no_kk === $request->no_kk) {
                $warga->update([
                    'no_kk' => $request->no_kk,
                ]);
            }

            //jika nik kepala keluarga tidak terdaftar di warga, maka buat warga baru
            if (!Warga::where('nik', $request->kepala_keluarga_nik)->exists()) {
                //buat user baru jika belum ada
                $kepalaKeluargaUser = User::create([
                    'name' => $request->nama_kepala_keluarga,
                    'email' => $request->kepala_keluarga_nik . '@gmail.com',
                    'password' => Hash::make($request->kepala_keluarga_nik),
                ]);

                Warga::create([
                    'nik' => $request->kepala_keluarga_nik,
                    'no_kk' => $request->no_kk,
                    'nama_lengkap' => $request->nama_kepala_keluarga,
                    'user_id' => $kepalaKeluargaUser->id,
                ]);
            }

            $kartuKeluarga = KartuKeluarga::create([
                'no_kk' => $request->no_kk,
                'nama_kepala_keluarga' => $request->nama_kepala_keluarga,
                'kepala_keluarga_nik' => $request->kepala_keluarga_nik,
                'alamat' => $request->alamat,
                'rt' => $request->rt,
                'rw' => $request->rw,
                'kelurahan' => $request->kelurahan,
                'kecamatan' => $request->kecamatan,
                'kota' => $request->kota,
                'provinsi' => $request->provinsi,
                'kode_pos' => $request->kode_pos,
                'status_kk' => 'active',
            ]);

            DB::commit();

            Log::info('Kartu Keluarga registration successful', [
                'user_id' => $user->id,
                'warga_id' => $warga->id,
                'no_kk' => $kartuKeluarga->no_kk,
                'updated_warga_kk' => (!$warga->no_kk || $warga->no_kk === $request->no_kk),
            ]);

            return redirect()->route('dashboard')->with('success', 'Registrasi berhasil! Selamat datang di sistem perumahan.');
        } catch (\Exception $e) {
            DB::rollback();

            Log::error('Kartu Keluarga registration failed', [
                'user_id' => $user->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return redirect()->back()
                ->with('error', 'Terjadi kesalahan saat menyimpan data Kartu Keluarga. Silakan coba lagi.')
                ->withInput();
        }
    }
}
