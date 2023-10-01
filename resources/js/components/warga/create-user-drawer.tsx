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
    Mail
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface CreateUserDrawerProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    wargaId: number
    wargaName: string
    onSuccess?: () => void
}

export function CreateUserDrawer({
    open,
    onOpenChange,
    wargaId,
    wargaName,
    onSuccess
}: CreateUserDrawerProps) {
    const [form, setForm] = React.useState({
        email: '',
        name: wargaName,
        password: ''
    })
    const [showPassword, setShowPassword] = React.useState(false)
    const [sendEmailNotification, setSendEmailNotification] = React.useState(true)
    const [isSubmitting, setIsSubmitting] = React.useState(false)
    const [isFullscreen, setIsFullscreen] = React.useState(false)

    // Update form name when wargaName changes
    React.useEffect(() => {
        setForm(prev => ({
            ...prev,
            name: wargaName
        }))
    }, [wargaName])

    // Reset form when drawer closes
    React.useEffect(() => {
        if (!open) {
            setForm({
                email: '',
                name: wargaName,
                password: ''
            })
            setShowPassword(false)
            setSendEmailNotification(true)
        }
    }, [open, wargaName])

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

        setForm(prev => ({
            ...prev,
            password
        }))
    }

    const validateForm = () => {
        if (!form.email.trim()) {
            toast.error("Email harus diisi")
            return false
        }

        if (!form.name.trim()) {
            toast.error("Nama harus diisi")
            return false
        }

        if (!form.password.trim()) {
            toast.error("Password harus diisi")
            return false
        }

        if (form.password.length < 6) {
            toast.error("Password minimal 6 karakter")
            return false
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(form.email)) {
            toast.error("Format email tidak valid")
            return false
        }

        return true
    }

    const handleSubmit = () => {
        if (!validateForm()) return

        setIsSubmitting(true)

        router.post(route("admin.warga.create-user", wargaId), {
            email: form.email.trim(),
            name: form.name.trim(),
            password: form.password,
            send_email: sendEmailNotification
        }, {
            onSuccess: () => {
                onOpenChange(false)
                toast.success("Akun user berhasil dibuat")
                if (onSuccess) {
                    onSuccess()
                }
            },
            onError: (errors) => {
                console.error('Create user errors:', errors)
                if (errors.email) {
                    toast.error(Array.isArray(errors.email) ? errors.email[0] : errors.email)
                } else if (errors.password) {
                    toast.error(Array.isArray(errors.password) ? errors.password[0] : errors.password)
                } else {
                    toast.error("Gagal membuat akun user")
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
                        <DrawerTitle>Buat Akun User</DrawerTitle>
                        <DrawerDescription>
                            Buat akun user untuk warga {wargaName}
                        </DrawerDescription>
                    </DrawerHeader>

                    <div className={cn("p-4 pb-0 space-y-4", isFullscreen && "px-6 max-h-[calc(100vh-12rem)] overflow-y-auto")}>
                        <div className="space-y-2">
                            <Label htmlFor="user-name">Nama</Label>
                            <Input
                                id="user-name"
                                placeholder="Masukkan nama"
                                value={form.name}
                                onChange={(e) => setForm(prev => ({
                                    ...prev,
                                    name: e.target.value
                                }))}
                                disabled={isSubmitting}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="user-email">Email</Label>
                            <Input
                                id="user-email"
                                type="email"
                                placeholder="Masukkan email"
                                value={form.email}
                                onChange={(e) => setForm(prev => ({
                                    ...prev,
                                    email: e.target.value
                                }))}
                                disabled={isSubmitting}
                            />
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="user-password">Password</Label>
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
                                    id="user-password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Masukkan password"
                                    value={form.password}
                                    onChange={(e) => setForm(prev => ({
                                        ...prev,
                                        password: e.target.value
                                    }))}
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

                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="send-email"
                                checked={sendEmailNotification}
                                onCheckedChange={(checked) => setSendEmailNotification(checked === true)}
                                disabled={isSubmitting}
                            />
                            <div className="flex items-center space-x-1">
                                <Label
                                    htmlFor="send-email"
                                    className="text-sm font-normal cursor-pointer"
                                >
                                    Kirim detail akun ke email
                                </Label>
                                <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Info className="w-3 h-3 text-muted-foreground" />
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>Email berisi username, password, dan panduan login</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            </div>
                        </div>

                        {sendEmailNotification && (
                            <div className="flex items-center space-x-2 p-3 bg-blue-50 border border-blue-200 rounded-md">
                                <Mail className="w-4 h-4 text-blue-600" />
                                <p className="text-xs text-blue-700">
                                    Detail akun akan dikirim ke email {form.email || 'yang dimasukkan'}
                                </p>
                            </div>
                        )}
                    </div>

                    <DrawerFooter>
                        <Button
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                                    Membuat Akun...
                                </>
                            ) : (
                                'Buat Akun'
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
