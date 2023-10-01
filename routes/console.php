<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Backup Scheduling
if (config('backup.schedule.enabled')) {
    $frequency = config('backup.schedule.frequency', 'daily');
    $time = config('backup.schedule.time', '02:00');

    switch ($frequency) {
        case 'hourly':
            Schedule::command('backup:create --type=full --cleanup')
                ->hourly()
                ->withoutOverlapping()
                ->description('Hourly backup creation');
            break;

        case 'daily':
            Schedule::command('backup:create --type=full --cleanup')
                ->dailyAt($time)
                ->withoutOverlapping()
                ->description('Daily backup creation');
            break;

        case 'weekly':
            Schedule::command('backup:create --type=full --cleanup')
                ->weeklyOn(1, $time) // Monday
                ->withoutOverlapping()
                ->description('Weekly backup creation');
            break;
    }

    // Daily cleanup of old backups
    Schedule::command('backup:cleanup --force')
        ->dailyAt('03:00')
        ->withoutOverlapping()
        ->description('Daily cleanup of expired backups');
}

// Billing Automation Scheduling
// Generate monthly bills on the 1st of each month at 08:00
Schedule::command('billing:generate-monthly --force')
    ->monthlyOn(1, '08:00')
    ->withoutOverlapping()
    ->description('Generate monthly bills automatically');

// Send payment reminders 3 days before due date (28th of each month)
Schedule::command('billing:send-reminders --days=3')
    ->monthlyOn(28, '09:00')
    ->withoutOverlapping()
    ->description('Send payment reminders 3 days before due date');

// Send overdue payment reminders every week on Monday
Schedule::command('billing:send-reminders --overdue')
    ->weeklyOn(1, '10:00')
    ->withoutOverlapping()
    ->description('Send overdue payment reminders');

// Generate billing report for previous month on 5th of each month
Schedule::command('billing:report --month=' . now()->subMonth()->month . ' --year=' . now()->subMonth()->year . ' --export')
    ->monthlyOn(5, '07:00')
    ->withoutOverlapping()
    ->description('Generate billing report for previous month');

// Sync approved payments to keuangan every hour
Schedule::command('sync:pembayaran-keuangan')
    ->hourly()
    ->withoutOverlapping()
    ->description('Sync approved payments to accounting system');

// Daily check for payment inconsistencies at 06:00
Schedule::command('sync:kartu-keluarga')
    ->dailyAt('06:00')
    ->withoutOverlapping()
    ->description('Sync kartu keluarga data consistency');
