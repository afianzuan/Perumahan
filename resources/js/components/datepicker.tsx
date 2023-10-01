"use client"

import * as React from "react"
import { CalendarIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"

function formatDate(date: Date | undefined) {
    if (!date) {
        return ""
    }

    return date.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    })
}

function formatDateForInput(date: Date | undefined) {
    if (!date) {
        return ""
    }

    return date.toISOString().split('T')[0]
}

function isValidDate(date: Date | undefined) {
    if (!date) {
        return false
    }
    return !isNaN(date.getTime())
}

interface DatePickerProps {
    id?: string
    value?: string
    onChange?: (value: string) => void
    placeholder?: string
    disabled?: boolean
    className?: string
    required?: boolean
}

export function DatePicker({
    id,
    value = "",
    onChange,
    placeholder = "Pilih tanggal",
    disabled = false,
    className = "",
    required = false
}: DatePickerProps) {
    const [open, setOpen] = React.useState(false)
    const [date, setDate] = React.useState<Date | undefined>(
        value ? new Date(value) : undefined
    )
    const [month, setMonth] = React.useState<Date | undefined>(date)
    const [displayValue, setDisplayValue] = React.useState(
        value ? formatDate(new Date(value)) : ""
    )

    // Update internal state when external value changes
    React.useEffect(() => {
        if (value) {
            const newDate = new Date(value)
            if (isValidDate(newDate)) {
                setDate(newDate)
                setMonth(newDate)
                setDisplayValue(formatDate(newDate))
            }
        } else {
            setDate(undefined)
            setDisplayValue("")
        }
    }, [value])

    const handleDateSelect = (selectedDate: Date | undefined) => {
        setDate(selectedDate)
        if (selectedDate && isValidDate(selectedDate)) {
            const formattedValue = formatDateForInput(selectedDate)
            setDisplayValue(formatDate(selectedDate))
            onChange?.(formattedValue)
        } else {
            setDisplayValue("")
            onChange?.("")
        }
        setOpen(false)
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const inputValue = e.target.value
        setDisplayValue(inputValue)

        // Try to parse the input as a date
        const parsedDate = new Date(inputValue)
        if (isValidDate(parsedDate)) {
            setDate(parsedDate)
            setMonth(parsedDate)
            onChange?.(formatDateForInput(parsedDate))
        }
    }

    return (
        <div className={`relative flex gap-2 ${className}`}>
            <Input
                id={id}
                value={displayValue}
                placeholder={placeholder}
                className="bg-background pr-10"
                disabled={disabled}
                required={required}
                readOnly={true}
                onClick={() => setOpen(true)}
                onChange={handleInputChange}
                onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                        e.preventDefault()
                        setOpen(true)
                    }
                }}
            />
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        type="button"
                        variant="ghost"
                        disabled={disabled}
                        className="absolute top-1/2 right-2 size-6 -translate-y-1/2"
                    >
                        <CalendarIcon className="size-3.5" />
                        <span className="sr-only">Pilih tanggal</span>
                    </Button>
                </PopoverTrigger>
                <PopoverContent
                    className="w-auto overflow-hidden p-0"
                    align="end"
                    alignOffset={-8}
                    sideOffset={10}
                >
                    <Calendar
                        mode="single"
                        selected={date}
                        captionLayout="dropdown"
                        month={month}
                        onMonthChange={setMonth}
                        onSelect={handleDateSelect}
                        disabled={disabled}
                        initialFocus
                    />
                </PopoverContent>
            </Popover>
        </div>
    )
}
