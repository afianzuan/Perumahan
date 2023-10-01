import * as React from "react"
import { Drawer as DrawerPrimitive } from "vaul"
import { cn } from "@/lib/utils"
import { Maximize2, Minimize2 } from "lucide-react"
import { Button } from "@/components/ui/button"

// Utility functions outside component to avoid re-creation
const lerp = (start: number, end: number, progress: number) => {
    return start + (end - start) * progress
}

const easeOutCubic = (t: number) => {
    return 1 - Math.pow(1 - t, 3)
}

interface EnhancedDrawerProps {
    enableFullscreen?: boolean
    enableSwipeToClose?: boolean
    open?: boolean
    onOpenChange?: (open: boolean) => void
    children?: React.ReactNode
}

function EnhancedDrawer({
    enableSwipeToClose = true,
    ...props
}: EnhancedDrawerProps) {
    return (
        <DrawerPrimitive.Root
            data-slot="drawer"
            dismissible={enableSwipeToClose}
            {...props}
        />
    )
}

function DrawerTrigger({
    ...props
}: React.ComponentProps<typeof DrawerPrimitive.Trigger>) {
    return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />
}

function DrawerPortal({
    ...props
}: React.ComponentProps<typeof DrawerPrimitive.Portal>) {
    return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />
}

function DrawerClose({
    ...props
}: React.ComponentProps<typeof DrawerPrimitive.Close>) {
    return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />
}

function DrawerOverlay({
    className,
    ...props
}: React.ComponentProps<typeof DrawerPrimitive.Overlay>) {
    return (
        <DrawerPrimitive.Overlay
            data-slot="drawer-overlay"
            className={cn(
                "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50",
                className
            )}
            {...props}
        />
    )
}

interface EnhancedDrawerContentProps extends React.ComponentProps<typeof DrawerPrimitive.Content> {
    enableFullscreen?: boolean
    onFullscreenChange?: (isFullscreen: boolean) => void
}

