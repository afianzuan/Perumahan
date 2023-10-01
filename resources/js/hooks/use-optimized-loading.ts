import { useGlobalLoading } from '@/contexts/loading-context';

interface OptimizedLoadingOptions {
    /** Delay sebelum menampilkan loading overlay (default: 200ms) */
    showDelay?: number;
    /** Durasi minimum loading ditampilkan (default: 500ms) */
    minDuration?: number;
    /** Paksa tampilkan loading tanpa delay */
    forceShow?: boolean;
    /** Message yang ditampilkan */
    message?: string;
}

/**
 * Hook untuk loading yang dioptimalkan
 * Menggunakan delay dan minimum duration untuk menghindari flashing
 */
export function useOptimizedLoading() {
    const { withLoading, setGlobalLoading } = useGlobalLoading();

    /**
     * Untuk operasi cepat (< 200ms) - tidak akan tampil loading
     */
    const withQuickLoading = async <T>(
        promise: Promise<T>,
        message = 'Memproses...'
    ): Promise<T> => {
        return withLoading(promise, message, { showDelay: 200 });
    };

    /**
     * Untuk operasi normal (200ms - 1s) - tampil dengan delay
     */
    const withNormalLoading = async <T>(
        promise: Promise<T>,
        message = 'Memproses data...'
    ): Promise<T> => {
        return withLoading(promise, message, { showDelay: 300, minDuration: 500 });
    };

    /**
     * Untuk operasi berat (> 1s) - tampil langsung
     */
    const withHeavyLoading = async <T>(
        promise: Promise<T>,
        message = 'Memproses data berat...'
    ): Promise<T> => {
        return withLoading(promise, message, {
            forceShow: true,
            minDuration: 1000
        });
    };

    /**
     * Untuk upload file - tampil langsung dengan progress
     */
    const withUploadLoading = async <T>(
        promise: Promise<T>,
        message = 'Mengupload file...'
    ): Promise<T> => {
        return withLoading(promise, message, {
            forceShow: true,
            minDuration: 800
        });
    };

    /**
     * Untuk export/import - tampil langsung
     */
    const withExportLoading = async <T>(
        promise: Promise<T>,
        message = 'Mengekspor data...'
    ): Promise<T> => {
        return withLoading(promise, message, {
            forceShow: true,
            minDuration: 1000
        });
    };

    /**
     * Loading manual dengan opsi kustom
     */
    const startLoading = (options: OptimizedLoadingOptions = {}) => {
        const {
            message = 'Memproses...',
            showDelay = 200,
            minDuration = 500,
            forceShow = false
        } = options;

        setGlobalLoading(true, message, { showDelay, minDuration, forceShow });
    };

    const stopLoading = () => {
        setGlobalLoading(false);
    };

    return {
        withQuickLoading,
        withNormalLoading,
        withHeavyLoading,
        withUploadLoading,
        withExportLoading,
        startLoading,
        stopLoading,
    };
}
