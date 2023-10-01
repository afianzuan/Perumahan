import * as React from "react"
import { router } from "@inertiajs/react"
import { Button } from "@/components/ui/button"
import { Download, Loader2 } from "lucide-react"
import { toast } from "sonner"

interface DownloadTriggerProps {
    url: string
    method?: 'GET' | 'POST'
    data?: Record<string, string | number | boolean>
    children?: React.ReactNode
    className?: string
    variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
    size?: "default" | "sm" | "lg" | "icon"
    disabled?: boolean
    onSuccess?: () => void
    onError?: (error: string) => void
    loadingText?: string
}

export function DownloadTrigger({
    url,
    method = 'GET',
    data = {},
    children,
    className,
    variant = "outline",
    size = "default",
    disabled = false,
    onSuccess,
    onError,
    loadingText = "Mengunduh..."
}: DownloadTriggerProps) {
    const [isDownloading, setIsDownloading] = React.useState(false)

    const handleDownload = async () => {
        if (isDownloading || disabled) return

        setIsDownloading(true)

        try {
            if (method === 'GET') {
                // Create a hidden form for GET requests
                const form = document.createElement('form')
                form.method = 'GET'
                form.action = url
                form.style.display = 'none'

                // Add data as query parameters
                Object.entries(data).forEach(([key, value]) => {
                    if (value !== undefined && value !== null) {
                        const input = document.createElement('input')
                        input.type = 'hidden'
                        input.name = key
                        input.value = String(value)
                        form.appendChild(input)
                    }
                })

                document.body.appendChild(form)
                form.submit()
                document.body.removeChild(form)

                // Show success after a brief delay
                setTimeout(() => {
                    toast.success("Download dimulai")
                    onSuccess?.()
                }, 100)
            } else {
                // Use Inertia for POST requests
                router.post(url, data, {
                    onSuccess: () => {
                        toast.success("Download berhasil")
                        onSuccess?.()
                    },
                    onError: (errors) => {
                        const errorMessage = typeof errors === 'string'
                            ? errors
                            : Object.values(errors).flat().join(', ') || 'Gagal mengunduh file'
                        toast.error(errorMessage)
                        onError?.(errorMessage)
                    }
                })
            }
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Gagal mengunduh file'
            console.error('Download error:', error)
            toast.error(errorMessage)
            onError?.(errorMessage)
        } finally {
            setIsDownloading(false)
        }
    }

    return (
        <Button
            variant={variant}
            size={size}
            className={className}
            onClick={handleDownload}
            disabled={disabled || isDownloading}
        >
            {isDownloading ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {loadingText}
                </>
            ) : (
                children || (
                    <>
                        <Download className="mr-2 h-4 w-4" />
                        Download
                    </>
                )
            )}
        </Button>
    )
}

// Hook for programmatic downloads
export function useDownload() {
    const [isDownloading, setIsDownloading] = React.useState(false)

    const triggerDownload = React.useCallback(async ({
        url,
        method = 'GET',
        data = {},
        onSuccess,
        onError
    }: {
        url: string
        method?: 'GET' | 'POST'
        data?: Record<string, string | number | boolean>
        onSuccess?: () => void
        onError?: (error: string) => void
    }) => {
        if (isDownloading) return

        setIsDownloading(true)

        try {
            if (method === 'GET') {
                const form = document.createElement('form')
                form.method = 'GET'
                form.action = url
                form.style.display = 'none'

                Object.entries(data).forEach(([key, value]) => {
                    if (value !== undefined && value !== null) {
                        const input = document.createElement('input')
                        input.type = 'hidden'
                        input.name = key
                        input.value = String(value)
                        form.appendChild(input)
                    }
                })

                document.body.appendChild(form)
                form.submit()
                document.body.removeChild(form)

                setTimeout(() => {
                    toast.success("Download dimulai")
                    onSuccess?.()
                }, 100)
            } else {
                router.post(url, data, {
                    onSuccess: () => {
                        toast.success("Download berhasil")
                        onSuccess?.()
                    },
                    onError: (errors) => {
                        const errorMessage = typeof errors === 'string'
                            ? errors
                            : Object.values(errors).flat().join(', ') || 'Gagal mengunduh file'
                        toast.error(errorMessage)
                        onError?.(errorMessage)
                    }
                })
            }
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Gagal mengunduh file'
            console.error('Download error:', error)
            toast.error(errorMessage)
            onError?.(errorMessage)
        } finally {
            setIsDownloading(false)
        }
    }, [isDownloading])

    return { triggerDownload, isDownloading }
}