function EnhancedDrawerContent({
    className,
    children,
    enableFullscreen = true,
    onFullscreenChange,
    ...props
}: EnhancedDrawerContentProps) {
    const [isFullscreen, setIsFullscreen] = React.useState(false)
    const [dragStartY, setDragStartY] = React.useState<number | null>(null)
    const [currentY, setCurrentY] = React.useState(0)
    const [dragProgress, setDragProgress] = React.useState(0)
    const [isDragging, setIsDragging] = React.useState(false)
    const contentRef = React.useRef<HTMLDivElement>(null)
    const dragThreshold = 40 // Even more responsive threshold

    const handleFullscreenToggle = () => {
        const newFullscreen = !isFullscreen
        setIsFullscreen(newFullscreen)
        onFullscreenChange?.(newFullscreen)
    }

    const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
        if (!enableFullscreen) return

        const clientY = 'clientY' in e ? e.clientY : e.touches[0].clientY
        setDragStartY(clientY)
        setIsDragging(true)
        e.preventDefault()
        console.log('Drag started at Y:', clientY)
    }

    const handleMouseDown = (e: React.MouseEvent) => {
        handleDragStart(e)
    }

    const handleMouseMove = React.useCallback((e: MouseEvent) => {
        if (dragStartY !== null && enableFullscreen) {
            const deltaY = e.clientY - dragStartY
            setCurrentY(deltaY)
            console.log('Mouse move - deltaY:', deltaY, 'progress will be:', Math.min(1, Math.max(0, -deltaY / dragThreshold)))

            // Calculate smooth progress for upward drag
            if (deltaY < 0) {
                const progress = Math.min(1, Math.max(0, -deltaY / dragThreshold))
                const easedProgress = easeOutCubic(progress)
                setDragProgress(easedProgress)

                // Auto-fullscreen when dragged up beyond threshold
                if (progress >= 1 && !isFullscreen) {
                    setIsFullscreen(true)
                    setDragStartY(null)
                    setCurrentY(0)
                    setDragProgress(0)
                    setIsDragging(false)
                    onFullscreenChange?.(true)
                }
            }
            // Handle downward drag from fullscreen
            else if (deltaY > 0 && isFullscreen) {
                const progress = Math.min(1, Math.max(0, deltaY / dragThreshold))
                const easedProgress = easeOutCubic(progress)
                setDragProgress(1 - easedProgress)

                // Auto-minimize when dragged down beyond threshold
                if (progress >= 1) {
                    setIsFullscreen(false)
                    setDragStartY(null)
                    setCurrentY(0)
                    setDragProgress(0)
                    setIsDragging(false)
                    onFullscreenChange?.(false)
                }
            }
            // Reset progress for normal drag
            else {
                setDragProgress(0)
            }
        }
    }, [dragStartY, isFullscreen, enableFullscreen, onFullscreenChange, dragThreshold])

    const handleMouseUp = React.useCallback(() => {
        if (isDragging) {
            // More responsive completion based on progress
            if (dragProgress > 0.2 && !isFullscreen) {
                // Complete the fullscreen transition
                setIsFullscreen(true)
                onFullscreenChange?.(true)
            } else if (dragProgress < 0.8 && isFullscreen) {
                // Complete the minimize transition
                setIsFullscreen(false)
                onFullscreenChange?.(false)
            }
        }

        setDragStartY(null)
        setCurrentY(0)
        setDragProgress(0)
        setIsDragging(false)
    }, [isDragging, dragProgress, isFullscreen, onFullscreenChange])

    React.useEffect(() => {
        if (dragStartY !== null) {
            document.addEventListener('mousemove', handleMouseMove)
            document.addEventListener('mouseup', handleMouseUp)
            return () => {
                document.removeEventListener('mousemove', handleMouseMove)
                document.removeEventListener('mouseup', handleMouseUp)
            }
        }
    }, [dragStartY, handleMouseMove, handleMouseUp])

    // Touch events for mobile
    const handleTouchStart = (e: React.TouchEvent) => {
        handleDragStart(e)
    }

    const handleTouchMove = React.useCallback((e: TouchEvent) => {
        if (dragStartY !== null && enableFullscreen) {
            e.preventDefault()
            const deltaY = e.touches[0].clientY - dragStartY
            setCurrentY(deltaY)

            // Calculate smooth progress for upward drag
            if (deltaY < 0) {
                const progress = Math.min(1, Math.max(0, -deltaY / dragThreshold))
                const easedProgress = easeOutCubic(progress)
                setDragProgress(easedProgress)

                // Auto-fullscreen when dragged up beyond threshold
                if (progress >= 1 && !isFullscreen) {
                    setIsFullscreen(true)
                    setDragStartY(null)
                    setCurrentY(0)
                    setDragProgress(0)
                    setIsDragging(false)
                    onFullscreenChange?.(true)
                }
            }
            // Handle downward drag from fullscreen
            else if (deltaY > 0 && isFullscreen) {
                const progress = Math.min(1, Math.max(0, deltaY / dragThreshold))
                const easedProgress = easeOutCubic(progress)
                setDragProgress(1 - easedProgress)

                // Auto-minimize when dragged down beyond threshold
                if (progress >= 1) {
                    setIsFullscreen(false)
                    setDragStartY(null)
                    setCurrentY(0)
                    setDragProgress(0)
                    setIsDragging(false)
                    onFullscreenChange?.(false)
                }
            }
            // Reset progress for normal drag
            else {
                setDragProgress(0)
            }
        }
    }, [dragStartY, isFullscreen, enableFullscreen, onFullscreenChange, dragThreshold])

    const handleTouchEnd = React.useCallback(() => {
        if (isDragging) {
            // More responsive completion based on progress
            if (dragProgress > 0.2 && !isFullscreen) {
                // Complete the fullscreen transition
                setIsFullscreen(true)
                onFullscreenChange?.(true)
            } else if (dragProgress < 0.8 && isFullscreen) {
                // Complete the minimize transition
                setIsFullscreen(false)
                onFullscreenChange?.(false)
            }
        }

        setDragStartY(null)
        setCurrentY(0)
        setDragProgress(0)
        setIsDragging(false)
    }, [isDragging, dragProgress, isFullscreen, onFullscreenChange])

    React.useEffect(() => {
        if (dragStartY !== null) {
            document.addEventListener('touchmove', handleTouchMove, { passive: false })
            document.addEventListener('touchend', handleTouchEnd)
            return () => {
                document.removeEventListener('touchmove', handleTouchMove)
                document.removeEventListener('touchend', handleTouchEnd)
            }
        }
    }, [dragStartY, handleTouchMove, handleTouchEnd])

    const contentClassName = cn(
        "group/drawer-content bg-background fixed z-50 flex flex-col",
        isDragging ? "transition-none" : "transition-all duration-300 ease-out",
        isFullscreen && !isDragging
            ? "inset-0 h-screen max-h-none rounded-none border-0"
            : "inset-x-0 bottom-0 mt-24 max-h-[80vh] rounded-t-lg border-t",
        className
    )

    // Calculate smooth interpolated styles during drag
    const getInterpolatedStyle = () => {
        if (!isDragging || dragProgress === 0) {
            return currentY !== 0 ? {
                transform: `translateY(${Math.max(0, currentY)}px)`
            } : undefined
        }

        // Smooth interpolation during drag
        const progress = dragProgress

        // Height interpolation
        const startHeight = window.innerHeight * 0.8 // 80vh
        const endHeight = window.innerHeight
        const currentHeight = lerp(startHeight, endHeight, progress)

        // Border radius interpolation
        const borderRadius = lerp(12, 0, progress) // from 12px to 0px

        // Bottom position interpolation
        const bottomPosition = lerp(0, -24, progress) // from 0 to -24 (compensate for mt-24)

        return {
            height: `${currentHeight}px`,
            maxHeight: `${currentHeight}px`,
            borderTopLeftRadius: `${borderRadius}px`,
            borderTopRightRadius: `${borderRadius}px`,
            bottom: `${bottomPosition}px`,
            transform: currentY !== 0 ? `translateY(${Math.max(0, currentY)}px)` : undefined
        }
    }

    const contentStyle = getInterpolatedStyle()

    return (
        <DrawerPortal data-slot="drawer-portal">
            <DrawerOverlay />
            <DrawerPrimitive.Content
                ref={contentRef}
                data-slot="drawer-content"
                className={contentClassName}
                style={contentStyle}
                {...props}
            >
                {/* Drag Handle */}
                <div
                    className={cn(
                        "relative flex items-center justify-center py-4 px-4 group select-none",
                        !isFullscreen && "cursor-grab active:cursor-grabbing",
                        isDragging && "cursor-grabbing"
                    )}
                    title={!isFullscreen ? "Seret ke atas untuk fullscreen" : "Seret ke bawah untuk minimize"}
                    onMouseDown={handleMouseDown}
                    onTouchStart={handleTouchStart}
                    style={{ touchAction: 'none' }}
                >
                    <div className={cn(
                        "bg-muted h-1.5 w-12 rounded-full transition-all duration-200",
                        !isFullscreen && "hover:w-16 hover:h-2 group-hover:bg-muted-foreground/50",
                        isDragging && "w-16 h-2 bg-muted-foreground/70",
                        dragProgress > 0 && `opacity-${Math.round((1 - dragProgress) * 100)}`
                    )}
                        style={isDragging ? {
                            transform: `scaleX(${1 + dragProgress * 0.5})`,
                            backgroundColor: `hsl(var(--muted-foreground) / ${0.3 + dragProgress * 0.4})`
                        } : undefined}
                    />

                    {/* Progress indicator */}
                    {isDragging && dragProgress > 0 && (
                        <div
                            className="absolute inset-x-0 h-0.5 bg-primary rounded-full transition-all duration-100"
                            style={{
                                width: `${12 + dragProgress * 52}px`,
                                opacity: dragProgress
                            }}
                        />
                    )}

                    {/* Fullscreen Toggle Button */}
                    {enableFullscreen && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className={cn(
                                "absolute right-2 h-6 w-6 p-0 opacity-70 hover:opacity-100 transition-opacity",
                                isDragging && "opacity-30"
                            )}
                            onClick={handleFullscreenToggle}
                            title={isFullscreen ? "Minimize" : "Fullscreen"}
                            disabled={isDragging}
                        >
                            {isFullscreen ? (
                                <Minimize2 className="h-3 w-3" />
                            ) : (
                                <Maximize2 className="h-3 w-3" />
                            )}
                        </Button>
                    )}
                </div>

                {/* Content */}
                <div className={cn(
                    "flex-1 overflow-hidden",
                    isFullscreen ? "pb-4" : ""
                )}>
                    {children}
                </div>
            </DrawerPrimitive.Content>
        </DrawerPortal>
    )
}

