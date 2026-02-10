"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, Server, Network } from "lucide-react"

interface ScanResultsProps {
  results: {
    statut: string
    cible: string
    ports_ouverts: Array<{
      port: number
      service: string
    }>
    nombre_ports: number
  }
}

export function ScanResults({ results }: ScanResultsProps) {
  if (!results || results.statut !== "succès") {
    return null
  }

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <Card className="border-border bg-card p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
            <CheckCircle2 className="h-6 w-6 text-accent" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-foreground">Scan Terminé</h3>
            <div className="mt-2 space-y-1">
              <div className="flex items-center gap-2 text-sm">
                <Network className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Cible:</span>
                <span className="font-mono text-foreground">{results.cible}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Server className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Ports ouverts:</span>
                <Badge variant="secondary" className="font-mono">
                  {results.nombre_ports}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Ports Table */}
      {results.nombre_ports > 0 ? (
        <Card className="border-border bg-card">
          <div className="overflow-hidden">
            <div className="border-b border-border bg-muted/50 px-6 py-3">
              <h4 className="text-sm font-semibold text-foreground">Ports Ouverts Détectés</h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Port
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Service
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Statut
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {results.ports_ouverts.map((port, index) => (
                    <tr key={index} className="transition-colors hover:bg-muted/30">
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="font-mono text-sm font-medium text-foreground">{port.port}</span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="text-sm text-foreground">{port.service}</span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <Badge variant="secondary" className="bg-accent/10 text-accent">
                          Ouvert
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="border-border bg-card p-8">
          <div className="text-center">
            <p className="text-muted-foreground">Aucun port ouvert détecté dans la plage spécifiée.</p>
          </div>
        </Card>
      )}
    </div>
  )
}
