<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Warga;
use App\Models\JenisIuran;
use App\Models\PembayaranIuran;
use App\Models\BillingCycle;
use App\Notifications\PaymentReminder;
use Carbon\Carbon;

class SendPaymentReminder extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'reminder:payments';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Send payment reminders to warga for active billing cycles';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        // Get current active cycle
        $today = Carbon::today();
        $cycle = BillingCycle::where('status', 'active')
            ->whereDate('due_date', '>=', $today)
            ->first();

        if (!$cycle) {
            $this->info('No active billing cycle to send reminders.');
            return 0;
        }

        $month = $cycle->month;
        $year = $cycle->year;

        // Get all resident Warga with associated User
        $wargas = Warga::with('user')->get();

        foreach ($wargas as $warga) {
            // build due list
            $due = [];
            // each jenis_iuran for monthly
            $jenisList = JenisIuran::where('periode', 'bulanan')->where('is_active', true)->get();
            foreach ($jenisList as $jenis) {
                $paid = PembayaranIuran::where('user_id', $warga->user_id)
                    ->where('jenis_iuran_id', $jenis->id)
                    ->where('bulan', $month)
                    ->where('tahun', $year)
                    ->where('status_validasi', 'diterima')
                    ->exists();
                if (!$paid) {
                    $due[] = [
                        'jenis'   => $jenis->nama_iuran,
                        'nominal' => $jenis->nominal_per_kk,
                        'periode' => $jenis->periode,
                    ];
                }
            }
            if (!empty($due)) {
                $warga->user->notify(new PaymentReminder($cycle, $due));
                $this->info("Reminder sent to {$warga->nama_lengkap}");
            }
        }

        return 0;
    }
}
