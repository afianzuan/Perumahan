import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface LoadingState {
    isGlobalLoading: boolean;
    loadingMessage: string;
    progress: number;
    shouldShow: boolean; // Menentukan apakah loading overlay benar-benar ditampilkan
}

interface LoadingContextValue extends LoadingState {
    setGlobalLoading: (loading: boolean, message?: string, options?: LoadingOptions) => void;
    setProgress: (progress: number) => void;
    withLoading: <T>(promise: Promise<T>, message?: string, options?: LoadingOptions) => Promise<T>;
}

interface LoadingOptions {
    showDelay?: number; // Delay sebelum menampilkan loading (default: 200ms)
    minDuration?: number; // Durasi minimum loading ditampilkan (default: 500ms)
    forceShow?: boolean; // Paksa tampilkan loading tanpa delay
}

const LoadingContext = createContext<LoadingContextValue | undefined>(undefined);

interface LoadingProviderProps {
    children: ReactNode;
}

export function LoadingProvider({ children }: LoadingProviderProps) {
    const [loadingState, setLoadingState] = useState<LoadingState>({
        isGlobalLoading: false,
        loadingMessage: '',
        progress: 0,
        shouldShow: false,
    });

    // Refs untuk tracking timeout
    const showTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
    const hideTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
    const startTimeRef = React.useRef<number | null>(null);

    const setGlobalLoading = useCallback((loading: boolean, message: string = '', options: LoadingOptions = {}) => {
        const {
            showDelay = 200, // Delay 200ms sebelum menampilkan loading
            minDuration = 500, // Minimum 500ms tampil loading
            forceShow = false
        } = options;

        // Clear existing timeouts
        if (showTimeoutRef.current) {
            clearTimeout(showTimeoutRef.current);
            showTimeoutRef.current = null;
        }
        if (hideTimeoutRef.current) {
            clearTimeout(hideTimeoutRef.current);
            hideTimeoutRef.current = null;
        }

        if (loading) {
            startTimeRef.current = Date.now();

            setLoadingState(prev => ({
                ...prev,
                isGlobalLoading: true,
                loadingMessage: message,
                progress: 0,
                shouldShow: forceShow, // Show immediately if forced
            }));

            if (!forceShow) {
                // Delay sebelum menampilkan loading overlay
                showTimeoutRef.current = setTimeout(() => {
                    setLoadingState(prev => ({
                        ...prev,
                        shouldShow: true,
                    }));
                }, showDelay);
            }
        } else {
            const endTime = Date.now();
            const elapsed = startTimeRef.current ? endTime - startTimeRef.current : 0;
            const remainingMinDuration = Math.max(0, minDuration - elapsed);

            setLoadingState(prev => ({
                ...prev,
                isGlobalLoading: false,
                progress: 100,
            }));

            // Jika masih dalam minimum duration, tunda hide
            if (remainingMinDuration > 0 && loadingState.shouldShow) {
                hideTimeoutRef.current = setTimeout(() => {
                    setLoadingState(prev => ({
                        ...prev,
                        shouldShow: false,
                        progress: 0,
                    }));
                }, remainingMinDuration);
            } else {
                // Hide immediately
                setLoadingState(prev => ({
                    ...prev,
                    shouldShow: false,
                    progress: 0,
                }));
            }
        }
    }, [loadingState.shouldShow]);

    const setProgress = useCallback((progress: number) => {
        setLoadingState(prev => ({
            ...prev,
            progress: Math.max(0, Math.min(100, progress)),
        }));
    }, []);

    const withLoading = useCallback(async <T,>(
        promise: Promise<T>,
        message: string = 'Memproses...',
        options: LoadingOptions = {}
    ): Promise<T> => {
        setGlobalLoading(true, message, options);

        try {
            const result = await promise;
            setGlobalLoading(false);
            return result;
        } catch (error) {
            setGlobalLoading(false);
            throw error;
        }
    }, [setGlobalLoading]);

    React.useEffect(() => {
        // Disable automatic loading states for Inertia navigation
        // The global loading overlay has been removed to prevent "Memproses data..." messages

        /*
        // Listen to Inertia events for automatic loading states
        const handleStart = () => {
            // Untuk navigasi Inertia, gunakan delay normal
            setGlobalLoading(true, 'Memproses data...', { showDelay: 300 });
        };

        const handleProgress = (event: CustomEvent) => {
            if (event.detail?.progress) {
                setProgress(event.detail.progress.percentage);
            }
        };

        const handleFinish = () => {
            setGlobalLoading(false);
        };

        const handleError = () => {
            setGlobalLoading(false);
        };

        // Use document event listeners instead of router.on
        document.addEventListener('inertia:start', handleStart);
        document.addEventListener('inertia:progress', handleProgress as EventListener);
        document.addEventListener('inertia:finish', handleFinish);
        document.addEventListener('inertia:error', handleError);

        return () => {
            document.removeEventListener('inertia:start', handleStart);
            document.removeEventListener('inertia:progress', handleProgress as EventListener);
            document.removeEventListener('inertia:finish', handleFinish);
            document.removeEventListener('inertia:error', handleError);

            // Cleanup timeouts on unmount
            if (showTimeoutRef.current) {
                clearTimeout(showTimeoutRef.current);
            }
            if (hideTimeoutRef.current) {
                clearTimeout(hideTimeoutRef.current);
            }
        };
        */

        // Only cleanup timeouts
        return () => {
            if (showTimeoutRef.current) {
                clearTimeout(showTimeoutRef.current);
            }
            if (hideTimeoutRef.current) {
                clearTimeout(hideTimeoutRef.current);
            }
        };
    }, []);

    const value: LoadingContextValue = {
        ...loadingState,
        setGlobalLoading,
        setProgress,
        withLoading,
    };

    return (
        <LoadingContext.Provider value={value}>
            {children}
        </LoadingContext.Provider>
    );
}

export function useGlobalLoading() {
    const context = useContext(LoadingContext);
    if (context === undefined) {
        throw new Error('useGlobalLoading must be used within a LoadingProvider');
    }
    return context;
}
