<?php

namespace App\Http\Controllers\Admin;

use Inertia\Inertia;
use App\Models\User;
use App\Models\Warga;
use App\Enums\StatusWarga;
use App\Exports\WargaExport;
use App\Http\Controllers\EnumController;
use App\Notifications\WargaVerificationNotification;
use Illuminate\Http\Request;
use App\Services\WargaService;
use App\Exceptions\WargaException;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use App\Http\Controllers\Controller;
use App\Imports\WargaImport;
use Maatwebsite\Excel\Facades\Excel;

use App\Http\Resources\WargaResource;
use App\Http\Resources\WargaCollection;
use App\Http\Requests\Admin\StoreWargaRequest;
use App\Http\Requests\Admin\UpdateWargaRequest;
use App\Utils\WargaImportMapping;

class WargaController extends Controller
{
    /**
     * Warga service instance
     */
    protected WargaService $wargaService;

    /**
     * Constructor with dependency injection
     */
    public function __construct(WargaService $wargaService)
    {
        $this->wargaService = $wargaService;
    }

    /**
     * Display a listing of warga with filters and search
     */
    public function index(Request $request)
    {
        // try {
        // Get paginated warga data
        $warga = $this->wargaService->getPaginatedWarga($request);

        // Transform data using Resource Collection
        $wargaCollection = new WargaCollection($warga);

        // Get statistics and filter options
        $stats = $this->wargaService->getWargaStatistics();
        $rtRwOptions = $this->wargaService->getRtRwOptions();

        return Inertia::render('admin/warga/index', [
            'warga' => $wargaCollection,
            'stats' => $stats,
            'filters' => $request->only(['search', 'status', 'jenis_kelamin', 'rt', 'rw']),
            'rtRwOptions' => $rtRwOptions,
            'enumOptions' => EnumController::getFormOptions(),
            'sortBy' => $request->get('sort_by', 'nama_lengkap'),
            'sortOrder' => $request->get('sort_order', 'asc'),
        ]);
        // } catch (\Exception $e) {
        //     Log::error('Error in WargaController@index: ' . $e->getMessage(), [
        //         'request' => $request->all(),
        //         'trace' => $e->getTraceAsString()
        //     ]);

        //     return redirect()->back()
        //         ->with('error', 'Terjadi kesalahan saat memuat data warga.');
        // }
    }

    /**
     * Show the import page
     */
    public function importPage()
    {
        try {
            return Inertia::render('admin/warga/import');
        } catch (\Exception $e) {
            Log::error('Error in WargaController@importPage: ' . $e->getMessage());

            return redirect()->route('admin.warga.index')
                ->with('error', 'Terjadi kesalahan saat memuat halaman import.');
        }
    }

    /**
     * Show the form for creating a new warga
     */
    public function create()
    {
        try {
            $kartuKeluarga = $this->wargaService->getKartuKeluargaOptions();
            $users = $this->wargaService->getAvailableUsers();

            return Inertia::render('admin/warga/create', [
                'kartuKeluarga' => $kartuKeluarga,
                'users' => $users,
                'enumOptions' => EnumController::getFormOptions(),
            ]);
        } catch (\Exception $e) {
            Log::error('Error in WargaController@create: ' . $e->getMessage());

            return redirect()->route('admin.warga.index')
                ->with('error', 'Terjadi kesalahan saat memuat halaman tambah warga.');
        }
    }

    /**
     * Store a newly created warga
     */
    public function store(StoreWargaRequest $request)
    {
        try {
            $warga = $this->wargaService->createWarga($request->validated());

            return redirect()->route('admin.warga.index')
                ->with('success', 'Data warga berhasil ditambahkan.');
        } catch (\Exception $e) {
            Log::error('Error in WargaController@store: ' . $e->getMessage(), [
                'request_data' => $request->validated()
            ]);

            return redirect()->back()
                ->withInput()
                ->with('error', 'Gagal menambahkan data warga. Silakan coba lagi.');
        }
    }

