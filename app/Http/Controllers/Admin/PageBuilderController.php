<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\PageSection;

class PageBuilderController extends Controller
{
    /**
     * Display the page builder interface
     */
    public function index(Request $request)
    {
        $pageType = $request->get('page', 'landing');

        $sections = PageSection::forPage($pageType)
            ->ordered()
            ->get();

        $availableComponents = PageSection::getAvailableComponentTypes();

        return Inertia::render('admin/page-builder/index', [
            'sections' => $sections,
            'availableComponents' => $availableComponents,
            'pageType' => $pageType,
        ]);
    }

    /**
     * Store a new section
     */
    public function store(Request $request)
    {
        $request->validate([
            'page_type' => 'required|string',
            'component_type' => 'required|string',
            'content' => 'required|string',
            'styles' => 'nullable|string',
            'sort_order' => 'integer|min:0',
            'responsive_settings' => 'nullable|string',
            'animation_settings' => 'nullable|string',
        ]);

        $section = PageSection::create([
            'page_type' => $request->page_type,
            'section_id' => PageSection::generateSectionId(),
            'component_type' => $request->component_type,
            'content' => json_decode($request->content, true) ?: [],
            'styles' => $request->styles ? json_decode($request->styles, true) : null,
            'sort_order' => $request->sort_order,
            'responsive_settings' => $request->responsive_settings ? json_decode($request->responsive_settings, true) : null,
            'animation_settings' => $request->animation_settings ? json_decode($request->animation_settings, true) : null,
            'content' => $request->content,
            'styles' => $request->styles ?? [],
            'sort_order' => $request->sort_order ?? 0,
            'responsive_settings' => $request->responsive_settings ?? [],
            'is_active' => true,
            'is_visible' => true,
        ]);

        // Get updated sections for the page
        $sections = PageSection::forPage($request->page_type)
            ->ordered()
            ->get();

        return redirect()->back()->with([
            'message' => 'Section berhasil ditambahkan',
            'sections' => $sections
        ]);
    }

    /**
     * Update section
     */
    public function update(Request $request, PageSection $section)
    {
        $request->validate([
            'content' => 'nullable|string',
            'styles' => 'nullable|string',
            'responsive_settings' => 'nullable|string',
            'animation_settings' => 'nullable|string',
            'is_visible' => 'boolean',
        ]);

        $updateData = [];

        if ($request->has('content')) {
            $updateData['content'] = json_decode($request->content, true) ?: [];
        }

        if ($request->has('styles')) {
            $updateData['styles'] = $request->styles ? json_decode($request->styles, true) : null;
        }

        if ($request->has('responsive_settings')) {
            $updateData['responsive_settings'] = $request->responsive_settings ? json_decode($request->responsive_settings, true) : null;
        }

        if ($request->has('animation_settings')) {
            $updateData['animation_settings'] = $request->animation_settings ? json_decode($request->animation_settings, true) : null;
        }

        if ($request->has('is_visible')) {
            $updateData['is_visible'] = $request->is_visible;
        }

        $section->update($updateData);

        // Get updated sections for the page
        $sections = PageSection::forPage($section->page_type)
            ->ordered()
            ->get();

        return redirect()->back()->with([
            'message' => 'Section berhasil diperbarui',
            'sections' => $sections
        ]);
    }

    /**
     * Delete section
     */
    public function destroy(PageSection $section)
    {
        $section->delete();
    }

    /**
     * Update sections order
     */
    public function updateOrder(Request $request)
    {
        $request->validate([
            'sections' => 'required|array',
            'sections.*.id' => 'required|exists:page_sections,id',
            'sections.*.sort_order' => 'required|integer|min:0',
        ]);

        foreach ($request->sections as $sectionData) {
            PageSection::where('id', $sectionData['id'])
                ->update(['sort_order' => $sectionData['sort_order']]);
        }
    }

    /**
     * Duplicate section
     */
    public function duplicate(PageSection $section)
    {
        $newSection = $section->replicate();
        $newSection->section_id = PageSection::generateSectionId();
        $newSection->sort_order = $section->sort_order + 1;
        $newSection->save();

        // Update sort order for subsequent sections
        PageSection::where('page_type', $section->page_type)
            ->where('sort_order', '>', $section->sort_order)
            ->where('id', '!=', $newSection->id)
            ->increment('sort_order');
    }

    /**
     * Toggle section visibility
     */
    public function toggleVisibility(PageSection $section)
    {
        $section->update([
            'is_visible' => !$section->is_visible
        ]);
    }

    /**
     * Preview page
     */
    public function preview(Request $request)
    {
        $pageType = $request->get('page', 'landing');

        $sections = PageSection::forPage($pageType)
            ->active()
            ->visible()
            ->ordered()
            ->get();

        return Inertia::render('page-builder/preview', [
            'sections' => $sections,
            'pageType' => $pageType,
        ]);
    }

    /**
     * Export page configuration
     */
    public function export(Request $request)
    {
        $pageType = $request->get('page', 'landing');

        $sections = PageSection::forPage($pageType)
            ->ordered()
            ->get();

        $export = [
            'page_type' => $pageType,
            'sections' => $sections->toArray(),
            'exported_at' => now(),
        ];

        return response()->json($export);
    }

    /**
     * Import page configuration
     */
    public function import(Request $request)
    {
        $request->validate([
            'page_type' => 'required|string',
            'sections' => 'required|array',
            'replace_existing' => 'boolean',
        ]);

        if ($request->replace_existing) {
            PageSection::forPage($request->page_type)->delete();
        }

        foreach ($request->sections as $sectionData) {
            PageSection::create([
                'page_type' => $request->page_type,
                'section_id' => PageSection::generateSectionId(),
                'component_type' => $sectionData['component_type'],
                'content' => $sectionData['content'],
                'styles' => $sectionData['styles'] ?? [],
                'sort_order' => $sectionData['sort_order'],
                'is_active' => $sectionData['is_active'] ?? true,
                'is_visible' => $sectionData['is_visible'] ?? true,
                'responsive_settings' => $sectionData['responsive_settings'] ?? [],
                'animation_settings' => $sectionData['animation_settings'] ?? [],
            ]);
        }
    }
}
