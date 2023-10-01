<?php

namespace App\Http\Requests;

use App\Enums\JenisKelamin;
use App\Enums\StatusPernikahan;
use App\Enums\Pendidikan;
use App\Enums\Agama;
use App\Enums\StatusDalamKeluarga;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use App\Models\Warga;
use App\Models\KartuKeluarga;

class RegisterWargaRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return Auth::check();
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'nik' => 'required|string|size:16|unique:warga,nik',
            'nama_lengkap' => 'required|string|max:255',
            'tempat_lahir' => 'required|string|max:255',
            'tanggal_lahir' => 'required|date',
            'jenis_kelamin' => ['required', Rule::enum(JenisKelamin::class)],
            'agama' => ['required', Rule::enum(Agama::class)],
            'pendidikan' => ['nullable', Rule::enum(Pendidikan::class)],
            'pekerjaan' => 'nullable|string|max:100',
            'status_pernikahan' => ['required', Rule::enum(StatusPernikahan::class)],
            'status_dalam_keluarga' => ['required', Rule::enum(StatusDalamKeluarga::class)],
            'no_kk' => 'nullable|string|size:16|regex:/^[0-9]{16}$/',
            'no_telp' => 'nullable|string|max:20',
        ];
    }

    /**
     * Get the error messages for the defined validation rules.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'nik.required' => 'NIK wajib diisi.',
            'nik.size' => 'NIK harus 16 digit.',
            'nik.unique' => 'NIK sudah terdaftar.',
            'nama_lengkap.required' => 'Nama lengkap wajib diisi.',
            'nama_lengkap.max' => 'Nama lengkap maksimal 255 karakter.',
            'tempat_lahir.required' => 'Tempat lahir wajib diisi.',
            'tempat_lahir.max' => 'Tempat lahir maksimal 255 karakter.',
            'tanggal_lahir.required' => 'Tanggal lahir wajib diisi.',
            'tanggal_lahir.date' => 'Tanggal lahir harus berupa tanggal yang valid.',
            'jenis_kelamin.required' => 'Jenis kelamin wajib dipilih.',
            'jenis_kelamin.in' => 'Jenis kelamin harus L atau P.',
            'agama.required' => 'Agama wajib dipilih.',
            'agama.in' => 'Agama harus salah satu dari: Islam, Kristen, Katolik, Hindu, Buddha, Khonghucu.',
            'pendidikan.max' => 'Pendidikan maksimal 100 karakter.',
            'pekerjaan.max' => 'Pekerjaan maksimal 100 karakter.',
            'status_pernikahan.required' => 'Status pernikahan wajib dipilih.',
            'status_pernikahan.in' => 'Status pernikahan harus salah satu dari: Belum Menikah, Menikah, Cerai Hidup, Cerai Mati.',
            'status_dalam_keluarga.required' => 'Status dalam keluarga wajib dipilih.',
            'status_dalam_keluarga.in' => 'Status dalam keluarga tidak valid.',
            'no_kk.size' => 'Nomor KK harus 16 digit.',
            'no_kk.regex' => 'Nomor KK hanya boleh berisi angka.',
            'no_telp.max' => 'Nomor telepon maksimal 20 karakter.',
        ];
    }

    /**
     * Configure the validator instance.
     *
     * @param  \Illuminate\Validation\Validator  $validator
     * @return void
     */
    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            try {
                $noKk = request('no_kk');
                $statusDalamKeluarga = request('status_dalam_keluarga');

                \Illuminate\Support\Facades\Log::info('RegisterWargaRequest validation', [
                    'no_kk' => $noKk,
                    'status_dalam_keluarga' => $statusDalamKeluarga
                ]);

                // Validasi kepala keluarga jika KK sudah ada dan aktif
                if ($noKk && $statusDalamKeluarga === 'Kepala Keluarga') {
                    $existingKK = KartuKeluarga::where('no_kk', $noKk)
                        ->where('status_kk', 'aktif')
                        ->first();

                    if ($existingKK) {
                        $existingKepalaKeluarga = $existingKK->kepalaKeluarga()->first();

                        if ($existingKepalaKeluarga) {
                            $validator->errors()->add('status_dalam_keluarga', 'Kepala keluarga untuk KK ini sudah ada.');
                        }
                    }
                }

                // Validasi jika status dalam keluarga adalah Kepala Keluarga, maka no_kk wajib diisi
                if ($statusDalamKeluarga === 'Kepala Keluarga' && empty($noKk)) {
                    $validator->errors()->add('no_kk', 'Nomor KK wajib diisi untuk Kepala Keluarga.');
                }
            } catch (\Exception $e) {
                \Illuminate\Support\Facades\Log::error('Error in RegisterWargaRequest validation', [
                    'error' => $e->getMessage(),
                    'trace' => $e->getTraceAsString()
                ]);
                // Don't add validation error here as it might cause issues
            }
        });
    }
}
