"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, Crown, Sparkles } from "lucide-react"

export default function PaymentSuccessPage() {
  const router = useRouter()

  useEffect(() => {
    // Confetti animation (opcional)
    const duration = 3 * 1000
    const animationEnd = Date.now() + duration
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 }

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min
    }

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now()

      if (timeLeft <= 0) {
        return clearInterval(interval)
      }

      const particleCount = 50 * (timeLeft / duration)
      
      // Simular confetti (você pode adicionar biblioteca canvas-confetti se quiser)
      console.log("🎉 Confetti!", particleCount)
    }, 250)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <Card className="bg-slate-800/50 border-slate-700 text-center">
          <CardHeader className="space-y-6 pt-12">
            {/* Ícone de sucesso animado */}
            <div className="relative mx-auto">
              <div className="absolute inset-0 bg-green-500/20 rounded-full blur-2xl animate-pulse" />
              <div className="relative bg-gradient-to-br from-green-500 to-emerald-500 rounded-full p-6 w-24 h-24 mx-auto flex items-center justify-center">
                <CheckCircle className="w-12 h-12 text-white" />
              </div>
            </div>

            <div className="space-y-2">
              <CardTitle className="text-4xl font-bold text-white">
                Pagamento Confirmado!
              </CardTitle>
              <CardDescription className="text-lg text-slate-300">
                Sua assinatura Premium foi ativada com sucesso
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="space-y-8 pb-12">
            {/* Badge Premium */}
            <div className="flex justify-center">
              <div className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full">
                <Crown className="w-5 h-5 text-white" />
                <span className="text-white font-semibold">Premium Vitalício Ativo</span>
              </div>
            </div>

            {/* Recursos desbloqueados */}
            <div className="bg-slate-700/50 rounded-lg p-6 space-y-4">
              <div className="flex items-center gap-2 text-yellow-400 justify-center mb-4">
                <Sparkles className="w-5 h-5" />
                <h3 className="font-semibold">Recursos Desbloqueados</h3>
              </div>
              
              <div className="grid gap-3 text-left max-w-md mx-auto">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                  <span className="text-slate-300">Diagnósticos ilimitados</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                  <span className="text-slate-300">Integração OBD2 completa</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                  <span className="text-slate-300">Histórico completo de diagnósticos</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                  <span className="text-slate-300">Suporte prioritário</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                  <span className="text-slate-300">Atualizações gratuitas</span>
                </div>
              </div>
            </div>

            {/* Informações adicionais */}
            <div className="space-y-3 text-sm text-slate-400">
              <p>
                Um e-mail de confirmação foi enviado para <strong className="text-white">{typeof window !== 'undefined' && 'seu e-mail'}</strong>
              </p>
              <p>
                Você pode visualizar os detalhes da compra na área "Minha Conta"
              </p>
            </div>

            {/* Botões de ação */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
              <Button
                onClick={() => router.push("/")}
                className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold px-8 py-6"
              >
                Começar a usar
              </Button>
              <Button
                onClick={() => router.push("/account")}
                variant="outline"
                className="border-slate-600 text-white hover:bg-slate-700 px-8 py-6"
              >
                Ver minha conta
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Mensagem de agradecimento */}
        <p className="text-center text-slate-400 mt-6">
          Obrigado por apoiar nosso aplicativo! 🚗✨
        </p>
      </div>
    </div>
  )
}
