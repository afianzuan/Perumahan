import * as React from "react"
import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Download, Upload, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import type { FilterOption, ToolbarAction, ToolbarFilter } from "@/types/data-table"

interface DataTableToolbarProps {
    searchValue?: string
    onSearchChange?: (value: string) => void
    searchPlaceholder?: string
    filters?: ToolbarFilter[]
    actions?: ToolbarAction[]
    className?: string
}

export function DataTableToolbar({
    filters = [],
    actions = [],
    className,
}: DataTableToolbarProps) {
    return (
        <div className={cn("flex flex-col sm:flex-row w-full items-start sm:items-center justify-between gap-4 py-4", className)}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 flex-1 w-full sm:w-auto">
                {/* Filters */}
                {filters.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                        {filters.map((filter) => {
                            // Ensure we never use empty string as value
                            const safeValue = filter.value && filter.value.trim() !== "" ? filter.value : "all"

                            return (
                                <Select
                                    key={filter.key}
                                    value={safeValue}
                                    onValueChange={(value) => {
                                        // Handle clear selection
                                        if (value === "all") {
                                            filter.onChange?.("")
                                        } else {
                                            filter.onChange?.(value)
                                        }
                                    }}
                                >
                                    <SelectTrigger className="w-full sm:w-[150px] md:w-[160px] min-w-[120px]">
                                        <SelectValue placeholder={filter.label} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua {filter.label}</SelectItem>
                                        {filter.options.map((option) => (
                                            <SelectItem
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )
                        })}
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-start sm:justify-end">
                {actions.map((action) => {
                    const IconComponent = action.icon
                    return (
                        <Button
                            key={action.key}
                            variant={action.variant || "outline"}
                            onClick={action.onClick}
                            size="sm"
                            className="flex-1 sm:flex-initial min-w-0"
                        >
                            {IconComponent && <IconComponent className="mr-1 sm:mr-2 h-4 w-4 flex-shrink-0" />}
                            <span className="truncate">{action.label}</span>
                        </Button>
                    )
                })}
            </div>
        </div>
    )
}

// Predefined common actions
export const commonActions = {
    create: (onClick: () => void): ToolbarAction => ({
        key: "create",
        label: "Tambah",
        icon: Plus,
        variant: "default" as const,
        onClick,
    }),
    export: (onClick: () => void): ToolbarAction => ({
        key: "export",
        label: "Export",
        icon: Download,
        variant: "outline" as const,
        onClick,
    }),
    import: (onClick: () => void): ToolbarAction => ({
        key: "import",
        label: "Import",
        icon: Upload,
        variant: "outline" as const,
        onClick,
    }),
}

// Predefined common filters
export const commonFilters = {
    status: (options: FilterOption[], value?: string, onChange?: (value: string) => void): ToolbarFilter => ({
        key: "status",
        label: "Status",
        options: options.filter(opt => opt.value && opt.value.trim() !== ""),
        value: value && value.trim() !== "" ? value : undefined,
        onChange,
    }),
    gender: (value?: string, onChange?: (value: string) => void): ToolbarFilter => ({
        key: "jenis_kelamin",
        label: "Jenis Kelamin",
        options: [
            { value: "L", label: "Laki-laki" },
            { value: "P", label: "Perempuan" },
        ].filter(opt => opt.value && opt.value.trim() !== ""),
        value: value && value.trim() !== "" ? value : undefined,
        onChange,
    }),
    select: (label: string, options: FilterOption[], value?: string, onChange?: (value: string) => void): ToolbarFilter => ({
        key: label.toLowerCase().replace(/\s+/g, '_'),
        label,
        options: (options || []).filter(opt => opt.value && opt.value.trim() !== ""),
        value: value && value.trim() !== "" ? value : undefined,
        onChange,
    }),
}
