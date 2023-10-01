<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        Log::info('CheckRole middleware triggered', [
            'route' => $request->getPathInfo(),
            'user_id' => $request->user() ? $request->user()->id : 'not authenticated',
            'user_role' => $request->user() ? $request->user()->role : 'not authenticated',
            'required_roles' => $roles,
        ]);

        if (!$request->user()) {
            Log::warning('User not authenticated, redirecting to login');
            return redirect('login');
        }

        if (!in_array($request->user()->role, $roles)) {
            Log::warning('User role not authorized', [
                'user_role' => $request->user()->role,
                'required_roles' => $roles,
            ]);
            abort(403, 'Akses ditolak. Anda tidak memiliki izin untuk mengakses halaman ini.');
        }

        Log::info('User authorized, proceeding');
        return $next($request);
    }
}
