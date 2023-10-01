<?php

namespace App\Http\Requests;

use App\Enums\StatusRumah;
use App\Enums\StatusKK;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Auth;

class UpdateKartuKeluargaRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return Auth::user()->role === 'admin';
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $kartuKeluarga = request()->route('kartuKeluarga') ?? request()->route('kartu_keluarga');
        $kartuKeluargaId = $kartuKeluarga ? $kartuKeluarga->id : null;

        return [
            'no_kk' => [
                'required',
                'string',
                'size:16',
                'regex:/^[0-9]{16}$/',
                Rule::unique('kartu_keluarga', 'no_kk')->ignore($kartuKeluargaId)
            ],
            'nama_kepala_keluarga' => [
                'required',
                'string',
                'max:255'
            ],
            'nama_istri' => [
                'nullable',
                'string',
                'max:255'
            ],
            'nama_anak' => [
                'nullable',
                'string',
                'max:1000'
            ],
            'blok_rumah' => [
                'nullable',
                'string',
                'max:10'
            ],
            'status_rumah' => [
                'nullable',
                Rule::enum(StatusRumah::class)
            ],
            'plat_kendaraan' => [
                'nullable',
                'array'
            ],
            'plat_kendaraan.*' => [
                'nullable',
                'string',
                'max:15'
            ],
            'kepala_keluarga_nik' => [
                'nullable',
                'string',
                'size:16',
                'regex:/^[0-9]{16}$/',
                Rule::exists('warga', 'nik')
            ],
            'alamat' => [
                'required',
                'string',
                'max:500'
            ],
            'rt' => [
                'required',
                'string',
                'max:3',
                'regex:/^[0-9]{1,3}$/'
            ],
            'rw' => [
                'required',
                'string',
                'max:3',
                'regex:/^[0-9]{1,3}$/'
            ],
            'kelurahan' => [
                'required',
                'string',
                'max:100'
            ],
            'kecamatan' => [
                'required',
                'string',
                'max:100'
            ],
            'kota' => [
                'required',
                'string',
                'max:100'
            ],
            'provinsi' => [
                'required',
                'string',
                'max:100'
            ],
            'kode_pos' => [
                'nullable',
                'string',
                'max:10',
                'regex:/^[0-9]{5}$/'
            ],
            'no_rumah' => [
                'nullable',
                'string',
                'max:10'
            ],
            'status_kk' => [
                'required',
                Rule::enum(StatusKK::class)
            ],
            'tgl_pindah' => [
                'nullable',
                'date',
                'required_if:status_kk,pindah'
            ],
            'keterangan' => [
                'nullable',
                'string',
                'max:1000'
            ]
        ];
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return [
            'no_kk.required' => 'Nomor KK harus diisi.',
            'no_kk.size' => 'Nomor KK harus 16 digit.',
            'no_kk.regex' => 'Nomor KK hanya boleh berisi angka.',
            'no_kk.unique' => 'Nomor KK sudah terdaftar.',

            'nama_kepala_keluarga.required' => 'Nama kepala keluarga harus diisi.',
            'nama_kepala_keluarga.max' => 'Nama kepala keluarga maksimal 255 karakter.',

            'nama_istri.max' => 'Nama istri maksimal 255 karakter.',

            'nama_anak.max' => 'Nama anak maksimal 1000 karakter.',

            'blok_rumah.max' => 'Blok rumah maksimal 10 karakter.',

            'status_rumah.in' => 'Status rumah tidak valid.',

            'plat_kendaraan.array' => 'Plat kendaraan harus berupa array.',
            'plat_kendaraan.*.max' => 'Plat kendaraan maksimal 15 karakter.',

            'kepala_keluarga_nik.size' => 'NIK kepala keluarga harus 16 digit.',
            'kepala_keluarga_nik.regex' => 'NIK kepala keluarga hanya boleh berisi angka.',
            'kepala_keluarga_nik.exists' => 'NIK kepala keluarga tidak ditemukan.',

            'alamat.required' => 'Alamat harus diisi.',
            'alamat.max' => 'Alamat maksimal 500 karakter.',

            'rt.required' => 'RT harus diisi.',
            'rt.max' => 'RT maksimal 3 digit.',
            'rt.regex' => 'RT hanya boleh berisi angka.',

            'rw.required' => 'RW harus diisi.',
            'rw.max' => 'RW maksimal 3 digit.',
            'rw.regex' => 'RW hanya boleh berisi angka.',

            'kelurahan.required' => 'Kelurahan harus diisi.',
            'kelurahan.max' => 'Kelurahan maksimal 100 karakter.',

            'kecamatan.required' => 'Kecamatan harus diisi.',
            'kecamatan.max' => 'Kecamatan maksimal 100 karakter.',

            'kota.required' => 'Kota harus diisi.',
            'kota.max' => 'Kota maksimal 100 karakter.',

            'provinsi.required' => 'Provinsi harus diisi.',
            'provinsi.max' => 'Provinsi maksimal 100 karakter.',

            'kode_pos.regex' => 'Kode pos harus 5 digit angka.',
            'kode_pos.max' => 'Kode pos maksimal 10 karakter.',

            'no_rumah.max' => 'Nomor rumah maksimal 10 karakter.',

            'status_kk.required' => 'Status KK harus dipilih.',
            'status_kk.in' => 'Status KK tidak valid.',

            'tgl_pindah.date' => 'Format tanggal pindah tidak valid.',
            'tgl_pindah.required_if' => 'Tanggal pindah harus diisi jika status pindah.',

            'keterangan.max' => 'Keterangan maksimal 1000 karakter.'
        ];
    }

    /**
     * Handle a failed validation attempt.
     */
    protected function failedValidation(\Illuminate\Contracts\Validation\Validator $validator)
    {
        if (request()->expectsJson()) {
            throw new \Illuminate\Http\Exceptions\HttpResponseException(
                response()->json([
                    'success' => false,
                    'message' => 'Validasi gagal.',
                    'errors' => $validator->errors()
                ], 422)
            );
        }

        parent::failedValidation($validator);
    }
}
