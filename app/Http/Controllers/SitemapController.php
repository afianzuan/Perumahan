<?php

namespace App\Http\Controllers;

use App\Models\Kegiatan;
use App\Models\Pengumuman;
use App\Models\SistemConfig;
use Carbon\Carbon;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\URL;

class SitemapController extends Controller
{
    /**
     * Generate main sitemap index
     */
    public function index(): Response
    {
        $sitemaps = [
            [
                'loc' => route('sitemap.static'),
                'lastmod' => Carbon::now()->toISOString(),
            ],
            [
                'loc' => route('sitemap.pengumuman'),
                'lastmod' => $this->getLastModified('pengumuman', 'updated_at'),
            ],
            [
                'loc' => route('sitemap.kegiatan'),
                'lastmod' => $this->getLastModified('kegiatan', 'updated_at'),
            ],
        ];

        $content = view('sitemaps.index', compact('sitemaps'))->render();

        return response($content, 200, [
            'Content-Type' => 'application/xml',
        ]);
    }

    /**
     * Generate static pages sitemap
     */
    public function static(): Response
    {
        $pages = [
            [
                'loc' => URL::to('/'),
                'lastmod' => Carbon::now()->toISOString(),
                'changefreq' => 'daily',
                'priority' => '1.0',
            ],
            [
                'loc' => route('login'),
                'lastmod' => Carbon::now()->toISOString(),
                'changefreq' => 'monthly',
                'priority' => '0.8',
            ],
            [
                'loc' => route('register'),
                'lastmod' => Carbon::now()->toISOString(),
                'changefreq' => 'monthly',
                'priority' => '0.8',
            ],
            // Add more static pages as needed
        ];

        $content = view('sitemaps.urlset', compact('pages'))->render();

        return response($content, 200, [
            'Content-Type' => 'application/xml',
        ]);
    }

    /**
     * Generate pengumuman sitemap
     */
    public function pengumuman(): Response
    {
        $announcements = Pengumuman::where('status', 'active')
            ->where('tanggal_mulai', '<=', now())
            ->where(function ($query) {
                $query->whereNull('tanggal_berakhir')
                    ->orWhere('tanggal_berakhir', '>=', now());
            })
            ->select('id', 'judul', 'updated_at')
            ->get();

        $pages = $announcements->map(function ($announcement) {
            return [
                'loc' => route('pengumuman.show', $announcement->id),
                'lastmod' => $announcement->updated_at->toISOString(),
                'changefreq' => 'weekly',
                'priority' => '0.7',
            ];
        })->toArray();

        $content = view('sitemaps.urlset', compact('pages'))->render();

        return response($content, 200, [
            'Content-Type' => 'application/xml',
        ]);
    }

    /**
     * Generate kegiatan sitemap
     */
    public function kegiatan(): Response
    {
        $activities = Kegiatan::where('status', '!=', 'dibatalkan')
            ->select('id', 'nama_kegiatan', 'updated_at')
            ->get();

        $pages = $activities->map(function ($activity) {
            return [
                'loc' => route('kegiatan.show', $activity->id),
                'lastmod' => $activity->updated_at->toISOString(),
                'changefreq' => 'weekly',
                'priority' => '0.6',
            ];
        })->toArray();

        $content = view('sitemaps.urlset', compact('pages'))->render();

        return response($content, 200, [
            'Content-Type' => 'application/xml',
        ]);
    }

    /**
     * Generate robots.txt
     */
    public function robots(): Response
    {
        $appUrl = config('app.url');
        $robotsContent = $this->generateRobotsTxt($appUrl);

        return response($robotsContent, 200, [
            'Content-Type' => 'text/plain',
        ]);
    }

    /**
     * Get last modified date for a table
     */
    private function getLastModified(string $table, string $column): string
    {
        $lastMod = DB::table($table)->max($column);
        return $lastMod ? Carbon::parse($lastMod)->toISOString() : Carbon::now()->toISOString();
    }

    /**
     * Generate robots.txt content
     */
    private function generateRobotsTxt(string $baseUrl): string
    {
        $robotsContent = "User-agent: *\n";
        $robotsContent .= "Allow: /\n";
        $robotsContent .= "Disallow: /admin/\n";
        $robotsContent .= "Disallow: /warga/\n";
        $robotsContent .= "Disallow: /settings/\n";
        $robotsContent .= "Disallow: /api/\n";
        $robotsContent .= "Disallow: /storage/\n";
        $robotsContent .= "Disallow: /vendor/\n";
        $robotsContent .= "Disallow: /*.json\$\n";
        $robotsContent .= "Disallow: /*.xml\$\n";
        $robotsContent .= "Disallow: /*?*\n";
        $robotsContent .= "\n";
        $robotsContent .= "# Allow CSS and JS files\n";
        $robotsContent .= "Allow: /build/\n";
        $robotsContent .= "Allow: /assets/\n";
        $robotsContent .= "Allow: /*.css\$\n";
        $robotsContent .= "Allow: /*.js\$\n";
        $robotsContent .= "\n";
        $robotsContent .= "# Sitemap\n";
        $robotsContent .= "Sitemap: {$baseUrl}/sitemap.xml\n";
        $robotsContent .= "\n";
        $robotsContent .= "# Crawl-delay for polite crawling\n";
        $robotsContent .= "Crawl-delay: 1\n";

        return $robotsContent;
    }
}