    /**
     * Display the specified warga
     */
    public function show(Warga $warga)
    {
        try {
            $wargaWithRelations = $this->wargaService->getWargaWithRelations($warga);
            $wargaResource = new WargaResource($wargaWithRelations);

            return Inertia::render('admin/warga/show', [
                'warga' => $wargaResource,
            ]);
        } catch (\Exception $e) {
            Log::error('Error in WargaController@show: ' . $e->getMessage(), [
                'warga_id' => $warga->id
            ]);

            return redirect()->route('admin.warga.index')
                ->with('error', 'Terjadi kesalahan saat memuat detail warga.');
        }
    }

    /**
     * Show the form for editing the specified warga
     */
    public function edit(Warga $warga)
    {
        try {
            $kartuKeluarga = $this->wargaService->getKartuKeluargaOptions();
            $users = $this->wargaService->getAvailableUsers($warga->id);

            // Transform warga data for editing
            $wargaData = [
                'id' => $warga->id,
                'nik' => $warga->nik,
                'nama_lengkap' => $warga->nama_lengkap,
                'jenis_kelamin' => $warga->jenis_kelamin,
                'tempat_lahir' => $warga->tempat_lahir,
                'tanggal_lahir' => $warga->tanggal_lahir?->format('Y-m-d'),
                'agama' => $warga->agama,
                'status_pernikahan' => $warga->status_pernikahan,
                'pekerjaan' => $warga->pekerjaan,
                'pendidikan' => $warga->pendidikan,
                'status_dalam_keluarga' => $warga->status_dalam_keluarga,
                'status_warga' => $warga->status_warga,
                'no_kk' => $warga->no_kk,
                'no_telp' => $warga->no_telp,
                'email' => $warga->email,
                'user_id' => $warga->user_id,
                'tgl_pindah' => $warga->tgl_pindah?->format('Y-m-d'),
                'tgl_meninggal' => $warga->tgl_meninggal?->format('Y-m-d'),
            ];

            return Inertia::render('admin/warga/edit', [
                'warga' => $wargaData,
                'kartuKeluarga' => $kartuKeluarga,
                'users' => $users,
                'enumOptions' => EnumController::getFormOptions(),
            ]);
        } catch (\Exception $e) {
            Log::error('Error in WargaController@edit: ' . $e->getMessage(), [
                'warga_id' => $warga->id
            ]);

            return redirect()->route('admin.warga.index')
                ->with('error', 'Terjadi kesalahan saat memuat halaman edit warga.');
        }
    }

    /**
     * Update the specified warga
     */
    public function update(UpdateWargaRequest $request, Warga $warga)
    {
        try {
            $this->wargaService->updateWarga($warga, $request->validated());

            return redirect()->route('admin.warga.index')
                ->with('success', 'Data warga berhasil diperbarui.');
        } catch (\Exception $e) {
            Log::error('Error in WargaController@update: ' . $e->getMessage(), [
                'warga_id' => $warga->id,
                'request_data' => $request->validated()
            ]);

            return redirect()->back()
                ->withInput()
                ->with('error', 'Gagal memperbarui data warga. Silakan coba lagi.');
        }
    }

    /**
     * Remove the specified warga
     */
    public function destroy(Warga $warga)
    {
        try {
            $this->wargaService->deleteWarga($warga);

            return redirect()->route('admin.warga.index')
                ->with('success', 'Data warga berhasil dihapus.');
        } catch (WargaException $e) {
            return redirect()->back()
                ->with('error', $e->getMessage());
        } catch (\Exception $e) {
            Log::error('Error in WargaController@destroy: ' . $e->getMessage(), [
                'warga_id' => $warga->id
            ]);

            return redirect()->back()
                ->with('error', 'Gagal menghapus data warga. Silakan coba lagi.');
        }
    }
    /**
     * Export warga data
     */
    public function export(Request $request)
    {
        try {
            $format = $request->get('format', 'xlsx');
            $filters = $request->only(['search', 'status', 'jenis_kelamin', 'rt', 'rw']);

            // Validate format
            if (!in_array($format, ['xlsx', 'xls', 'csv'])) {
                $format = 'xlsx';
            }

            $result = $this->wargaService->exportWargaDataComprehensive($filters, $format);

            Log::info('Exporting warga data', [
                'format' => $format,
                'filters' => $filters,
                'filename' => $result['filename'],
                'count' => $result['count']
            ]);

            return Excel::download($result['export'], $result['filename']);
        } catch (\Exception $e) {
            Log::error('Error in WargaController@export: ' . $e->getMessage(), [
                'request' => $request->all()
            ]);

            if ($request->expectsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Gagal mengekspor data warga: ' . $e->getMessage()
                ], 422);
            }

