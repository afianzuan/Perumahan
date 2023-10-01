import * as React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle } from "lucide-react"
import { WargaImportResultProps } from "@/types/import"

export function WargaImportResult({ onReset }: WargaImportResultProps) {
    return (
        <Card>
            <CardContent className="p-6">
                <div className="space-y-6 text-center">
                    <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                        <CheckCircle className="h-8 w-8 text-green-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-medium">Import Berhasil!</h3>
                        <p className="text-sm text-muted-foreground">
                            Data warga berhasil diimpor ke sistem
                        </p>
                    </div>
                    <Button onClick={onReset}>
                        Import File Lain
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
