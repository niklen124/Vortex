"use client"

import { useState } from "react"
import { ScanForm } from "@/components/scan-form"
import { ScanResults } from "@/components/scan-results"
import { Shield, Terminal } from "lucide-react"

export default function Home() {
  const [scanResults, setScanResults] = useState<any>(null)
  const [isScanning, setIsScanning] = useState(false)

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-foreground">Vortex</h1>
              <p className="text-sm text-muted-foreground">Network Security Tool</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-6xl space-y-8">
          {/* Terminal-style intro */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-start gap-3">
              <Terminal className="h-5 w-5 text-accent" />
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-foreground">Scanner de Ports Réseau</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Analysez les ports ouverts sur n'importe quelle cible réseau. Entrez une adresse IP ou un nom d'hôte
                  et définissez la plage de ports à scanner.
                </p>
              </div>
            </div>
          </div>

          {/* Scan Form */}
          <ScanForm onScanComplete={setScanResults} isScanning={isScanning} setIsScanning={setIsScanning} />

          {/* Results */}
          {scanResults && <ScanResults results={scanResults} />}
        </div>
      </main>
    </div>
  )
}
