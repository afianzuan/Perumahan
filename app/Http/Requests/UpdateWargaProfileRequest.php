<?php

namespace App\Http\Requests;

use App\Enums\JenisKelamin;
use App\Enums\StatusPernikahan;
use App\Enums\Pendidikan;
use App\Enums\Agama;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Auth;
use Illuminate\Foundation\Http\FormRequest;

class UpdateWargaProfileRequest extends FormRequest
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
     */
    public function rules(): array
    {
        $user = Auth::user();
        $warga = $user ? $user->warga : null;

        return [
            'nama_lengkap' => 'required|string|max:255',
            'tempat_lahir' => 'required|string|max:100',
            'tanggal_lahir' => 'required|date|before:today',
            'jenis_kelamin' => ['required', Rule::enum(JenisKelamin::class)],
            'agama' => ['required', Rule::enum(Agama::class)],
            'status_pernikahan' => ['required', Rule::enum(StatusPernikahan::class)],
            'pendidikan' => ['nullable', Rule::enum(Pendidikan::class)],
            'pekerjaan' => 'nullable|string|max:100',
            'no_telp' => 'nullable|string|max:20',
            'email' => [
                'nullable',
                'email',
                'max:255',
                Rule::unique('warga', 'email')->ignore($warga->id ?? null),
            ],
            'no_kk' => [
                'nullable',
                'string',
                'size:16',
                'exists:kartu_keluarga,no_kk',
            ],
        ];
    }

    /**
     * Get custom error messages for validator errors.
     */
    public function messages(): array
    {
        return [
            'nama_lengkap.required' => 'Nama lengkap wajib diisi.',
            'nama_lengkap.max' => 'Nama lengkap maksimal 255 karakter.',
            'tempat_lahir.required' => 'Tempat lahir wajib diisi.',
            'tempat_lahir.max' => 'Tempat lahir maksimal 100 karakter.',
            'tanggal_lahir.required' => 'Tanggal lahir wajib diisi.',
            'tanggal_lahir.date' => 'Format tanggal lahir tidak valid.',
            'tanggal_lahir.before' => 'Tanggal lahir harus sebelum hari ini.',
            'jenis_kelamin.required' => 'Jenis kelamin wajib dipilih.',
            'jenis_kelamin.in' => 'Jenis kelamin yang dipilih tidak valid.',
            'agama.required' => 'Agama wajib dipilih.',
            'agama.in' => 'Agama yang dipilih tidak valid.',
            'status_pernikahan.required' => 'Status pernikahan wajib dipilih.',
            'status_pernikahan.in' => 'Status pernikahan yang dipilih tidak valid.',
            'pekerjaan.max' => 'Pekerjaan maksimal 100 karakter.',
            'pendidikan.max' => 'Pendidikan maksimal 100 karakter.',
            'no_telp.max' => 'Nomor telepon maksimal 20 karakter.',
            'email.email' => 'Format email tidak valid.',
            'email.max' => 'Email maksimal 255 karakter.',
            'email.unique' => 'Email sudah digunakan oleh warga lain.',
            'no_kk.size' => 'Nomor KK harus 16 digit.',
            'no_kk.exists' => 'Nomor KK tidak ditemukan dalam sistem.',
        ];
    }

    /**
     * Get custom attributes for validator errors.
     */
    public function attributes(): array
    {
        return [
            'nama_lengkap' => 'nama lengkap',
            'tempat_lahir' => 'tempat lahir',
            'tanggal_lahir' => 'tanggal lahir',
            'jenis_kelamin' => 'jenis kelamin',
            'agama' => 'agama',
            'status_pernikahan' => 'status pernikahan',
            'pekerjaan' => 'pekerjaan',
            'pendidikan' => 'pendidikan',
            'no_telp' => 'nomor telepon',
            'email' => 'email',
            'no_kk' => 'nomor KK',
        ];
    }
}