            return redirect()->route('admin.warga.index')
                ->with('error', 'Gagal mengekspor data warga. Silakan coba lagi.');
        }
    }
    /**
     * Preview import data before actual import
     */
    public function previewImport(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:xlsx,xls,csv|max:2048',
        ], [
            'file.required' => 'File harus dipilih.',
            'file.mimes' => 'File harus berformat Excel atau CSV.',
            'file.max' => 'Ukuran file maksimal 2MB.',
        ]);

        try {
            $file = $request->file('file');
            $preview = $this->wargaService->previewImportData($file);

            return response()->json([
                'success' => true,
                'preview' => $preview['data'],
                'summary' => $preview['summary'],
                'errors' => $preview['errors'] ?? [],
            ]);
        } catch (\Exception $e) {
            Log::error('Error in WargaController@previewImport: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Gagal memproses file: ' . $e->getMessage(),
                'errors' => [$e->getMessage()]
            ], 422);
        }
    }

    /**
     * Download import template
     */
    public function downloadTemplate()
    {
        try {
            Log::info('Template download requested by user: ' . (Auth::user() ? Auth::user()->id : 'guest'));

            $filename = 'template_import_warga_' . date('Y-m-d_H-i-s') . '.xlsx';

            Log::info('Attempting to download template with filename: ' . $filename);

            return Excel::download(new \App\Exports\WargaImportTemplateExport(), $filename);
        } catch (\Exception $e) {
            Log::error('Error in WargaController@downloadTemplate: ' . $e->getMessage());
            Log::error('Stack trace: ' . $e->getTraceAsString());

            return redirect()->route('admin.warga.index')
                ->with('error', 'Gagal mengunduh template. Silakan coba lagi.');
        }
    }

    /**
     * Process import with selected rows only
     */
    public function processImportWithSelection(Request $request)
    {
        try {
            $validator = \Illuminate\Support\Facades\Validator::make($request->all(), [
                'file' => 'required|file|mimes:xlsx,xls,csv,txt',
                'config' => 'required|string',
                'selected_rows' => 'required|string',
            ]);

            if ($validator->fails()) {
                Log::error('Validation failed for processImportWithSelection', [
                    'errors' => $validator->errors()->toArray(),
                    'request_data' => [
                        'has_file' => $request->hasFile('file'),
                        'file_original_name' => $request->hasFile('file') ? $request->file('file')->getClientOriginalName() : 'No file',
                        'config_present' => $request->has('config'),
                        'selected_rows_present' => $request->has('selected_rows'),
                    ]
                ]);

                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed: ' . $validator->errors()->first(),
                    'errors' => $validator->errors()->toArray(),
                ], 422);
            }

            $config = json_decode($request->get('config'), true);
            $selectedRows = json_decode($request->get('selected_rows'), true);

            if (!is_array($selectedRows)) {
                throw new \Exception('Format selected rows tidak valid');
            }

            // Get all data rows first to determine which to exclude
            // Use a compatible method to read the file and count rows
            $file = $request->file('file');
            $extension = strtolower($file->getClientOriginalExtension());
            $rowCount = 0;

            if (in_array($extension, ['xlsx', 'xls'])) {
                // For Excel files, use collection approach
                try {
                    $collection = Excel::toCollection(new class implements \Maatwebsite\Excel\Concerns\ToCollection {
                        public function collection(\Illuminate\Support\Collection $collection)
                        {
                            return $collection;
                        }
                    }, $file)->first();
                    if ($collection) {
                        $rowCount = $collection->count() - 1; // Subtract header row
                    }
                } catch (\Exception $e) {
                    throw new \Exception('Gagal membaca file Excel: ' . $e->getMessage());
                }
            } else {
                // For CSV files, count rows directly
                $handle = fopen($file->getRealPath(), 'r');
                if ($handle === false) {
                    throw new \Exception('Gagal membuka file CSV');
                }

                $lineCount = 0;
                while (($row = fgetcsv($handle)) !== false) {
                    $lineCount++;
                }
                fclose($handle);

                $rowCount = max(0, $lineCount - 1); // Subtract header row
            }

            if ($rowCount === 0) {
                throw new \Exception('File tidak mengandung data');
            }
            // Determine excluded rows (rows not in selected list)
            $excludedRows = [];
            for ($i = 0; $i <= $rowCount; $i++) {
                if (!in_array($i, $selectedRows)) {
                    $excludedRows[] = $i;
                }
            }

            // Create new import instance with excluded rows
            $config['excluded_rows'] = $excludedRows;
            $importWithExclusions = new WargaImport($config);

            // Set longer execution time for large imports
            set_time_limit(600); // 10 minutes
            ini_set('memory_limit', '1024M'); // 1GB

            // Log import start
            Log::info('Starting import with selection', [
                'selected_rows' => count($selectedRows),
                'excluded_rows' => count($excludedRows),
                'total_rows' => $rowCount,
                'file_size' => $request->file('file')->getSize()
            ]);

            // Process import with error handling
            try {
                // Pass UploadedFile instance directly so Excel can detect file type
                Excel::import($importWithExclusions, $request->file('file'));

                Log::info('Import completed successfully', [
                    'imported_rows' => count($selectedRows),
                    'excluded_rows' => count($excludedRows)
                ]);
            } catch (\Exception $importException) {
                Log::error('Import processing failed', [
                    'error' => $importException->getMessage(),
                    'trace' => $importException->getTraceAsString()
                ]);
                throw $importException;
            }

            return response()->json([
                'success' => true,
                'message' => 'Import berhasil dilakukan',
                'imported_rows' => count($selectedRows),
                'excluded_rows' => count($excludedRows),
            ]);
        } catch (\Exception $e) {
            Log::error('Import dengan seleksi gagal: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Import gagal: ' . $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Verify warga - Approve pending warga
     */
    public function verify(Request $request, Warga $warga)
    {
        $request->validate([
            'notes' => 'nullable|string|max:500'
        ]);

        try {
            $warga->update([
                'status_warga' => 'active',
                'verified_at' => now(),
                'verified_by' => Auth::id(),
                'verification_notes' => $request->notes ?? 'Diverifikasi oleh admin'
            ]);

            // Send notification to warga
            if ($warga->user) {
                $adminName = Auth::user()->name ?? 'Admin';
                $warga->user->notify(new WargaVerificationNotification('verified', $request->notes ?? '', $adminName));

                Log::info('Warga verified', [
                    'warga_id' => $warga->id,
                    'verified_by' => Auth::id(),
                    'notes' => $request->notes
                ]);
            }

            return redirect()->back()
                ->with('success', 'Warga berhasil diverifikasi dan diaktifkan.');
        } catch (\Exception $e) {
            Log::error('Error in WargaController@verify: ' . $e->getMessage(), [
                'warga_id' => $warga->id
            ]);

            return redirect()->back()
                ->with('error', 'Gagal memverifikasi warga.');
        }
    }

    /**
     * Reject warga verification
     */
    public function reject(Request $request, Warga $warga)
    {
        $request->validate([
            'notes' => 'nullable|string|max:500'
        ]);

        try {
            $warga->update([
                'status_warga' => StatusWarga::REJECTED->value,
                'verified_at' => null,
                'verified_by' => null,
                'rejection_reason' => $request->notes,
                'rejected_at' => now(),
                'rejected_by' => Auth::id()
            ]);

            // Send notification to warga
            if ($warga->user) {
                $adminName = Auth::user()->name ?? 'Admin';
                $warga->user->notify(new WargaVerificationNotification('rejected', $request->notes ?? '', $adminName));

                Log::info('Warga rejected', [
                    'warga_id' => $warga->id,
                    'rejected_by' => Auth::id(),
                    'notes' => $request->notes
                ]);
            }

            return redirect()->back()
                ->with('success', 'Warga berhasil ditolak.');
        } catch (\Exception $e) {
            Log::error('Error in WargaController@reject: ' . $e->getMessage(), [
                'warga_id' => $warga->id
            ]);

            return redirect()->back()
                ->with('error', 'Gagal menolak warga.');
        }
    }

    /**
     * Unverify warga
     */
    public function unverify(Warga $warga)
    {
        try {
            $warga->update([
                'status_warga' => 'pending',
                'verified_at' => null,
                'verified_by' => null,
                'verification_notes' => null
            ]);

            // Send notification to warga
            if ($warga->user) {
                $adminName = Auth::user()->name ?? 'Admin';
                $warga->user->notify(new WargaVerificationNotification('unverified', '', $adminName));
            }

            return redirect()->back()
                ->with('success', 'Verifikasi warga berhasil dibatalkan.');
        } catch (\Exception $e) {
            Log::error('Error in WargaController@unverify: ' . $e->getMessage(), [
                'warga_id' => $warga->id
            ]);

            return redirect()->back()
                ->with('error', 'Gagal membatalkan verifikasi warga.');
        }
    }

    /**
     * Update warga status
     */
    public function updateStatus(Request $request, Warga $warga)
    {
        $request->validate([
            'status' => ['required', 'in:active,inactive,moved,deceased,rejected,pending'],
            'tgl_pindah' => ['nullable', 'date', 'required_if:status,moved'],
            'tgl_meninggal' => ['nullable', 'date', 'required_if:status,deceased']
        ]);

        $updateData = [
            'status_warga' => $request->status,
        ];

        if ($request->status === 'moved') {
            $updateData['tgl_pindah'] = $request->tgl_pindah;
            $updateData['keterangan_pindah'] = 'Dipindahkan oleh admin';
        } elseif ($request->status === 'deceased') {
            $updateData['tgl_meninggal'] = $request->tgl_meninggal;
        } else {
            // Reset tanggal jika status bukan moved/deceased
            $updateData['tgl_pindah'] = null;
            $updateData['tgl_meninggal'] = null;
            $updateData['keterangan_pindah'] = null;
        }

        $warga->update($updateData);

        // Send notification to warga for status change to pending
        if ($request->status === 'pending' && $warga->user) {
            $adminName = Auth::user()->name ?? 'Admin';
            $warga->user->notify(new WargaVerificationNotification('pending', '', $adminName));
        }

        return redirect()->back()
            ->with('success', 'Status warga berhasil diperbarui.');
    }

    /**
     * Reset user password
     */
    public function resetPassword(Request $request, Warga $warga)
    {
        $request->validate([
            'password' => 'required|string|min:6',
            'send_email' => 'boolean'
        ]);

        try {
            if (!$warga->user) {
                return redirect()->back()
                    ->with('error', 'Warga belum memiliki akun pengguna.');
            }

            $newPassword = $request->password;
            $user = $warga->user;

            // Update password
            $user->update([
                'password' => bcrypt($newPassword)
            ]);

            // Send email notification if requested and email service is available
            if ($request->boolean('send_email', true)) {
                try {
                    // Check if mail is configured
                    if (config('mail.default') && config('mail.default') !== 'log') {
                        Mail::send('emails.password-reset', [
                            'user' => $user,
                            'warga' => $warga,
                            'newPassword' => $newPassword,
                            'loginUrl' => route('login'),
                            'resetBy' => Auth::user()
                        ], function ($message) use ($user) {
                            $message->to($user->email, $user->name)
                                ->subject('Password Anda Telah Direset - Sistem Perumahan');
                        });

                        Log::info('Password reset email sent', [
                            'user_id' => $user->id,
                            'warga_id' => $warga->id,
                            'email' => $user->email,
                            'reset_by' => Auth::id()
                        ]);
                    }
                } catch (\Exception $emailError) {
                    Log::warning('Failed to send password reset email', [
                        'user_id' => $user->id,
                        'error' => $emailError->getMessage()
                    ]);
                }
            }

            Log::info('Password reset for warga user', [
                'warga_id' => $warga->id,
                'user_id' => $user->id,
                'reset_by' => Auth::id()
            ]);

            $message = "Password berhasil direset untuk {$warga->nama_lengkap}";
            if ($request->boolean('send_email', true) && config('mail.default') && config('mail.default') !== 'log') {
                $message .= " Password baru telah dikirim ke email.";
            } else {
                $message .= " Password baru: {$newPassword}";
            }

            return redirect()->back()->with('success', $message);
        } catch (\Exception $e) {
            Log::error('Error resetting password for warga: ' . $e->getMessage(), [
                'warga_id' => $warga->id,
                'request_data' => $request->except('password')
            ]);

            return redirect()->back()
                ->with('error', 'Gagal mereset password: ' . $e->getMessage());
        }
    }

    /**
     * Create user account for warga
     */
    public function createUser(Request $request, Warga $warga)
    {
        $request->validate([
            'email' => 'required|email|unique:users,email',
            'name' => 'required|string|max:255',
            'password' => 'required|string|min:6',
            'send_email' => 'boolean'
        ]);

        try {
            if ($warga->user) {
                return redirect()->back()
                    ->with('error', 'Warga sudah memiliki akun pengguna.');
            }

            // Create user with provided password
            $password = $request->password;
            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => bcrypt($password),
                'role' => 'warga',
                'email_verified_at' => now(),
            ]);

            // Link user to warga
            $warga->update([
                'user_id' => $user->id,
                'email' => $request->email
            ]);

            // Send email notification if requested and email service is available
            if ($request->boolean('send_email', true)) {
                try {
                    // Check if mail is configured
                    if (config('mail.default') && config('mail.default') !== 'log') {
                        Mail::send('emails.user-account-created', [
                            'user' => $user,
                            'warga' => $warga,
                            'password' => $password,
                            'loginUrl' => route('login')
                        ], function ($message) use ($user) {
                            $message->to($user->email, $user->name)
                                ->subject('Akun Anda Telah Dibuat - Sistem Perumahan');
                        });

                        Log::info('User account creation email sent', [
                            'user_id' => $user->id,
                            'warga_id' => $warga->id,
                            'email' => $user->email
                        ]);
                    }
                } catch (\Exception $emailError) {
                    Log::warning('Failed to send user account creation email', [
                        'user_id' => $user->id,
                        'error' => $emailError->getMessage()
                    ]);
                }
            }

            Log::info('User account created for warga', [
                'warga_id' => $warga->id,
                'user_id' => $user->id,
                'created_by' => Auth::id()
            ]);

            $message = "Akun berhasil dibuat untuk {$warga->nama_lengkap}. Email: {$request->email}";
            if ($request->boolean('send_email', true) && config('mail.default') && config('mail.default') !== 'log') {
                $message .= " Detail akun telah dikirim ke email.";
            } else {
                $message .= " Password: {$password}";
            }

            return redirect()->back()->with('success', $message);
        } catch (\Exception $e) {
            Log::error('Error creating user for warga: ' . $e->getMessage(), [
                'warga_id' => $warga->id,
                'request_data' => $request->except('password')
            ]);

            return redirect()->back()
                ->with('error', 'Gagal membuat akun pengguna: ' . $e->getMessage());
        }
    }

    /**
     * Bulk delete warga
     */
    public function bulkDelete(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:warga,id'
        ]);

        $count = Warga::whereIn('id', $request->ids)->count();
        Warga::whereIn('id', $request->ids)->delete();

        return redirect()->back()
            ->with('success', "Berhasil menghapus {$count} data warga.");
    }

    /**
     * Bulk update status warga
     */
    public function bulkStatus(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:warga,id',
            'status' => 'required|in:active,inactive,pending,moved,deceased'
        ]);

        $count = Warga::whereIn('id', $request->ids)->count();
        Warga::whereIn('id', $request->ids)->update(['status_warga' => $request->status]);

        return redirect()->back()
            ->with('success', "Berhasil mengubah status {$count} warga menjadi {$request->status}.");
    }
}
