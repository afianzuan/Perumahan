import * as React from "react"
import { router } from "@inertiajs/react"
import { Button } from "@/components/ui/button"
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
} from "@/components/ui/enhanced-drawer"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import {
    Eye,
    EyeOff,
    RefreshCw,
    Info,
    Mail,
    Shield
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface ResetPasswordDrawerProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    wargaId: number | null
    wargaName: string
    userEmail?: string
    onSuccess?: () => void
}

export function ResetPasswordDrawer({
    open,
    onOpenChange,
    wargaId,
    wargaName,
    userEmail = '',
    onSuccess
}: ResetPasswordDrawerProps) {
    const [password, setPassword] = React.useState('')
    const [showPassword, setShowPassword] = React.useState(false)
    const [sendEmailNotification, setSendEmailNotification] = React.useState(true)
    const [isSubmitting, setIsSubmitting] = React.useState(false)
    const [isFullscreen, setIsFullscreen] = React.useState(false)

    // Reset form when drawer closes
    React.useEffect(() => {
        if (!open) {
            setPassword('')
            setShowPassword(false)
            setSendEmailNotification(true)
        }
    }, [open])

    const generatePassword = () => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*'
        let password = ''

        // Ensure at least one uppercase, one lowercase, one number, and one special char
        password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)]
        password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]
        password += '0123456789'[Math.floor(Math.random() * 10)]
        password += '!@#$%^&*'[Math.floor(Math.random() * 8)]

        // Fill the rest randomly
        for (let i = 4; i < 12; i++) {
            password += chars[Math.floor(Math.random() * chars.length)]
        }

        // Shuffle the password
        password = password.split('').sort(() => Math.random() - 0.5).join('')

        setPassword(password)
    }

    const validateForm = () => {
        if (!password.trim()) {
            toast.error("Password harus diisi")
            return false
        }

        if (password.length < 6) {
            toast.error("Password minimal 6 karakter")
            return false
        }

        return true
    }

    const handleSubmit = () => {
        if (!validateForm() || !wargaId) return

        setIsSubmitting(true)

        router.patch(route("admin.warga.reset-password", wargaId), {
            password: password,
            send_email: sendEmailNotification
        }, {
            onSuccess: () => {
                onOpenChange(false)
                toast.success("Password berhasil direset")
                if (onSuccess) {
                    onSuccess()
                }
            },
            onError: (errors) => {
                console.error('Reset password errors:', errors)
                if (errors.password) {
                    toast.error(Array.isArray(errors.password) ? errors.password[0] : errors.password)
                } else {
                    toast.error("Gagal mereset password")
                }
            },
            onFinish: () => {
                setIsSubmitting(false)
            }
        })
    }

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <DrawerContent
                enableFullscreen={true}
                onFullscreenChange={setIsFullscreen}
            >
                <div className={cn("mx-auto w-full", isFullscreen ? "max-w-2xl" : "max-w-sm")}>
                    <DrawerHeader>
                        <DrawerTitle className="flex items-center">
                            <Shield className="w-5 h-5 mr-2" />
                            Reset Password
                        </DrawerTitle>
                        <DrawerDescription>
                            Reset password untuk akun {wargaName}
                        </DrawerDescription>
                    </DrawerHeader>

                    <div className={cn("p-4 pb-0 space-y-4", isFullscreen && "px-6 max-h-[calc(100vh-12rem)] overflow-y-auto")}>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="new-password">Password Baru</Label>
                                <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={generatePassword}
                                                disabled={isSubmitting}
                                                className="h-6 px-2 text-xs"
                                            >
                                                <RefreshCw className="w-3 h-3 mr-1" />
                                                Generate
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>Generate password acak yang aman</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            </div>
                            <div className="relative">
                                <Input
                                    id="new-password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Masukkan password baru"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    disabled={isSubmitting}
                                    className="pr-10"
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setShowPassword(!showPassword)}
                                    disabled={isSubmitting}
                                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                >
                                    {showPassword ? (
                                        <EyeOff className="w-4 h-4 text-muted-foreground" />
                                    ) : (
                                        <Eye className="w-4 h-4 text-muted-foreground" />
                                    )}
                                </Button>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Password minimal 6 karakter
                            </p>
                        </div>

                        {userEmail && (
                            <>
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="send-email-reset"
                                        checked={sendEmailNotification}
                                        onCheckedChange={(checked) => setSendEmailNotification(checked as boolean)}
                                        disabled={isSubmitting}
                                    />
                                    <div className="flex items-center space-x-1">
                                        <Label
                                            htmlFor="send-email-reset"
                                            className="text-sm font-normal cursor-pointer"
                                        >
                                            Kirim password baru ke email
                                        </Label>
                                        <TooltipProvider>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Info className="w-3 h-3 text-muted-foreground" />
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    <p>Email berisi password baru dan panduan keamanan</p>
                                                </TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                    </div>
                                </div>

                                {sendEmailNotification && (
                                    <div className="flex items-center space-x-2 p-3 bg-blue-50 border border-blue-200 rounded-md">
                                        <Mail className="w-4 h-4 text-blue-600" />
                                        <p className="text-xs text-blue-700">
                                            Password baru akan dikirim ke {userEmail}
                                        </p>
                                    </div>
                                )}
                            </>
                        )}

                        <div className="p-3 bg-amber-50 border border-amber-200 rounded-md">
                            <div className="flex items-start space-x-2">
                                <Info className="w-4 h-4 text-amber-600 mt-0.5" />
                                <div className="text-xs text-amber-700">
                                    <p className="font-medium mb-1">Perhatian:</p>
                                    <ul className="space-y-1 list-disc list-inside">
                                        <li>Password lama akan diganti dengan yang baru</li>
                                        <li>User harus menggunakan password baru untuk login</li>
                                        <li>Sarankan user untuk mengganti password setelah login</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>

                    <DrawerFooter>
                        <Button
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                                    Mereset Password...
                                </>
                            ) : (
                                'Reset Password'
                            )}
                        </Button>
                        <DrawerClose asChild>
                            <Button variant="outline" disabled={isSubmitting}>
                                Batal
                            </Button>
                        </DrawerClose>
                    </DrawerFooter>
                </div>
            </DrawerContent>
        </Drawer>
    )
}
