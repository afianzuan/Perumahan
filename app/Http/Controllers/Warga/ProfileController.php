<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use App\Http\Controllers\EnumController;
use App\Http\Requests\UpdateWargaProfileRequest;
use App\Models\Warga;
use App\Models\KartuKeluarga;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Display warga profile
     */
    public function index(): Response
    {
        $user = Auth::user();
        $warga = $user->warga;

        if (!$warga) {
            return Inertia::render('auth/register-warga', [
                'message' => 'Silakan lengkapi data warga terlebih dahulu.',
                'enumOptions' => EnumController::getFormOptions(),
            ]);
        }

        // Get alamat from kartu keluarga if available
        $alamat = '';
        if ($warga->no_kk) {
            $kkData = KartuKeluarga::where('no_kk', $warga->no_kk)->first();
            $alamat = $kkData ? $kkData->alamat : '';
        }

        $wargaData = [
            'id' => $warga->id,
            'nama_lengkap' => $warga->nama_lengkap,
            'nik' => $warga->nik,
            'email' => $user->email,
            'no_telp' => $warga->no_telp,
            'alamat' => $alamat,
            'tempat_lahir' => $warga->tempat_lahir,
            'tanggal_lahir' => $warga->tanggal_lahir?->format('Y-m-d'),
            'jenis_kelamin' => $warga->jenis_kelamin,
            'agama' => $warga->agama,
            'pekerjaan' => $warga->pekerjaan,
            'status_pernikahan' => $warga->status_pernikahan,
            'status_kependudukan' => $warga->status_kependudukan,
            'is_verified' => $warga->is_verified,
            'created_at' => $warga->created_at->format('d/m/Y H:i'),
            'updated_at' => $warga->updated_at->format('d/m/Y H:i'),
        ];

        return Inertia::render('warga/profile/index', [
            'warga' => $wargaData,
            'user' => [
                'id' => $user->id,
                'email' => $user->email,
                'email_verified_at' => $user->email_verified_at,
            ]
        ]);
    }

    /**
     * Update warga profile
     */
    public function update(UpdateWargaProfileRequest $request)
    {
        try {
            $user = Auth::user();
            $warga = $user->warga;

            if (!$warga) {
                return redirect()->route('register.warga')
                    ->with('error', 'Silakan lengkapi data warga terlebih dahulu.');
            }

            $validatedData = $request->validated();

            // Update warga data
            $warga->update([
                'nama_lengkap' => $validatedData['nama_lengkap'],
                'no_telp' => $validatedData['no_telp'],
                'tempat_lahir' => $validatedData['tempat_lahir'],
                'tanggal_lahir' => $validatedData['tanggal_lahir'],
                'jenis_kelamin' => $validatedData['jenis_kelamin'],
                'agama' => $validatedData['agama'],
                'pekerjaan' => $validatedData['pekerjaan'],
                'status_pernikahan' => $validatedData['status_pernikahan'],
            ]);

            // Update user email if changed
            if ($user->email !== $validatedData['email']) {
                $user->update([
                    'email' => $validatedData['email'],
                    'email_verified_at' => null, // Reset verification if email changed
                ]);
            }

            Log::info("Warga profile updated for ID: {$warga->id}");

            return redirect()->route('warga.profile.index')
                ->with('success', 'Profil berhasil diperbarui.');
        } catch (\Exception $e) {
            Log::error('Error updating warga profile: ' . $e->getMessage());
            return redirect()->back()
                ->with('error', 'Terjadi kesalahan saat memperbarui profil.')
                ->withInput();
        }
    }

    /**
     * Show change password form
     */
    public function showChangePassword(): Response
    {
        $user = Auth::user();
        $warga = $user->warga;

        if (!$warga) {
            return Inertia::render('auth/register-warga', [
                'message' => 'Silakan lengkapi data warga terlebih dahulu.',
                'enumOptions' => EnumController::getFormOptions(),
            ]);
        }

        return Inertia::render('warga/profile/change-password', [
            'user' => [
                'id' => $user->id,
                'email' => $user->email,
            ]
        ]);
    }

    /**
     * Change password
     */
    public function changePassword(Request $request)
    {
        try {
            $user = Auth::user();

            $validatedData = $request->validate([
                'current_password' => 'required|string',
                'new_password' => 'required|string|min:8|confirmed',
            ], [
                'current_password.required' => 'Password saat ini harus diisi.',
                'new_password.required' => 'Password baru harus diisi.',
                'new_password.min' => 'Password baru minimal 8 karakter.',
                'new_password.confirmed' => 'Konfirmasi password tidak cocok.',
            ]);

            // Check current password
            if (!Hash::check($validatedData['current_password'], $user->password)) {
                return redirect()->back()
                    ->withErrors(['current_password' => 'Password saat ini tidak benar.'])
                    ->withInput();
            }

            // Update password
            $user->update([
                'password' => Hash::make($validatedData['new_password']),
            ]);

            Log::info("Password changed for user ID: {$user->id}");

            return redirect()->route('warga.profile.index')
                ->with('success', 'Password berhasil diubah.');
        } catch (\Illuminate\Validation\ValidationException $e) {
            return redirect()->back()
                ->withErrors($e->errors())
                ->withInput();
        } catch (\Exception $e) {
            Log::error('Error changing password: ' . $e->getMessage());
            return redirect()->back()
                ->with('error', 'Terjadi kesalahan saat mengubah password.')
                ->withInput();
        }
    }

    /**
     * Display keluarga data
     */
    public function keluarga(): Response
    {
        try {
            $user = Auth::user();
            $warga = $user->warga;

            if (!$warga) {
                return Inertia::render('auth/register-warga', [
                    'message' => 'Silakan lengkapi data warga terlebih dahulu.',
                    'enumOptions' => EnumController::getFormOptions(),
                ]);
            }

            // Get kartu keluarga data
            $kartuKeluarga = KartuKeluarga::with(['warga:id,nama_lengkap,nik,tempat_lahir,tanggal_lahir,jenis_kelamin,agama,pekerjaan,status_pernikahan'])
                ->where('kepala_keluarga_id', $warga->id)
                ->orWhereHas('warga', function ($q) use ($warga) {
                    $q->where('id', $warga->id);
                })
                ->first();

            $keluargaData = null;
            if ($kartuKeluarga) {
                $keluargaData = [
                    'id' => $kartuKeluarga->id,
                    'no_kk' => $kartuKeluarga->no_kk,
                    'alamat' => $kartuKeluarga->alamat,
                    'rt' => $kartuKeluarga->rt,
                    'rw' => $kartuKeluarga->rw,
                    'kode_pos' => $kartuKeluarga->kode_pos,
                    'kelurahan' => $kartuKeluarga->kelurahan,
                    'kecamatan' => $kartuKeluarga->kecamatan,
                    'kota' => $kartuKeluarga->kota,
                    'provinsi' => $kartuKeluarga->provinsi,
                    'kepala_keluarga_id' => $kartuKeluarga->kepala_keluarga_id,
                    'anggota_keluarga' => $kartuKeluarga->warga->map(function ($anggota) use ($warga, $kartuKeluarga) {
                        return [
                            'id' => $anggota->id,
                            'nama_lengkap' => $anggota->nama_lengkap,
                            'nik' => $anggota->nik,
                            'tempat_lahir' => $anggota->tempat_lahir,
                            'tanggal_lahir' => $anggota->tanggal_lahir?->format('d/m/Y'),
                            'jenis_kelamin' => $anggota->jenis_kelamin,
                            'agama' => $anggota->agama,
                            'pekerjaan' => $anggota->pekerjaan,
                            'status_pernikahan' => $anggota->status_pernikahan,
                            'is_current_user' => $anggota->id === $warga->id,
                            'is_kepala_keluarga' => $anggota->id === $kartuKeluarga->kepala_keluarga_id,
                        ];
                    }),
                    'created_at' => $kartuKeluarga->created_at->format('d/m/Y H:i'),
                ];
            }

            return Inertia::render('warga/profile/keluarga', [
                'keluarga' => $keluargaData,
                'warga' => [
                    'id' => $warga->id,
                    'nama_lengkap' => $warga->nama_lengkap,
                    'nik' => $warga->nik,
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('Error in warga keluarga: ' . $e->getMessage());
            return Inertia::render('warga/profile/keluarga', [
                'error' => 'Terjadi kesalahan saat memuat data keluarga.'
            ]);
        }
    }

    /**
     * Get profile options for forms
     */
    public function getProfileOptions(): array
    {
        return [
            'jenis_kelamin' => [
                ['value' => 'L', 'label' => 'Laki-laki'],
                ['value' => 'P', 'label' => 'Perempuan'],
            ],
            'agama' => [
                ['value' => 'Islam', 'label' => 'Islam'],
                ['value' => 'Kristen', 'label' => 'Kristen'],
                ['value' => 'Katolik', 'label' => 'Katolik'],
                ['value' => 'Hindu', 'label' => 'Hindu'],
                ['value' => 'Buddha', 'label' => 'Buddha'],
                ['value' => 'Konghucu', 'label' => 'Konghucu'],
            ],
            'status_pernikahan' => [
                ['value' => 'Belum Menikah', 'label' => 'Belum Menikah'],
                ['value' => 'Menikah', 'label' => 'Menikah'],
                ['value' => 'Cerai Hidup', 'label' => 'Cerai Hidup'],
                ['value' => 'Cerai Mati', 'label' => 'Cerai Mati'],
            ],
        ];
    }
}
