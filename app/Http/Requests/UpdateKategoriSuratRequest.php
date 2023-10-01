<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class UpdateKategoriSuratRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        // Only admin can update kategori surat
        return Auth::check() &&
            (Auth::user()->hasRole('admin'));
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        $kategoriSuratId = $this->kategori_surat?->id ?? null;

        return [
            'nama_kategori' => [
                'required',
                'string',
                'max:100',
                Rule::unique('kategori_surat', 'nama_kategori')->ignore($kategoriSuratId)
            ],
            'deskripsi' => [
                'nullable',
                'string',
                'max:500'
            ],
            'template_surat' => [
                'nullable',
                'string',
                'max:5000'
            ],
            'is_active' => [
                'nullable',
                'boolean'
            ],

            // Template fields
            'template_fields' => [
                'nullable',
                'array'
            ],
            'template_header' => [
                'nullable',
                'string',
                'max:5000'
            ],
            'template_body' => [
                'nullable',
                'string',
                'max:10000'
            ],
            'template_footer' => [
                'nullable',
                'string',
                'max:5000'
            ],
            'use_official_letterhead' => [
                'nullable',
                'boolean'
            ],
            'template_type' => [
                'nullable',
                'string',
                'in:official,custom'
            ],
            'template_variables' => [
                'nullable',
                'array'
            ],
            'paper_size' => [
                'nullable',
                'string',
                'in:A4,Letter,Legal'
            ],
            'orientation' => [
                'nullable',
                'string',
                'in:portrait,landscape'
            ]
        ];
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return [
            'nama_kategori.required' => 'Nama kategori surat harus diisi.',
            'nama_kategori.string' => 'Nama kategori surat harus berupa teks.',
            'nama_kategori.max' => 'Nama kategori surat maksimal 100 karakter.',
            'nama_kategori.unique' => 'Nama kategori surat sudah ada.',
            'deskripsi.string' => 'Deskripsi harus berupa teks.',
            'deskripsi.max' => 'Deskripsi maksimal 500 karakter.',
            'template_surat.string' => 'Template surat harus berupa teks.',
            'template_surat.max' => 'Template surat maksimal 2000 karakter.',
            'is_active.boolean' => 'Status aktif harus berupa true atau false.'
        ];
    }

    /**
     * Get custom attributes for validator errors.
     */
    public function attributes(): array
    {
        return [
            'nama_kategori' => 'nama kategori',
            'deskripsi' => 'deskripsi',
            'template_surat' => 'template surat',
            'is_active' => 'status aktif'
        ];
    }
}
