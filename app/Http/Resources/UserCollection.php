<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class UserCollection extends ResourceCollection
{
    /**
     * Transform the resource collection into an array.
     *
     * @return array<int|string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'data' => $this->collection->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'phone' => $user->phone,
                    'email_verified_at' => $user->email_verified_at?->format('Y-m-d H:i:s'),
                    'role' => $user->role,
                    'role_label' => $this->getRoleLabel($user->role),
                    'is_active' => $user->is_active,
                    'status_label' => $user->is_active ? 'Aktif' : 'Tidak Aktif',
                    'last_login_at' => $user->last_login_at?->format('Y-m-d H:i:s'),
                    'created_at' => $user->created_at?->format('Y-m-d H:i:s'),
                    'created_formatted' => $user->created_at?->translatedFormat('d M Y'),
                    'updated_at' => $user->updated_at?->format('Y-m-d H:i:s'),

                    // Relationship data
                    'warga' => $user->warga ? [
                        'id' => $user->warga->id,
                        'nama_lengkap' => $user->warga->nama_lengkap,
                        'nik' => $user->warga->nik,
                        'status_warga' => $user->warga->status_warga,
                    ] : null,
                ];
            }),
        ];
    }

    /**
     * Get pagination information for the resource collection.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  array  $paginated
     * @param  array  $default
     * @return array
     */
    public function paginationInformation($request, $paginated, $default)
    {
        $default['meta'] = [
            'current_page' => $this->currentPage(),
            'from' => $this->firstItem(),
            'last_page' => $this->lastPage(),
            'path' => $this->path(),
            'per_page' => $this->perPage(),
            'to' => $this->lastItem(),
            'total' => $this->total(),
            'prev_page_url' => $this->previousPageUrl(),
            'next_page_url' => $this->nextPageUrl(),
        ];

        return $default;
    }

    /**
     * Get role label
     */
    private function getRoleLabel(string $role): string
    {
        return match ($role) {
            'admin' => 'Administrator',
            'warga' => 'Warga',
            default => 'Unknown'
        };
    }
}
