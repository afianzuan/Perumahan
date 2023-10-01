<?php

namespace App\Http\Middleware;

use App\Models\SistemConfig;
use App\Services\SeoService;
use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        // Get public sistem configs with proper parsing for JSON values
        $configs = SistemConfig::where('is_public', true)->get();
        $appConfigs = [];

        foreach ($configs as $config) {
            if ($config->config_type === 'json') {
                $appConfigs[$config->config_key] = json_decode($config->config_value, true) ?: [];
            } else {
                $appConfigs[$config->config_key] = $config->config_value;
            }
        }

        // Add logo URLs for easy access
        $appConfigs['logo_url'] = \App\Services\AppLogoService::getMainLogoUrl();
        $appConfigs['icon_logo_url'] = \App\Services\AppLogoService::getIconLogoUrl();
        $appConfigs['favicon_url'] = \App\Services\AppLogoService::getFaviconUrl();

        // Add SEO default data
        $seoData = SeoService::getDefaultSeoData();

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'appConfigs' => $appConfigs,
            'seoData' => $seoData,
            'auth' => [
                'user' => $request->user(),
            ],
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
                'warning' => $request->session()->get('warning'),
                'info' => $request->session()->get('info'),
            ],
            'ziggy' => fn(): array => [
                ...(new Ziggy)->toArray(),
                'location' => $request->url(),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
