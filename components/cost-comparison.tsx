"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"
import { Calculator, Fuel, Leaf, TrendingUp, Zap, DollarSign, Battery } from "lucide-react"

interface ComparisonData {
  evCost: number
  gasCost: number
  savings: number
  co2Reduction: number
  efficiency: number
}

export function CostComparison() {
  const [electricityRate, setElectricityRate] = useState("0.15")
  const [gasPrice, setGasPrice] = useState("3.50")
  const [gasMileage, setGasMileage] = useState("25")
  const [evEfficiency, setEvEfficiency] = useState("4.0")
  const [milesDriven, setMilesDriven] = useState("1000")
  const [comparison, setComparison] = useState<ComparisonData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    const settings = localStorage.getItem("userSettings")
    if (settings) {
      try {
        const parsed = JSON.parse(settings)
        setElectricityRate(parsed.defaultElectricityRate || "0.15")
      } catch (error) {
        console.error("Error parsing settings:", error)
      }
    }
  }, [])

  const calculateComparison = async () => {
    setIsLoading(true)
    
    // Simulate calculation delay
    await new Promise(resolve => setTimeout(resolve, 500))

    try {
      const rate = Number.parseFloat(electricityRate)
      const gas = Number.parseFloat(gasPrice)
      const gasMpg = Number.parseFloat(gasMileage)
      const evEff = Number.parseFloat(evEfficiency)
      const miles = Number.parseFloat(milesDriven)

      if (rate <= 0 || gas <= 0 || gasMpg <= 0 || evEff <= 0 || miles <= 0) {
        toast({
          title: "Invalid Input",
          description: "Please enter valid positive numbers",
          variant: "destructive",
        })
        setIsLoading(false)
        return
      }

      // Calculate costs
      const gallonsNeeded = miles / gasMpg
      const gasCost = gallonsNeeded * gas
      
      const kwhNeeded = miles / evEff
      const evCost = kwhNeeded * rate
      
      const savings = gasCost - evCost
      const savingsPercent = (savings / gasCost) * 100
      
      // CO2 reduction (approximate: 19.6 lbs CO2 per gallon of gasoline)
      const co2Reduction = gallonsNeeded * 19.6
      
      // Efficiency comparison
      const efficiency = (evEff / gasMpg) * 100

      setComparison({
        evCost,
        gasCost,
        savings,
        co2Reduction,
        efficiency: savingsPercent,
      })

      toast({
        title: "Comparison Complete",
        description: `You could save ₹${savings.toFixed(2)} per month!`,
      })
    } catch (error) {
      console.error("Calculation error:", error)
      toast({
        title: "Calculation Error",
        description: "An error occurred during calculation. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const getSavingsMessage = (savings: number) => {
    if (savings > 100) return "Excellent savings! 🎉"
    if (savings > 50) return "Great savings! 👍"
    if (savings > 0) return "Good savings! ✅"
    return "Consider your charging strategy 📊"
  }

  const getEfficiencyMessage = (efficiency: number) => {
    if (efficiency > 80) return "Outstanding efficiency! ⚡"
    if (efficiency > 60) return "Great efficiency! 🔋"
    if (efficiency > 40) return "Good efficiency! ⚡"
    return "Room for improvement 📈"
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid gap-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-5 mb-4">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl glass-effect flex items-center justify-center glow-secondary">
              <Calculator className="w-8 h-8 md:w-10 md:h-10 text-secondary" />
            </div>
            <div className="flex-1">
              <h1 className="heading-gradient heading-glow text-4xl md:text-5xl mb-2">Cost Comparison</h1>
              <p className="text-muted-foreground text-base md:text-lg">Compare EV charging costs vs gasoline costs</p>
            </div>
          </div>
        </div>

        {/* Input Card */}
        <Card className="p-8 md:p-10 border-border/50 shadow-lg hover:shadow-xl transition-smooth">
          <h2 className="text-2xl md:text-3xl font-bold mb-8 flex items-center gap-2">
            <span>⚖️</span>
            Comparison Parameters
          </h2>

          <div className="grid gap-6">
            {/* Electricity Rate */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-3 text-foreground">
                <span>⚡</span>
                Electricity Rate (₹/kWh)
              </label>
              <Input
                type="number"
                placeholder="e.g., 0.15"
                value={electricityRate}
                onChange={(e) => setElectricityRate(e.target.value)}
                step="0.01"
                min="0.01"
                className="h-12 text-base bg-input border-border/50 focus:border-primary transition-smooth"
                disabled={isLoading}
              />
            </div>

            {/* Gas Price */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-3 text-foreground">
                <span>⛽</span>
                Gas Price (₹/gallon)
              </label>
              <Input
                type="number"
                placeholder="e.g., 3.50"
                value={gasPrice}
                onChange={(e) => setGasPrice(e.target.value)}
                step="0.01"
                min="0.01"
                className="h-12 text-base bg-input border-border/50 focus:border-primary transition-smooth"
                disabled={isLoading}
              />
            </div>

            {/* Grid for Mileage and Efficiency */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold mb-3 text-foreground">
                  <span>🚗</span>
                  Gas Car Mileage (MPG)
                </label>
                <Input
                  type="number"
                  placeholder="e.g., 25"
                  value={gasMileage}
                  onChange={(e) => setGasMileage(e.target.value)}
                  step="1"
                  min="1"
                  className="h-12 text-base bg-input border-border/50 focus:border-primary transition-smooth"
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold mb-3 text-foreground">
                  <span>🔋</span>
                  EV Efficiency (miles/kWh)
                </label>
                <Input
                  type="number"
                  placeholder="e.g., 4.0"
                  value={evEfficiency}
                  onChange={(e) => setEvEfficiency(e.target.value)}
                  step="0.1"
                  min="0.1"
                  className="h-12 text-base bg-input border-border/50 focus:border-primary transition-smooth"
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Miles Driven */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold mb-3 text-foreground">
                <span>📏</span>
                Monthly Miles Driven
              </label>
              <Input
                type="number"
                placeholder="e.g., 1000"
                value={milesDriven}
                onChange={(e) => setMilesDriven(e.target.value)}
                step="100"
                min="100"
                className="h-12 text-base bg-input border-border/50 focus:border-primary transition-smooth"
                disabled={isLoading}
              />
            </div>

            {/* Calculate Button */}
            <Button
              onClick={calculateComparison}
              disabled={isLoading}
              className="w-full h-12 bg-gradient-to-r from-primary to-accent hover:opacity-90 text-white font-semibold transition-smooth text-base disabled:opacity-50"
              size="lg"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  Calculating...
                </div>
              ) : (
                "⚖️ Compare Costs"
              )}
            </Button>
          </div>
        </Card>

        {/* Results Card */}
        {comparison && (
          <Card className="p-8 md:p-10 bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/5 border-primary/20 animate-in fade-in slide-in-from-bottom-4 duration-300 shadow-lg">
            <h3 className="text-2xl md:text-3xl font-bold mb-8 flex items-center gap-2">
              <span>📊</span>
              Comparison Results
            </h3>

            {/* Results Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="bg-card rounded-xl p-5 border border-border/50 hover:border-primary/50 transition-smooth">
                <div className="text-xs md:text-sm text-muted-foreground mb-2 font-medium flex items-center gap-1">
                  <Zap className="w-4 h-4" />
                  EV Cost
                </div>
                <div className="text-3xl md:text-4xl font-bold text-primary">₹{comparison.evCost.toFixed(2)}</div>
                <div className="text-xs text-muted-foreground mt-1">per month</div>
              </div>

              <div className="bg-card rounded-xl p-5 border border-border/50 hover:border-secondary/50 transition-smooth">
                <div className="text-xs md:text-sm text-muted-foreground mb-2 font-medium flex items-center gap-1">
                  <Fuel className="w-4 h-4" />
                  Gas Cost
                </div>
                <div className="text-3xl md:text-4xl font-bold text-secondary">₹{comparison.gasCost.toFixed(2)}</div>
                <div className="text-xs text-muted-foreground mt-1">per month</div>
              </div>

              <div className="bg-card rounded-xl p-5 border border-border/50 hover:border-accent/50 transition-smooth">
                <div className="text-xs md:text-sm text-muted-foreground mb-2 font-medium flex items-center gap-1">
                  <DollarSign className="w-4 h-4" />
                  Savings
                </div>
                <div className="text-3xl md:text-4xl font-bold text-accent">₹{comparison.savings.toFixed(2)}</div>
                <div className="text-xs text-muted-foreground mt-1">per month</div>
              </div>

              <div className="bg-card rounded-xl p-5 border border-border/50 hover:border-primary/50 transition-smooth">
                <div className="text-xs md:text-sm text-muted-foreground mb-2 font-medium flex items-center gap-1">
                  <Leaf className="w-4 h-4" />
                  CO₂ Reduction
                </div>
                <div className="text-3xl md:text-4xl font-bold text-primary">{comparison.co2Reduction.toFixed(1)}</div>
                <div className="text-xs text-muted-foreground mt-1">lbs/month</div>
              </div>
            </div>

            {/* Insights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-card rounded-xl p-6 border border-border/50">
                <h4 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-green-500" />
                  Savings Analysis
                </h4>
                <p className="text-sm text-muted-foreground mb-3">
                  {getSavingsMessage(comparison.savings)}
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Monthly Savings:</span>
                    <span className="font-semibold text-green-600">₹{comparison.savings.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Annual Savings:</span>
                    <span className="font-semibold text-green-600">₹{(comparison.savings * 12).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Savings %:</span>
                    <span className="font-semibold text-green-600">{comparison.efficiency.toFixed(1)}%</span>
                  </div>
                </div>
              </div>

              <div className="bg-card rounded-xl p-6 border border-border/50">
                <h4 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <Battery className="w-5 h-5 text-blue-500" />
                  Efficiency Analysis
                </h4>
                <p className="text-sm text-muted-foreground mb-3">
                  {getEfficiencyMessage(comparison.efficiency)}
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>EV Efficiency:</span>
                    <span className="font-semibold text-blue-600">{evEfficiency} mi/kWh</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Gas Efficiency:</span>
                    <span className="font-semibold text-blue-600">{gasMileage} MPG</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Environmental Impact:</span>
                    <span className="font-semibold text-green-600">{comparison.co2Reduction.toFixed(0)} lbs CO₂</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Tips Card */}
        <Card className="p-6 bg-gradient-to-r from-accent/5 to-primary/5 border-accent/20">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span>💡</span>
            Tips to Maximize Your Savings
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <span className="text-primary">⚡</span>
                <span>Charge during off-peak hours for lower electricity rates</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-primary">🏠</span>
                <span>Install solar panels to reduce charging costs further</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-primary">🔋</span>
                <span>Maintain optimal battery health for better efficiency</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <span className="text-primary">🚗</span>
                <span>Drive efficiently to maximize miles per kWh</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-primary">🌡️</span>
                <span>Pre-condition your EV while plugged in</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-primary">📱</span>
                <span>Use apps to find free or discounted charging stations</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}


