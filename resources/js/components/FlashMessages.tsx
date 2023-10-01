import { useFlash } from '@/hooks/useFlash'

export function FlashMessages() {
    useFlash() // This will automatically show toasts when flash messages are present
    return null // This component doesn't render anything visible
}
