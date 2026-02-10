"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Search, Loader2 } from "lucide-react"

interface ScanFormProps {
  onScanComplete: (results: any) => void
  isScanning: boolean
  setIsScanning: (scanning: boolean) => void
}

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://127.0.0.1:5000"

export function ScanForm({ onScanComplete, isScanning, setIsScanning }: ScanFormProps) {
  const [cible, setCible] = useState("")
  const [portMin, setPortMin] = useState("1")
  const [portMax, setPortMax] = useState("1024")
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsScanning(true)
    onScanComplete(null)

    try {
      // Envoi JSON au lieu de FormData pour éviter 415 Unsupported Media Type
      const payload = {
        cible,
        port_min: Number(portMin),
        port_max: Number(portMax),
      }

      const response = await fetch(`${BACKEND_URL}/scan`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      // Vérifier le statut HTTP avant de parser
      if (!response.ok) {
        const text = await response.text().catch(() => "")
        setError(`Erreur serveur: ${response.status} ${response.statusText} ${text}`)
        return
      }

      const data = await response.json()

      if (data.statut === "erreur") {
        setError(data.message)
      } else {
        onScanComplete(data)
      }
    } catch (err: any) {
      setError(
        "Erreur de connexion au serveur. Assurez-vous que le backend Flask est en cours d'exécution." +
          (err?.message ? ` (${err.message})` : "")
      )
    } finally {
      setIsScanning(false)
    }
  }

  return (
    <Card className="border-border bg-card p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          {/* Target Input */}
          <div className="space-y-2">
            <Label htmlFor="cible" className="text-sm font-medium">
              Cible (IP ou Nom d'hôte)
            </Label>
            <Input
              id="cible"
              type="text"
              placeholder="ex: 192.168.1.1 ou example.com"
              value={cible}
              onChange={(e) => setCible(e.target.value)}
              required
              disabled={isScanning}
              className="bg-background"
            />
          </div>

          {/* Port Range */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="port-min" className="text-sm font-medium">
                Port Minimum
              </Label>
              <Input
                id="port-min"
                type="number"
                min="1"
                max="65535"
                placeholder="1"
                value={portMin}
                onChange={(e) => setPortMin(e.target.value)}
                required
                disabled={isScanning}
                className="bg-background"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="port-max" className="text-sm font-medium">
                Port Maximum
              </Label>
              <Input
                id="port-max"
                type="number"
                min="1"
                max="65535"
                placeholder="1024"
                value={portMax}
                onChange={(e) => setPortMax(e.target.value)}
                required
                disabled={isScanning}
                className="bg-background"
              />
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {/* Submit Button */}
        <Button type="submit" disabled={isScanning} className="w-full sm:w-auto">
          {isScanning ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Scan en cours...
            </>
          ) : (
            <>
              <Search className="mr-2 h-4 w-4" />
              Lancer le Scan
            </>
          )}
        </Button>
      </form>
    </Card>
  )
}
