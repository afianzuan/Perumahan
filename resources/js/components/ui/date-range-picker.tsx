import * as React from "react"
import { format } from "date-fns"
import { id as idLocale } from "date-fns/locale"
import { Calendar as CalendarIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"

export interface DateRange {
    from?: Date
    to?: Date
}

interface DateRangePickerProps {
    id?: string
    range: DateRange
    onRangeChange: (range: DateRange) => void
    placeholder?: string
    disabled?: boolean
    className?: string
}

export function DateRangePicker({
    id,
    range,
    onRangeChange,
    placeholder = "Pilih rentang tanggal",
    disabled = false,
    className,
}: DateRangePickerProps) {
    const [open, setOpen] = React.useState(false)

    const displayValue = React.useMemo(() => {
        if (range.from && range.to) {
            return `${format(range.from, "dd MMM yyyy", { locale: idLocale })} - ${format(range.to, "dd MMM yyyy", { locale: idLocale })}`
        }
        if (range.from) {
            return format(range.from, "dd MMM yyyy", { locale: idLocale })
        }
        return placeholder
    }, [range, placeholder])

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    id={id}
                    variant="outline"
                    className={cn(
                        "w-full justify-start text-left font-normal",
                        (!range.from || !range.to) && "text-muted-foreground",
                        className,
                    )}
                    disabled={disabled}
                >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {displayValue}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                    initialFocus
                    mode="range"
                    numberOfMonths={2}
                    selected={range}
                    onSelect={(r) => onRangeChange(r ?? { from: undefined, to: undefined })}
                    locale={idLocale}
                />
            </PopoverContent>
        </Popover>
    )
}

