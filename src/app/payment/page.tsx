"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  CreditCard, 
  Smartphone, 
  CheckCircle, 
  Crown, 
  Loader2,
  Shield,
  Zap,
  Lock,
  ArrowLeft
} from "lucide-react"

export default function PaymentPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [selectedMethod, setSelectedMethod] = useState<string>("credit-card")

  useEffect(() => {
    checkUser()
  }, [])

  const checkUser = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        router.push("/auth")
        return
      }

      setUser(session.user)

      // Verificar se já tem premium
      const { data: profile } = await supabase
        .from("user_profiles")
        .select("has_premium")
        .eq("id", session.user.id)
        .single()

      if (profile?.has_premium) {
        router.push("/account")
        return
      }
    } catch (error) {
      console.error("Erro ao verificar usuário:", error)
    } finally {
      setLoading(false)
    }
  }

  const handlePayment = async () => {
    setProcessing(true)

    try {
      // Aqui seria integrado com gateway de pagamento real
      // Por enquanto, simulando processamento
      await new Promise(resolve => setTimeout(resolve, 2000))

      // Criar registro de compra
      const { error: purchaseError } = await supabase
        .from("purchases")
        .insert({
          user_id: user.id,
          amount: 6.99,
          currency: "BRL",
          payment_method: selectedMethod,
          payment_status: "completed",
          payment_provider: "stripe", // ou mercadopago, paypal
          transaction_id: `txn_${Date.now()}`,
        })

      if (purchaseError) throw purchaseError

      // Atualizar perfil do usuário
      const { error: profileError } = await supabase
        .from("user_profiles")
        .update({
          has_premium: true,
          premium_purchased_at: new Date().toISOString(),
        })
        .eq("id", user.id)

      if (profileError) throw profileError

      // Redirecionar para página de sucesso
      router.push("/payment/success")
    } catch (error) {
      console.error("Erro no pagamento:", error)
      alert("Erro ao processar pagamento. Tente novamente.")
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Button
            onClick={() => router.push("/")}
            variant="outline"
            className="mb-4 border-slate-600 text-white hover:bg-slate-700"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          <div className="text-center">
            <Crown className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent mb-2">
              Assinar Premium
            </h1>
            <p className="text-slate-300">Desbloqueie todos os recursos do aplicativo</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Resumo do plano */}
          <div className="space-y-6">
            <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30">
              <CardHeader>
                <CardTitle className="text-white text-2xl">Plano Premium</CardTitle>
                <CardDescription className="text-slate-300">
                  Compra única • Acesso vitalício
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center py-4">
                  <p className="text-5xl font-bold text-white mb-2">R$ 6,99</p>
                  <Badge className="bg-green-600">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Pagamento único
                  </Badge>
                </div>

                <Separator className="bg-slate-700" />

                <div className="space-y-3">
                  <h4 className="font-semibold text-white">Recursos inclusos:</h4>
                  <div className="space-y-2">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-white font-medium">Diagnósticos ilimitados</p>
                        <p className="text-sm text-slate-400">Realize quantas análises quiser</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-white font-medium">Integração OBD2</p>
                        <p className="text-sm text-slate-400">Conecte dispositivos via Bluetooth</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-white font-medium">Histórico completo</p>
                        <p className="text-sm text-slate-400">Acesse todos os diagnósticos</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-white font-medium">Suporte prioritário</p>
                        <p className="text-sm text-slate-400">Atendimento preferencial</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-white font-medium">Atualizações gratuitas</p>
                        <p className="text-sm text-slate-400">Novos recursos sem custo</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Garantias */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="pt-6 space-y-3">
                <div className="flex items-center gap-3">
                  <Shield className="w-5 h-5 text-green-400" />
                  <p className="text-slate-300 text-sm">Pagamento 100% seguro</p>
                </div>
                <div className="flex items-center gap-3">
                  <Zap className="w-5 h-5 text-yellow-400" />
                  <p className="text-slate-300 text-sm">Ativação instantânea</p>
                </div>
                <div className="flex items-center gap-3">
                  <Lock className="w-5 h-5 text-blue-400" />
                  <p className="text-slate-300 text-sm">Dados criptografados</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Métodos de pagamento */}
          <div>
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Método de Pagamento</CardTitle>
                <CardDescription className="text-slate-400">
                  Escolha como deseja pagar
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <Tabs value={selectedMethod} onValueChange={setSelectedMethod}>
                  <TabsList className="grid w-full grid-cols-2 bg-slate-700/50">
                    <TabsTrigger value="credit-card" className="data-[state=active]:bg-blue-600">
                      <CreditCard className="w-4 h-4 mr-2" />
                      Cartão
                    </TabsTrigger>
                    <TabsTrigger value="pix" className="data-[state=active]:bg-blue-600">
                      <Smartphone className="w-4 h-4 mr-2" />
                      Pix
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="credit-card" className="space-y-4 mt-6">
                    <Alert className="bg-blue-900/20 border-blue-500">
                      <CreditCard className="h-5 w-5 text-blue-400" />
                      <AlertTitle className="text-white font-semibold">
                        Cartão de Crédito
                      </AlertTitle>
                      <AlertDescription className="text-slate-300">
                        Aceitamos Visa, Mastercard, American Express e Elo
                      </AlertDescription>
                    </Alert>

                    <div className="space-y-3">
                      <p className="text-sm text-slate-400">Também aceito:</p>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline" className="border-slate-600 text-slate-300">
                          PayPal
                        </Badge>
                        <Badge variant="outline" className="border-slate-600 text-slate-300">
                          Google Pay
                        </Badge>
                        <Badge variant="outline" className="border-slate-600 text-slate-300">
                          Apple Pay
                        </Badge>
                      </div>
                    </div>

                    <Button
                      onClick={handlePayment}
                      disabled={processing}
                      className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-semibold py-6 text-lg"
                    >
                      {processing ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Processando...
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-5 h-5 mr-2" />
                          Pagar R$ 6,99
                        </>
                      )}
                    </Button>
                  </TabsContent>

                  <TabsContent value="pix" className="space-y-4 mt-6">
                    <Alert className="bg-green-900/20 border-green-500">
                      <Smartphone className="h-5 w-5 text-green-400" />
                      <AlertTitle className="text-white font-semibold">
                        Pagamento via Pix
                      </AlertTitle>
                      <AlertDescription className="text-slate-300">
                        Aprovação instantânea • Mais rápido e seguro
                      </AlertDescription>
                    </Alert>

                    <div className="p-4 bg-slate-700/50 rounded-lg text-center">
                      <p className="text-slate-300 text-sm mb-2">
                        Ao clicar em pagar, você receberá um QR Code para escanear
                      </p>
                    </div>

                    <Button
                      onClick={handlePayment}
                      disabled={processing}
                      className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-semibold py-6 text-lg"
                    >
                      {processing ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Processando...
                        </>
                      ) : (
                        <>
                          <Smartphone className="w-5 h-5 mr-2" />
                          Pagar com Pix - R$ 6,99
                        </>
                      )}
                    </Button>
                  </TabsContent>
                </Tabs>

                <Separator className="bg-slate-700" />

                <p className="text-xs text-center text-slate-400">
                  Ao confirmar o pagamento, você concorda com nossos{" "}
                  <a href="#" className="text-blue-400 hover:underline">
                    Termos de Serviço
                  </a>
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
