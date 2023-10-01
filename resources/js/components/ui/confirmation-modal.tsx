import * as React from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertTriangle, Info, CheckCircle } from "lucide-react"

interface ConfirmationModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    title: string
    description: string
    confirmText?: string
    cancelText?: string
    variant?: "default" | "destructive" | "success" | "warning"
    onConfirm: () => void
    onCancel?: () => void
    requireTextInput?: {
        label: string
        placeholder?: string
        expectedValue?: string
        value: string
        onChange: (value: string) => void
    }
    loading?: boolean
}

export function ConfirmationModal({
    open,
    onOpenChange,
    title,
    description,
    confirmText = "Konfirmasi",
    cancelText = "Batal",
    variant = "default",
    onConfirm,
    onCancel,
    requireTextInput,
    loading = false
}: ConfirmationModalProps) {
    const handleConfirm = () => {
        if (requireTextInput?.expectedValue && requireTextInput.value !== requireTextInput.expectedValue) {
            return
        }
        onConfirm()
    }

    const handleCancel = () => {
        if (onCancel) {
            onCancel()
        } else {
            onOpenChange(false)
        }
    }

    const getIcon = () => {
        switch (variant) {
            case "destructive":
                return <AlertTriangle className="h-6 w-6 text-red-600" />
            case "warning":
                return <AlertTriangle className="h-6 w-6 text-yellow-600" />
            case "success":
                return <CheckCircle className="h-6 w-6 text-green-600" />
            default:
                return <Info className="h-6 w-6 text-blue-600" />
        }
    }

    const getConfirmButtonVariant = () => {
        switch (variant) {
            case "destructive":
                return "destructive"
            case "success":
                return "default"
            default:
                return "default"
        }
    }

    const isConfirmDisabled = () => {
        if (loading) return true
        if (requireTextInput?.expectedValue) {
            return requireTextInput.value !== requireTextInput.expectedValue
        }
        return false
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <div className="flex items-center space-x-2">
                        {getIcon()}
                        <DialogTitle>{title}</DialogTitle>
                    </div>
                    <DialogDescription className="text-left">
                        {description}
                    </DialogDescription>
                </DialogHeader>

                {requireTextInput && (
                    <div className="space-y-2">
                        <Label htmlFor="confirmation-input">
                            {requireTextInput.label}
                        </Label>
                        <Input
                            id="confirmation-input"
                            placeholder={requireTextInput.placeholder}
                            value={requireTextInput.value}
                            onChange={(e) => requireTextInput.onChange(e.target.value)}
                            disabled={loading}
                        />
                        {requireTextInput.expectedValue && (
                            <p className="text-xs text-muted-foreground">
                                Ketik "{requireTextInput.expectedValue}" untuk melanjutkan
                            </p>
                        )}
                    </div>
                )}

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={handleCancel}
                        disabled={loading}
                    >
                        {cancelText}
                    </Button>
                    <Button
                        variant={getConfirmButtonVariant()}
                        onClick={handleConfirm}
                        disabled={isConfirmDisabled()}
                    >
                        {loading ? "Memproses..." : confirmText}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
