"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { Auth } from "@supabase/auth-ui-react"
import { ThemeSupa } from "@supabase/auth-ui-shared"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { CheckCircle, Car } from "lucide-react"

export default function AuthPage() {
  const router = useRouter()
  const [emailSent, setEmailSent] = useState(false)

  useEffect(() => {
    // Verificar se usuário já está logado
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        router.push("/")
      }
    })

    // Listener para mudanças de autenticação
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN") {
        router.push("/")
      }
      if (event === "USER_UPDATED") {
        setEmailSent(true)
      }
    })

    return () => subscription.unsubscribe()
  }, [router])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Car className="w-10 h-10 text-blue-400" />
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Diagnóstico Sonoro
            </h1>
          </div>
          <p className="text-slate-300">
            Faça login ou crie sua conta para continuar
          </p>
        </div>

        {/* Alerta de confirmação de e-mail */}
        {emailSent && (
          <Alert className="mb-6 bg-green-900/20 border-green-500">
            <CheckCircle className="h-5 w-5 text-green-400" />
            <AlertTitle className="text-white font-semibold">
              E-mail de confirmação enviado!
            </AlertTitle>
            <AlertDescription className="text-slate-300">
              Verifique sua caixa de entrada e clique no link de confirmação para ativar sua conta.
            </AlertDescription>
          </Alert>
        )}

        {/* Card de autenticação */}
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white text-center">Autenticação</CardTitle>
            <CardDescription className="text-slate-400 text-center">
              Entre com sua conta ou crie uma nova
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Auth
              supabaseClient={supabase}
              appearance={{
                theme: ThemeSupa,
                variables: {
                  default: {
                    colors: {
                      brand: "#3b82f6",
                      brandAccent: "#2563eb",
                      inputBackground: "#1e293b",
                      inputText: "#ffffff",
                      inputBorder: "#475569",
                      inputBorderFocus: "#3b82f6",
                      inputBorderHover: "#64748b",
                    },
                  },
                },
                className: {
                  container: "text-white",
                  label: "text-slate-300",
                  button: "bg-blue-600 hover:bg-blue-700 text-white",
                  input: "bg-slate-700 border-slate-600 text-white",
                },
              }}
              localization={{
                variables: {
                  sign_in: {
                    email_label: "E-mail",
                    password_label: "Senha",
                    email_input_placeholder: "seu@email.com",
                    password_input_placeholder: "Sua senha",
                    button_label: "Entrar",
                    loading_button_label: "Entrando...",
                    social_provider_text: "Entrar com {{provider}}",
                    link_text: "Já tem uma conta? Entre",
                  },
                  sign_up: {
                    email_label: "E-mail",
                    password_label: "Senha",
                    email_input_placeholder: "seu@email.com",
                    password_input_placeholder: "Sua senha",
                    button_label: "Criar conta",
                    loading_button_label: "Criando conta...",
                    social_provider_text: "Criar conta com {{provider}}",
                    link_text: "Não tem uma conta? Cadastre-se",
                    confirmation_text: "Verifique seu e-mail para confirmar o cadastro",
                  },
                  forgotten_password: {
                    email_label: "E-mail",
                    password_label: "Senha",
                    email_input_placeholder: "seu@email.com",
                    button_label: "Enviar instruções",
                    loading_button_label: "Enviando...",
                    link_text: "Esqueceu sua senha?",
                    confirmation_text: "Verifique seu e-mail para redefinir a senha",
                  },
                },
              }}
              providers={[]}
              redirectTo={`${window.location.origin}/`}
            />
          </CardContent>
        </Card>

        {/* Informações adicionais */}
        <div className="mt-6 text-center text-sm text-slate-400">
          <p>
            Ao criar uma conta, você concorda com nossos{" "}
            <a href="#" className="text-blue-400 hover:underline">
              Termos de Serviço
            </a>{" "}
            e{" "}
            <a href="#" className="text-blue-400 hover:underline">
              Política de Privacidade
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
