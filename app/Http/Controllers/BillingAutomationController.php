<?php

namespace App\Http\Controllers;

use App\Services\BillingAutomationService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BillingAutomationController extends Controller
{
    protected BillingAutomationService $billingService;

    public function __construct(BillingAutomationService $billingService)
    {
        $this->billingService = $billingService;
    }

    /**
     * Dashboard billing automation
     */
    public function index()
    {
        $currentMonth = now()->month;
        $currentYear = now()->year;

        // Get current month report
        $currentReport = $this->billingService->getBillingReport($currentMonth, $currentYear);

        // Get previous month report for comparison
        $previousDate = now()->subMonth();
        $previousReport = $this->billingService->getBillingReport($previousDate->month, $previousDate->year);

        return Inertia::render('admin/billing-automation/index', [
            'currentReport' => $currentReport,
            'previousReport' => $previousReport,
            'statistics' => [
                'current_month' => $currentReport['period']['month_name'],
                'payment_rate_trend' => $currentReport['summary']['payment_rate'] - $previousReport['summary']['payment_rate'],
                'total_amount_trend' => $currentReport['summary']['total_amount'] - $previousReport['summary']['total_amount']
            ]
        ]);
    }

    /**
     * Generate monthly bills manually
     */
    public function generateMonthlyBills(Request $request)
    {
        $request->validate([
            'month' => 'required|integer|between:1,12',
            'year' => 'required|integer|min:2020|max:' . (now()->year + 1)
        ]);

        try {
            $results = $this->billingService->generateMonthlyBills(
                $request->month,
                $request->year
            );

            return response()->json([
                'success' => true,
                'message' => 'Tagihan bulanan berhasil dibuat',
                'data' => $results
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal membuat tagihan bulanan: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Send payment reminders
     */
    public function sendReminders(Request $request)
    {
        $request->validate([
            'type' => 'required|in:upcoming,overdue',
            'days' => 'nullable|integer|min:1|max:30'
        ]);

        try {
            if ($request->type === 'overdue') {
                $results = $this->billingService->sendOverdueReminders();
            } else {
                $days = $request->days ?? 3;
                $results = $this->billingService->sendPaymentReminders($days);
            }

            return response()->json([
                'success' => true,
                'message' => 'Reminder berhasil dikirim',
                'data' => $results
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengirim reminder: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get billing report
     */
    public function getBillingReport(Request $request)
    {
        $request->validate([
            'month' => 'required|integer|between:1,12',
            'year' => 'required|integer|min:2020|max:' . now()->year
        ]);

        try {
            $report = $this->billingService->getBillingReport(
                $request->month,
                $request->year
            );

            return response()->json([
                'success' => true,
                'data' => $report
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal membuat laporan: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Show automation settings
     */
    public function settings()
    {
        return Inertia::render('admin/billing-automation/settings', [
            'currentSettings' => [
                'auto_generate_bills' => true,
                'auto_send_reminders' => true,
                'reminder_days_before' => 3,
                'send_overdue_reminders' => true,
                'overdue_reminder_interval' => 7
            ]
        ]);
    }

    /**
     * History of automated actions
     */
    public function history(Request $request)
    {
        // In real implementation, you would store automation logs
        // For now, we'll return mock data

        return Inertia::render('admin/billing-automation/history', [
            'automationLogs' => [
                [
                    'id' => 1,
                    'action' => 'generate_monthly_bills',
                    'period' => '2025-01',
                    'status' => 'success',
                    'details' => 'Generated 150 bills',
                    'executed_at' => now()->subDays(1)
                ],
                [
                    'id' => 2,
                    'action' => 'send_reminders',
                    'period' => '2025-01',
                    'status' => 'success',
                    'details' => 'Sent 45 reminders',
                    'executed_at' => now()->subDays(2)
                ]
            ]
        ]);
    }
}
