<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\JenisIuran;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class JenisIuranController extends Controller
{
    public function index(Request $request): Response
    {
        $query = JenisIuran::query()
            ->when($request->search, function ($query, $search) {
                $query->where('nama_iuran', 'like', "%{$search}%")
                    ->orWhere('deskripsi', 'like', "%{$search}%");
            })
            ->when($request->status, function ($query, $status) {
                $query->where('is_active', $status === 'active');
            })
            ->when($request->periode, function ($query, $periode) {
                $query->where('periode', $periode);
            });

        $jenisIuran = $query
            ->orderBy($request->sort_by ?? 'created_at', $request->sort_order ?? 'desc')
            ->paginate(10)
            ->withQueryString();

        $stats = [
            'total' => JenisIuran::count(),
            'active' => JenisIuran::where('is_active', true)->count(),
            'inactive' => JenisIuran::where('is_active', false)->count(),
        ];

        $filters = [
            'search' => $request->search,
            'status' => $request->status,
            'periode' => $request->periode,
        ];

        return Inertia::render('admin/jenis-iuran/index', [
            'jenisIuran' => $jenisIuran,
            'stats' => $stats,
            'filters' => $filters,
            'sortBy' => $request->sort_by ?? 'created_at',
            'sortOrder' => $request->sort_order ?? 'desc',
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/jenis-iuran/create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama_iuran' => 'required|string|max:100|unique:jenis_iuran,nama_iuran',
            'deskripsi' => 'nullable|string',
            'nominal_per_kk' => 'required|numeric|min:0',
            'periode' => 'required|in:bulanan,tahunan,sekali',
            'is_active' => 'boolean',
        ]);

        JenisIuran::create($validated);

        return redirect()
            ->route('admin.jenis-iuran.index')
            ->with('success', 'Jenis iuran berhasil ditambahkan.');
    }

    public function show(JenisIuran $jenisIuran): Response
    {
        return Inertia::render('admin/jenis-iuran/show', [
            'jenisIuran' => $jenisIuran,
        ]);
    }

    public function edit(JenisIuran $jenisIuran): Response
    {
        return Inertia::render('admin/jenis-iuran/edit', [
            'jenisIuran' => $jenisIuran,
        ]);
    }

    public function update(Request $request, JenisIuran $jenisIuran)
    {
        $validated = $request->validate([
            'nama_iuran' => 'required|string|max:100|unique:jenis_iuran,nama_iuran,' . $jenisIuran->id,
            'deskripsi' => 'nullable|string',
            'nominal_per_kk' => 'required|numeric|min:0',
            'periode' => 'required|in:bulanan,tahunan,sekali',
            'is_active' => 'boolean',
        ]);

        $jenisIuran->update($validated);

        return redirect()
            ->route('admin.jenis-iuran.index')
            ->with('success', 'Jenis iuran berhasil diperbarui.');
    }

    public function destroy(JenisIuran $jenisIuran)
    {
        // Check if there are related pembayaran records
        if ($jenisIuran->pembayaranIuran()->exists()) {
            return redirect()
                ->back()
                ->with('error', 'Tidak dapat menghapus jenis iuran yang sudah memiliki data pembayaran.');
        }

        $jenisIuran->delete();

        return redirect()
            ->route('admin.jenis-iuran.index')
            ->with('success', 'Jenis iuran berhasil dihapus.');
    }
}
