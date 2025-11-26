"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import type { UserProfile } from "@/lib/supabase"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { User, Mail, Calendar, Crown, LogOut, CheckCircle, CreditCard, Loader2 } from "lucide-react"

export default function AccountPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)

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

      // Buscar perfil do usuário
      const { data: profileData } = await supabase
        .from("user_profiles")
        .select("*")
        .eq("id", session.user.id)
        .single()

      if (profileData) {
        setProfile(profileData)
      }
    } catch (error) {
      console.error("Erro ao carregar dados:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/auth")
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
            ← Voltar ao app
          </Button>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent mb-2">
            Minha Conta
          </h1>
          <p className="text-slate-300">Gerencie suas informações e assinatura</p>
        </div>

        <div className="grid gap-6">
          {/* Informações do usuário */}
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <User className="w-5 h-5" />
                Informações da Conta
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-slate-700/50 rounded-lg">
                <Mail className="w-5 h-5 text-blue-400" />
                <div className="flex-1">
                  <p className="text-sm text-slate-400">E-mail</p>
                  <p className="text-white font-medium">{user?.email}</p>
                </div>
                {user?.email_confirmed_at ? (
                  <Badge className="bg-green-600">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Verificado
                  </Badge>
                ) : (
                  <Badge variant="outline" className="border-yellow-500 text-yellow-400">
                    Pendente
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-3 p-4 bg-slate-700/50 rounded-lg">
                <Calendar className="w-5 h-5 text-blue-400" />
                <div className="flex-1">
                  <p className="text-sm text-slate-400">Membro desde</p>
                  <p className="text-white font-medium">
                    {new Date(user?.created_at).toLocaleDateString("pt-BR")}
                  </p>
                </div>
              </div>

              <Separator className="bg-slate-700" />

              <Button
                onClick={handleLogout}
                variant="outline"
                className="w-full border-red-500 text-red-400 hover:bg-red-950"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sair da conta
              </Button>
            </CardContent>
          </Card>

          {/* Status da assinatura */}
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Crown className="w-5 h-5" />
                Status da Assinatura
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {profile?.has_premium ? (
                <>
                  <Alert className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-yellow-500/30">
                    <Crown className="h-5 w-5 text-yellow-400" />
                    <AlertTitle className="text-white font-semibold">
                      Assinatura Premium Ativa
                    </AlertTitle>
                    <AlertDescription className="text-slate-300">
                      Você tem acesso completo a todos os recursos do aplicativo!
                    </AlertDescription>
                  </Alert>

                  <div className="p-4 bg-slate-700/50 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-slate-400">Plano</p>
                      <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500">
                        Premium Vitalício
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-slate-400">Valor pago</p>
                      <p className="text-white font-semibold">R$ 6,99</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-slate-400">Data da compra</p>
                      <p className="text-white font-medium">
                        {profile.premium_purchased_at
                          ? new Date(profile.premium_purchased_at).toLocaleDateString("pt-BR")
                          : "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold text-white">Recursos ativos:</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-slate-300">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span>Diagnósticos ilimitados</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-300">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span>Integração OBD2 completa</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-300">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span>Histórico completo</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-300">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span>Suporte prioritário</span>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <Alert className="bg-blue-900/20 border-blue-500">
                    <CreditCard className="h-5 w-5 text-blue-400" />
                    <AlertTitle className="text-white font-semibold">
                      Plano Gratuito
                    </AlertTitle>
                    <AlertDescription className="text-slate-300">
                      Você está usando a versão gratuita com recursos limitados.
                    </AlertDescription>
                  </Alert>

                  <div className="p-6 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-lg border border-yellow-500/30 text-center">
                    <Crown className="w-12 h-12 text-yellow-400 mx-auto mb-3" />
                    <h3 className="text-2xl font-bold text-white mb-2">
                      Upgrade para Premium
                    </h3>
                    <p className="text-3xl font-bold text-white mb-1">R$ 6,99</p>
                    <p className="text-sm text-slate-300 mb-4">Compra única • Acesso vitalício</p>
                    <Button
                      onClick={() => router.push("/payment")}
                      className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-semibold py-6"
                    >
                      <Crown className="w-5 h-5 mr-2" />
                      Assinar Premium
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold text-white">Limitações do plano gratuito:</h4>
                    <div className="space-y-2 text-sm">
                      <p className="text-slate-400">• Máximo de 3 diagnósticos</p>
                      <p className="text-slate-400">• Sem integração OBD2</p>
                      <p className="text-slate-400">• Histórico limitado</p>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
