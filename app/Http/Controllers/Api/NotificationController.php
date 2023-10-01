<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\SystemNotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class NotificationController extends Controller
{
    public function __construct(
        private SystemNotificationService $systemNotificationService
    ) {}

    /**
     * Get notifications for authenticated user
     */
    public function index(Request $request)
    {
        $user = Auth::user();
        $perPage = $request->get('per_page', 15);

        $notifications = $user->notifications()
            ->latest()
            ->paginate($perPage);

        return response()->json([
            'notifications' => $notifications->items(),
            'unread_count' => $user->unreadNotifications->count(),
            'pagination' => [
                'current_page' => $notifications->currentPage(),
                'last_page' => $notifications->lastPage(),
                'per_page' => $notifications->perPage(),
                'total' => $notifications->total(),
            ]
        ]);
    }

    /**
     * Get unread notifications count
     */
    public function unreadCount()
    {
        $user = Auth::user();
        return response()->json([
            'count' => $user->unreadNotifications->count()
        ]);
    }

    /**
     * Get recent notifications (for dropdown)
     */
    public function recent(Request $request)
    {
        $user = Auth::user();
        $limit = $request->get('limit', 10);

        $notifications = $user->notifications()
            ->latest()
            ->limit($limit)
            ->get();

        return response()->json([
            'notifications' => $notifications,
            'unread_count' => $user->unreadNotifications->count()
        ]);
    }

    /**
     * Mark notification as read
     */
    public function markAsRead(Request $request, string $id)
    {
        $user = Auth::user();
        $success = $this->systemNotificationService->markAsRead($id, $user);

        if ($success) {
            return response()->json([
                'message' => 'Notification marked as read',
                'unread_count' => $user->unreadNotifications->count()
            ]);
        }

        return response()->json([
            'message' => 'Failed to mark notification as read'
        ], 400);
    }

    /**
     * Mark all notifications as read
     */
    public function markAllAsRead()
    {
        $user = Auth::user();
        $success = $this->systemNotificationService->markAllAsRead($user);

        if ($success) {
            return response()->json([
                'message' => 'All notifications marked as read',
                'unread_count' => 0
            ]);
        }

        return response()->json([
            'message' => 'Failed to mark all notifications as read'
        ], 400);
    }

    /**
     * Delete notification
     */
    public function destroy(string $id)
    {
        $user = Auth::user();
        $notification = $user->notifications()->find($id);

        if (!$notification) {
            return response()->json([
                'message' => 'Notification not found'
            ], 404);
        }

        $notification->delete();

        return response()->json([
            'message' => 'Notification deleted',
            'unread_count' => $user->unreadNotifications->count()
        ]);
    }
}
