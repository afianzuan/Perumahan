import { Table, Row, Cell, Column } from "@tanstack/react-table"

// Table types untuk menghindari penggunaan any
export interface DataTableProps<TData> {
    table: Table<TData>
}

export interface DataTableRowProps<TData> {
    row: Row<TData>
}

export interface DataTableCellProps<TData> {
    cell: Cell<TData, unknown>
}

export interface DataTableColumnProps<TData> {
    column: Column<TData, unknown>
}

// Filter option untuk toolbar
export interface FilterOption {
    value: string
    label: string
}

// Toolbar action type
export interface ToolbarAction {
    key: string
    label: string
    icon?: React.ComponentType<{ className?: string }>
    variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
    onClick?: () => void
}

// Toolbar filter type
export interface ToolbarFilter {
    key: string
    label: string
    options: FilterOption[]
    value?: string
    onChange?: (value: string) => void
}
