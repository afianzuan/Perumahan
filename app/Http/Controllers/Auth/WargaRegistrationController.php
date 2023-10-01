<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Controllers\EnumController;
use App\Models\User;
use App\Models\Warga;
use App\Models\KartuKeluarga;
use App\Enums\JenisKelamin;
use App\Enums\StatusPernikahan;
use App\Enums\Pendidikan;
use App\Enums\Agama;
use App\Enums\StatusDalamKeluarga;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class WargaRegistrationController extends Controller
{
    /**
     * Display the warga registration form.
     */
    public function create(): Response
    {
        return Inertia::render('auth/register-warga', [
            'enumOptions' => EnumController::getFormOptions(),
        ]);
    }

    /**
     * Handle an incoming warga registration request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nama_lengkap' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'no_telp' => 'required|string|max:15',
            'no_rumah' => 'required|string|max:10',
            'no_kk' => 'required|string|size:16',
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'nik' => 'required|string|size:16|unique:warga',
            'jenis_kelamin' => ['required', Rule::enum(JenisKelamin::class)],
            'tempat_lahir' => 'required|string|max:100',
            'tanggal_lahir' => 'required|date',
            'agama' => ['required', Rule::enum(Agama::class)],
            'status_pernikahan' => ['required', Rule::enum(StatusPernikahan::class)],
            'pekerjaan' => 'required|string|max:100',
            'pendidikan' => ['required', Rule::enum(Pendidikan::class)],
            'status_dalam_keluarga' => ['required', Rule::enum(StatusDalamKeluarga::class)],
        ], [
            'nama_lengkap.required' => 'Nama lengkap wajib diisi',
            'email.required' => 'Email wajib diisi',
            'email.unique' => 'Email sudah terdaftar',
            'no_telp.required' => 'Nomor telepon wajib diisi',
            'no_rumah.required' => 'Nomor rumah wajib diisi',
            'no_kk.required' => 'Nomor KK wajib diisi',
            'no_kk.size' => 'Nomor KK harus 16 digit',
            'password.required' => 'Password wajib diisi',
            'password.confirmed' => 'Konfirmasi password tidak cocok',
            'nik.required' => 'NIK wajib diisi',
            'nik.size' => 'NIK harus 16 digit',
            'nik.unique' => 'NIK sudah terdaftar',
            'jenis_kelamin.required' => 'Jenis kelamin wajib dipilih',
            'tempat_lahir.required' => 'Tempat lahir wajib diisi',
            'tanggal_lahir.required' => 'Tanggal lahir wajib diisi',
            'agama.required' => 'Agama wajib diisi',
            'status_pernikahan.required' => 'Status pernikahan wajib dipilih',
            'pekerjaan.required' => 'Pekerjaan wajib diisi',
            'pendidikan.required' => 'Pendidikan wajib diisi',
            'status_dalam_keluarga.required' => 'Status dalam keluarga wajib diisi',
        ]);

        if ($validator->fails()) {
            return back()->withErrors($validator)->withInput();
        }

        // Check if KK exists
        $kartuKeluarga = KartuKeluarga::where('no_kk', $request->no_kk)->first();
        if (!$kartuKeluarga) {
            return back()->withErrors(['no_kk' => 'Nomor KK tidak ditemukan dalam sistem'])->withInput();
        }

        try {
            // Create user account
            $user = User::create([
                'name' => $request->nama_lengkap,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'role' => 'warga',
                'is_active' => true,
            ]);

            // Create warga profile
            Warga::create([
                'nik' => $request->nik,
                'no_kk' => $request->no_kk,
                'user_id' => $user->id,
                'nama_lengkap' => $request->nama_lengkap,
                'jenis_kelamin' => $request->jenis_kelamin,
                'tempat_lahir' => $request->tempat_lahir,
                'tanggal_lahir' => $request->tanggal_lahir,
                'agama' => $request->agama,
                'status_pernikahan' => $request->status_pernikahan,
                'pekerjaan' => $request->pekerjaan,
                'pendidikan' => $request->pendidikan,
                'status_dalam_keluarga' => $request->status_dalam_keluarga,
                'status_warga' => 'active',
                'no_telp' => $request->no_telp,
                'email' => $request->email,
                'no_rumah' => $request->no_rumah,
            ]);

            return redirect()->route('login')->with('success', 'Registrasi berhasil! Silakan login.');
        } catch (\Exception $e) {
            return back()->withErrors(['error' => 'Terjadi kesalahan saat pendaftaran. Silakan coba lagi.'])->withInput();
        }
    }
}
