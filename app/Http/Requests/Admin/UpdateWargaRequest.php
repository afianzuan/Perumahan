<?php

namespace App\Http\Requests\Admin;

use App\Enums\JenisKelamin;
use App\Enums\StatusPernikahan;
use App\Enums\Pendidikan;
use App\Enums\Agama;
use App\Enums\StatusDalamKeluarga;
use App\Enums\StatusWarga;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateWargaRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        // Get the warga ID from route parameters
        $warga = request()->route('warga');
        $wargaId = $warga ? $warga->id : null;

        return [
            'nik' => [
                'required',
                'string',
                'size:16',
                'regex:/^[0-9]{16}$/',
                Rule::unique('warga', 'nik')->ignore($wargaId)
            ],
            'nama_lengkap' => [
                'required',
                'string',
                'max:255',
                'regex:/^[a-zA-Z\s\.\']+$/'
            ],
            'jenis_kelamin' => [
                'required',
                Rule::enum(JenisKelamin::class)
            ],
            'tempat_lahir' => [
                'required',
                'string',
                'max:100'
            ],
            'tanggal_lahir' => [
                'required',
                'date',
                'before:today',
                'after:1900-01-01'
            ],
            'agama' => [
                'required',
                Rule::enum(Agama::class)
            ],
            'status_pernikahan' => [
                'required',
                Rule::enum(StatusPernikahan::class)
            ],
            'pekerjaan' => [
                'nullable',
                'string',
                'max:100'
            ],
            'pendidikan' => [
                'nullable',
                Rule::enum(Pendidikan::class)
            ],
            'status_dalam_keluarga' => [
                'required',
                Rule::enum(StatusDalamKeluarga::class),
                function ($attribute, $value, $fail) {
                    $noKk = request()->input('no_kk');
                    if ($value === 'Kepala Keluarga' && $noKk) {
                        $currentWargaId = request()->route('warga')->id ?? null;
                        $existingKepalaKeluarga = \App\Models\Warga::where('no_kk', $noKk)
                            ->where('status_dalam_keluarga', 'Kepala Keluarga')
                            ->where('status_warga', 'aktif')
                            ->when($currentWargaId, function ($query) use ($currentWargaId) {
                                $query->where('id', '!=', $currentWargaId);
                            })
                            ->exists();

                        if ($existingKepalaKeluarga) {
                            $fail('Sudah ada kepala keluarga aktif di kartu keluarga ini.');
                        }
                    }
                }
            ],
            'status_warga' => [
                'required',
                Rule::enum(StatusWarga::class)
            ],
            'no_kk' => [
                'nullable',
                'string',
                'size:16',
                'exists:kartu_keluarga,no_kk'
            ],
            'no_telp' => [
                'nullable',
                'string',
                'max:20',
                'regex:/^[\+]?[0-9\-\(\)\s]+$/'
            ],
            'email' => [
                'nullable',
                'email',
                'max:255'
            ],
            'tgl_pindah' => [
                'nullable',
                'date',
                'required_if:status_warga,pindah'
            ],
            'tgl_meninggal' => [
                'nullable',
                'date',
                'required_if:status_warga,meninggal'
            ],
        ];
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return [
            'nik.required' => 'NIK wajib diisi.',
            'nik.size' => 'NIK harus terdiri dari 16 digit.',
            'nik.regex' => 'NIK hanya boleh berisi angka.',
            'nik.unique' => 'NIK sudah terdaftar.',
            'nama_lengkap.required' => 'Nama lengkap wajib diisi.',
            'nama_lengkap.regex' => 'Nama lengkap hanya boleh berisi huruf, spasi, titik, dan tanda petik.',
            'jenis_kelamin.required' => 'Jenis kelamin wajib dipilih.',
            'tempat_lahir.required' => 'Tempat lahir wajib diisi.',
            'tanggal_lahir.required' => 'Tanggal lahir wajib diisi.',
            'tanggal_lahir.before' => 'Tanggal lahir harus sebelum hari ini.',
            'tanggal_lahir.after' => 'Tanggal lahir tidak valid.',
            'agama.required' => 'Agama wajib dipilih.',
            'status_pernikahan.required' => 'Status pernikahan wajib dipilih.',
            'status_dalam_keluarga.required' => 'Status dalam keluarga wajib dipilih.',
            'status_warga.required' => 'Status warga wajib dipilih.',
            'no_kk.exists' => 'No. KK tidak valid.',
            'no_telp.regex' => 'Format nomor telepon tidak valid.',
            'email.email' => 'Format email tidak valid.',
            'tgl_pindah.required_if' => 'Tanggal pindah wajib diisi jika status warga pindah.',
            'tgl_meninggal.required_if' => 'Tanggal meninggal wajib diisi jika status warga meninggal.',
        ];
    }
}
