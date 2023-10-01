import React from 'react';
import { createPortal } from 'react-dom';
import { useGlobalLoading } from '@/contexts/loading-context';
import { cn } from '@/lib/utils';

export function GlobalLoadingOverlay() {
    const { shouldShow, loadingMessage, progress } = useGlobalLoading();

    if (!shouldShow) {
        return null;
    }

    const overlayContent = (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm" >
            <div className="bg-background rounded-lg shadow-lg p-6 min-w-[300px] max-w-md mx-4">
                <div className="space-y-4">
                    {/* Loading Spinner */}
                    <div className="flex justify-center">
                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                    </div>

                    {/* Loading Message */}
                    <div className="text-center">
                        <p className="text-sm font-medium text-foreground">
                            {loadingMessage || 'Memproses...'}
                        </p>
                    </div>

                    {/* Progress Bar */}
                    {progress > 0 && progress < 100 && (
                        <div className="space-y-2">
                            <div className="w-full bg-muted rounded-full h-2">
                                <div
                                    className={cn(
                                        "h-2 rounded-full transition-all duration-300 ease-in-out",
                                        "bg-gradient-to-r from-primary to-primary/80"
                                    )}
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                            <p className="text-xs text-center text-muted-foreground">
                                {Math.round(progress)}%
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );

    // Render using portal to ensure it's above everything
    return createPortal(overlayContent, document.body);
}

export function GlobalLoadingBar() {
    const { shouldShow, progress } = useGlobalLoading();

    if (!shouldShow) {
        return null;
    }

    return (
        <div className="fixed top-0 left-0 right-0 z-[9999]">
            <div className="h-1 bg-muted">
                <div
                    className={cn(
                        "h-full transition-all duration-300 ease-in-out",
                        "bg-gradient-to-r from-primary to-primary/80",
                        progress === 0 && "animate-pulse"
                    )}
                    style={{
                        width: progress > 0 ? `${progress}%` : '30%',
                        transition: progress === 0 ? 'none' : undefined
                    }}
                />
            </div>
        </div>
    );
}
