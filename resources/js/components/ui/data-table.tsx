import * as React from "react"
import {
    ColumnDef,
    ColumnFiltersState,
    SortingState,
    VisibilityState,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table"
import { ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react"
import { debounce } from "lodash"

import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

interface PaginationMeta {
    current_page: number
    total: number
    per_page: number
    last_page: number
    from: number
    to: number
    prev_page_url: string | null
    next_page_url: string | null
}

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[]
    data: TData[]
    searchPlaceholder?: string
    onRowSelect?: (selectedRows: TData[]) => void
    pagination?: PaginationMeta
    sortBy?: string
    sortOrder?: string
    searchValue?: string
    onSearchChange?: (value: string) => void
    onSortChange?: (sortBy: string, sortOrder: string) => void
    onPageChange?: (page: number) => void
    onPerPageChange?: (perPage: number) => void
    isServerSide?: boolean
}

export function DataTable<TData, TValue>({
    columns,
    data,
    searchPlaceholder = "Cari data...",
    onRowSelect,
    pagination,
    sortBy = "",
    sortOrder = "asc",
    searchValue = "",
    onSearchChange,
    onSortChange,
    onPageChange,
    onPerPageChange,
    isServerSide = true,
}: DataTableProps<TData, TValue>) {
    const [sorting, setSorting] = React.useState<SortingState>([])
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
    const [rowSelection, setRowSelection] = React.useState({})
    const [globalFilter, setGlobalFilter] = React.useState(searchValue)

    // Debounced search handler
    const debouncedSearch = React.useMemo(
        () => debounce((value: string) => {
            if (onSearchChange && isServerSide) {
                onSearchChange(value)
            }
        }, 500),
        [onSearchChange, isServerSide]
    )

    const table = useReactTable({
        data,
        columns,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        onGlobalFilterChange: setGlobalFilter,
        manualPagination: isServerSide,
        manualSorting: isServerSide,
        manualFiltering: isServerSide,
        pageCount: isServerSide ? (pagination?.last_page ?? 1) : -1,
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            rowSelection,
            globalFilter,
            pagination: isServerSide ? {
                pageIndex: (pagination?.current_page ?? 1) - 1,
                pageSize: pagination?.per_page ?? 10,
            } : {
                pageIndex: 0,
                pageSize: 10,
            },
        },
    })

    // Handle server-side sorting
    const handleSort = (columnId: string) => {
        if (!isServerSide || !onSortChange) return

        let newSortOrder = "asc"
        if (sortBy === columnId) {
            newSortOrder = sortOrder === "asc" ? "desc" : "asc"
        }
        onSortChange(columnId, newSortOrder)
    }

    // Handle search input change
    const handleSearchChange = (value: string) => {
        setGlobalFilter(value)
        if (isServerSide) {
            debouncedSearch(value)
        } else {
            table.setGlobalFilter(value)
        }
    }

    React.useEffect(() => {
        if (onRowSelect) {
            const selectedRows = table.getFilteredSelectedRowModel().rows.map(row => row.original)
            onRowSelect(selectedRows)
        }
    }, [rowSelection, onRowSelect, table])

    React.useEffect(() => {
        setGlobalFilter(searchValue)
    }, [searchValue])

    return (
        <div className="w-full space-y-4">
            {/* Search and Column Visibility */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex-1 max-w-sm">
                    <Input
                        placeholder={searchPlaceholder}
                        value={globalFilter}
                        onChange={(event) => handleSearchChange(event.target.value)}
                        className="w-full"
                    />
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">
                            <span className="hidden sm:inline">Kolom</span>
                            <span className="sm:hidden">Cols</span>
                            <ChevronDown className="ml-2 h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        {table
                            .getAllColumns()
                            .filter((column) => column.getCanHide())
                            .map((column) => {
                                return (
                                    <DropdownMenuCheckboxItem
                                        key={column.id}
                                        className="capitalize"
                                        checked={column.getIsVisible()}
                                        onCheckedChange={(value) =>
                                            column.toggleVisibility(!!value)
                                        }
                                    >
                                        {column.id}
                                    </DropdownMenuCheckboxItem>
                                )
                            })}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* Table */}
            <div className="rounded-md border overflow-x-auto">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    const canSort = header.column.getCanSort()
                                    const isSorted = isServerSide ? sortBy === header.id : header.column.getIsSorted()

                                    return (
                                        <TableHead key={header.id} className="whitespace-nowrap">
                                            {header.isPlaceholder ? null : (
                                                <div
                                                    className={`flex items-center space-x-2 ${canSort ? "cursor-pointer select-none hover:bg-accent rounded p-1 -m-1" : ""
                                                        }`}
                                                    onClick={() => {
                                                        if (canSort) {
                                                            if (isServerSide) {
                                                                handleSort(header.id)
                                                            } else {
                                                                header.column.toggleSorting()
                                                            }
                                                        }
                                                    }}
                                                >
                                                    <span>
                                                        {flexRender(header.column.columnDef.header, header.getContext())}
                                                    </span>
                                                    {canSort && (
                                                        <div className="w-4 h-4 flex items-center justify-center">
                                                            {isSorted === "desc" || (isServerSide && sortBy === header.id && sortOrder === "desc") ? (
                                                                <ArrowDown className="h-3 w-3" />
                                                            ) : isSorted === "asc" || (isServerSide && sortBy === header.id && sortOrder === "asc") ? (
                                                                <ArrowUp className="h-3 w-3" />
                                                            ) : (
                                                                <ArrowUpDown className="h-3 w-3 opacity-50" />
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </TableHead>
                                    )
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    data-state={row.getIsSelected() && "selected"}
                                    className="hover:bg-muted/50"
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id} className="py-2">
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext()
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.length}
                                    className="h-24 text-center"
                                >
                                    Tidak ada data ditemukan.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination */}
            {pagination && isServerSide ? (
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center space-x-2">
                        <p className="text-sm font-medium">Baris per halaman</p>
                        <Select
                            value={(pagination?.per_page || 10).toString()}
                            onValueChange={(value) => {
                                if (onPerPageChange) {
                                    onPerPageChange(Number(value))
                                }
                            }}
                        >
                            <SelectTrigger className="h-8 w-[70px]">
                                <SelectValue placeholder={(pagination?.per_page || 10).toString()} />
                            </SelectTrigger>
                            <SelectContent side="top">
                                {[10, 15, 20, 30, 50].map((pageSize) => (
                                    <SelectItem key={pageSize} value={`${pageSize}`}>{pageSize}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex items-center justify-center text-sm font-medium">
                        <span className="hidden sm:inline">
                            Menampilkan {pagination.from || 0} - {pagination.to || 0} dari {pagination.total || 0} data
                        </span>
                        <span className="sm:hidden">
                            {pagination.from || 0}-{pagination.to || 0} dari {pagination.total || 0}
                        </span>
                    </div>

                    <div className="flex items-center space-x-2">
                        <Button
                            variant="outline"
                            className="hidden h-8 w-8 p-0 lg:flex"
                            onClick={() => onPageChange?.(1)}
                            disabled={(pagination?.current_page || 1) <= 1}
                        >
                            <span className="sr-only">Ke halaman pertama</span>
                            <ChevronsLeft className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="outline"
                            className="h-8 w-8 p-0"
                            onClick={() => {
                                const currentPage = Number(pagination?.current_page) || 1
                                onPageChange?.(Math.max(1, currentPage - 1))
                            }}
                            disabled={(Number(pagination?.current_page) || 1) <= 1}
                        >
                            <span className="sr-only">Ke halaman sebelumnya</span>
                            <ChevronLeft className="h-4 w-4" />
                        </Button>

                        <div className="flex items-center space-x-1">
                            <span className="text-sm font-medium">
                                Halaman {Number(pagination?.current_page) || 1} dari {Number(pagination?.last_page) || 1}
                            </span>
                        </div>

                        <Button
                            variant="outline"
                            className="h-8 w-8 p-0"
                            onClick={() => {
                                const currentPage = Number(pagination?.current_page) || 1
                                const lastPage = Number(pagination?.last_page) || 1
                                onPageChange?.(Math.min(lastPage, currentPage + 1))
                            }}
                            disabled={(Number(pagination?.current_page) || 1) >= (Number(pagination?.last_page) || 1)}
                        >
                            <span className="sr-only">Ke halaman selanjutnya</span>
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="outline"
                            className="hidden h-8 w-8 p-0 lg:flex"
                            onClick={() => onPageChange?.(Number(pagination?.last_page) || 1)}
                            disabled={(Number(pagination?.current_page) || 1) >= (Number(pagination?.last_page) || 1)}
                        >
                            <span className="sr-only">Ke halaman terakhir</span>
                            <ChevronsRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="flex items-center justify-end space-x-2 py-4">
                    <div className="flex-1 text-sm text-muted-foreground">
                        {table.getFilteredSelectedRowModel().rows.length} dari{" "}
                        {table.getFilteredRowModel().rows.length} baris dipilih.
                    </div>
                    <div className="space-x-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => table.previousPage()}
                            disabled={!table.getCanPreviousPage()}
                        >
                            Sebelumnya
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => table.nextPage()}
                            disabled={!table.getCanNextPage()}
                        >
                            Selanjutnya
                        </Button>
                    </div>
                </div>
            )}
        </div>
    )
}
