<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Carbon\Carbon;

class BillingCycle extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'month',
        'year',
        'billing_date',
        'due_date',
        'status',
        'description',
        'total_amount',
        'total_residents',
        'paid_count',
        'pending_count',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'billing_date' => 'date',
        'due_date' => 'date',
        'total_amount' => 'decimal:2',
    ];

    /**
     * Get the pembayaran iuran for this billing cycle.
     */
    public function pembayaranIuran(): HasMany
    {
        return $this->hasMany(PembayaranIuran::class);
    }

    /**
     * Get paid payments for this cycle.
     */
    public function paidPayments(): HasMany
    {
        return $this->pembayaranIuran()->where('status', 'diterima');
    }

    /**
     * Get pending payments for this cycle.
     */
    public function pendingPayments(): HasMany
    {
        return $this->pembayaranIuran()->where('status', 'pending');
    }

    /**
     * Check if billing cycle is overdue.
     */
    public function isOverdue(): bool
    {
        return $this->due_date < now() && $this->status === 'active';
    }

    /**
     * Get days until due date.
     */
    public function daysUntilDue(): int
    {
        return now()->diffInDays($this->due_date, false);
    }

    /**
     * Calculate payment rate percentage.
     */
    public function getPaymentRateAttribute(): float
    {
        if ($this->total_residents === 0) {
            return 0;
        }

        return round(($this->paid_count / $this->total_residents) * 100, 2);
    }

    /**
     * Get status badge color.
     */
    public function getStatusColorAttribute(): string
    {
        return match ($this->status) {
            'draft' => 'gray',
            'active' => 'blue',
            'closed' => 'green',
            default => 'gray',
        };
    }

    /**
     * Update payment statistics.
     */
    public function updateStatistics(): void
    {
        $this->paid_count = $this->paidPayments()->count();
        $this->pending_count = $this->pendingPayments()->count();
        $this->total_amount = $this->pembayaranIuran()->sum('jumlah');
        $this->save();
    }

    /**
     * Generate billing cycle name.
     */
    public static function generateName(int $month, int $year): string
    {
        $monthNames = [
            1 => 'Januari',
            2 => 'Februari',
            3 => 'Maret',
            4 => 'April',
            5 => 'Mei',
            6 => 'Juni',
            7 => 'Juli',
            8 => 'Agustus',
            9 => 'September',
            10 => 'Oktober',
            11 => 'November',
            12 => 'Desember'
        ];

        return $monthNames[$month] . ' ' . $year;
    }

    /**
     * Get current active billing cycle.
     */
    public static function getActiveCycle(): ?self
    {
        return self::where('status', 'active')->first();
    }

    /**
     * Get or create billing cycle for specific month/year.
     */
    public static function getOrCreateForMonth(int $month, int $year): self
    {
        return self::firstOrCreate(
            ['month' => $month, 'year' => $year],
            [
                'name' => self::generateName($month, $year),
                'billing_date' => Carbon::create($year, $month, 1),
                'due_date' => Carbon::create($year, $month, 1)->addDays(20),
                'status' => 'draft',
            ]
        );
    }
}
