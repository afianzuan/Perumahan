<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class StatusController extends Controller
{
    /**
     * Show waiting page for pending warga
     */
    public function waiting()
    {
        $user = Auth::user();

        if (!$user || !$user->warga) {
            return redirect()->route('login');
        }

        $warga = $user->warga->load('verifier');

        // If not pending, redirect to appropriate page
        if (!$warga->isPending()) {
            if ($warga->isActive()) {
                return redirect()->route('dashboard');
            } else {
                return redirect()->route('warga.inactive');
            }
        }

        return Inertia::render('warga/waiting', [
            'warga' => $warga
        ]);
    }

    /**
     * Show inactive page for non-active warga
     */
    public function inactive()
    {
        $user = Auth::user();

        if (!$user || !$user->warga) {
            return redirect()->route('login');
        }

        $warga = $user->warga->load('verifier');

        // If active, redirect to dashboard
        if ($warga->isActive()) {
            return redirect()->route('dashboard');
        }

        // If pending, redirect to waiting page
        if ($warga->isPending()) {
            return redirect()->route('warga.waiting');
        }

        return Inertia::render('warga/inactive', [
            'warga' => $warga
        ]);
    }
}