function DrawerHeader({
    className,
    ...props
}: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="drawer-header"
            className={cn(
                "flex flex-col gap-0.5 p-4 text-center md:gap-1.5 md:text-left",
                className
            )}
            {...props}
        />
    )
}

function DrawerFooter({
    className,
    ...props
}: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="drawer-footer"
            className={cn("mt-auto flex flex-col gap-2 p-4", className)}
            {...props}
        />
    )
}

function DrawerTitle({
    className,
    ...props
}: React.ComponentProps<typeof DrawerPrimitive.Title>) {
    return (
        <DrawerPrimitive.Title
            data-slot="drawer-title"
            className={cn("text-foreground font-semibold", className)}
            {...props}
        />
    )
}

function DrawerDescription({
    className,
    ...props
}: React.ComponentProps<typeof DrawerPrimitive.Description>) {
    return (
        <DrawerPrimitive.Description
            data-slot="drawer-description"
            className={cn("text-muted-foreground text-sm", className)}
            {...props}
        />
    )
}

// Compatibility exports
const Drawer = EnhancedDrawer
const DrawerContent = EnhancedDrawerContent

export {
    Drawer,
    DrawerPortal,
    DrawerOverlay,
    DrawerTrigger,
    DrawerClose,
    DrawerContent,
    DrawerHeader,
    DrawerFooter,
    DrawerTitle,
    DrawerDescription,
    EnhancedDrawer,
    EnhancedDrawerContent,
}
