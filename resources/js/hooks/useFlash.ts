import { useEffect } from 'react'
import { usePage } from '@inertiajs/react'
import { showToast } from '@/lib/toast-utils'

interface FlashMessages {
    success?: string
    error?: string
    warning?: string
    info?: string
}

export function useFlash() {
    const page = usePage()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const flash = (page.props as any).flash as FlashMessages | undefined

    useEffect(() => {
        if (flash?.success) {
            showToast.success('Berhasil!', flash.success)
        }

        if (flash?.error) {
            showToast.error('Error!', flash.error)
        }

        if (flash?.warning) {
            showToast.warning('Peringatan!', flash.warning)
        }

        if (flash?.info) {
            showToast.info('Informasi', flash.info)
        }
    }, [flash])

    return flash
}
