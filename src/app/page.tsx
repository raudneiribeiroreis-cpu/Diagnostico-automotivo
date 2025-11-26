"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { Mic, MicOff, Car, Activity, History, Bluetooth, AlertCircle, CheckCircle, XCircle, Play, Pause, Trash2, Download, Upload, Info, Lock, Crown, User, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// Tipos de diagnóstico
type SeverityLevel = "baixa" | "média" | "alta" | "crítica"

interface Diagnosis {
  id: string
  timestamp: Date
  vehicleType: string
  vehicleBrand: string
  vehicleModel: string
  audioSource: string
  problem: string
  description: string
  severity: SeverityLevel
  causes: string[]
  suggestions: string[]
  obdCodes?: string[]
  confidence: number
}

interface OBDData {
  connected: boolean
  rpm?: number
  temperature?: number
  speed?: number
  fuelLevel?: number
  codes: string[]
}

// Banco de dados de marcas e modelos
const vehicleBrands = {
  carro: {
    "Chevrolet": ["Onix", "Prisma", "Cruze", "Tracker", "S10", "Spin", "Montana"],
    "Fiat": ["Argo", "Cronos", "Mobi", "Toro", "Strada", "Pulse", "Fastback"],
    "Ford": ["Ka", "EcoSport", "Ranger", "Territory", "Maverick"],
    "Honda": ["Civic", "City", "HR-V", "CR-V", "Fit", "WR-V"],
    "Hyundai": ["HB20", "Creta", "Tucson", "ix35", "Santa Fe"],
    "Jeep": ["Renegade", "Compass", "Commander", "Wrangler"],
    "Nissan": ["Kicks", "Versa", "Frontier", "Sentra"],
    "Renault": ["Kwid", "Sandero", "Logan", "Duster", "Oroch", "Captur"],
    "Toyota": ["Corolla", "Hilux", "SW4", "Yaris", "Etios", "Corolla Cross"],
    "Volkswagen": ["Gol", "Polo", "Virtus", "T-Cross", "Nivus", "Amarok", "Saveiro"],
    "Peugeot": ["208", "2008", "3008", "Partner"],
    "Citroën": ["C3", "C4 Cactus", "Aircross"],
  },
  moto: {
    "Honda": ["CG 160", "Biz 125", "Pop 110", "CB 500", "CB 650", "PCX", "ADV 150"],
    "Yamaha": ["Factor 150", "Fazer 250", "MT-03", "MT-07", "XTZ 150", "Nmax"],
    "Suzuki": ["Intruder 150", "GSX-S750", "V-Strom 650", "Hayabusa"],
    "Kawasaki": ["Ninja 400", "Z400", "Versys 650", "Z900"],
    "BMW": ["G 310 R", "F 850 GS", "R 1250 GS", "S 1000 RR"],
    "Harley-Davidson": ["Iron 883", "Street 750", "Fat Boy", "Road King"],
    "Ducati": ["Monster", "Scrambler", "Panigale V2", "Multistrada"],
  },
  caminhao: {
    "Mercedes-Benz": ["Accelo", "Atego", "Axor", "Actros"],
    "Volkswagen": ["Delivery", "Constellation", "Meteor"],
    "Scania": ["P 280", "R 450", "S 500"],
    "Volvo": ["VM", "FH", "FMX"],
    "Iveco": ["Daily", "Tector", "Stralis"],
    "Ford": ["Cargo", "F-4000"],
  }
}

// Banco de dados simulado de problemas comuns
const problemDatabase = [
  {
    pattern: "motor",
    keywords: ["batida", "ruído metálico", "tec-tec"],
    problem: "Folga nas válvulas do motor",
    description: "Som metálico característico de 'tec-tec' indica possível folga excessiva nas válvulas.",
    severity: "média" as SeverityLevel,
    causes: [
      "Desgaste natural dos componentes",
      "Falta de regulagem periódica",
      "Uso de óleo inadequado"
    ],
    suggestions: [
      "Realizar regulagem de válvulas",
      "Verificar nível e qualidade do óleo",
      "Inspeção do cabeçote do motor"
    ]
  },
  {
    pattern: "freio",
    keywords: ["chiado", "rangido", "guincho"],
    problem: "Pastilhas de freio desgastadas",
    description: "Chiado ou guincho ao frear indica desgaste crítico das pastilhas de freio.",
    severity: "alta" as SeverityLevel,
    causes: [
      "Desgaste natural das pastilhas",
      "Uso intenso dos freios",
      "Pastilhas de baixa qualidade"
    ],
    suggestions: [
      "Substituir pastilhas de freio imediatamente",
      "Verificar discos de freio",
      "Revisar sistema de freios completo"
    ]
  },
  {
    pattern: "suspensão",
    keywords: ["batida seca", "estalo", "toc-toc"],
    problem: "Amortecedores ou buchas desgastados",
    description: "Batidas secas em lombadas ou buracos indicam problemas na suspensão.",
    severity: "média" as SeverityLevel,
    causes: [
      "Desgaste dos amortecedores",
      "Buchas ressecadas ou rompidas",
      "Molas enfraquecidas"
    ],
    suggestions: [
      "Inspeção completa da suspensão",
      "Substituir amortecedores se necessário",
      "Verificar e trocar buchas desgastadas"
    ]
  },
  {
    pattern: "escapamento",
    keywords: ["estouro", "explosão", "ronco irregular"],
    problem: "Falha no sistema de escapamento",
    description: "Estouros ou ronco irregular podem indicar vazamento ou catalisador danificado.",
    severity: "média" as SeverityLevel,
    causes: [
      "Vazamento no escapamento",
      "Catalisador obstruído",
      "Problemas na combustão"
    ],
    suggestions: [
      "Verificar vazamentos no escapamento",
      "Inspeção do catalisador",
      "Análise do sistema de injeção"
    ]
  },
  {
    pattern: "transmissão",
    keywords: ["rangido", "dificuldade", "trepidação"],
    problem: "Problemas na transmissão",
    description: "Rangidos ou dificuldade ao trocar marchas indicam problemas na transmissão.",
    severity: "alta" as SeverityLevel,
    causes: [
      "Óleo da transmissão vencido",
      "Desgaste da embreagem",
      "Sincronizadores danificados"
    ],
    suggestions: [
      "Trocar óleo da transmissão",
      "Verificar sistema de embreagem",
      "Inspeção da caixa de câmbio"
    ]
  },
  {
    pattern: "correia",
    keywords: ["chiado agudo", "guincho contínuo"],
    problem: "Correia do alternador ou acessórios frouxa",
    description: "Chiado agudo ao acelerar indica correia frouxa ou desgastada.",
    severity: "baixa" as SeverityLevel,
    causes: [
      "Correia desgastada",
      "Tensionador com defeito",
      "Polias desalinhadas"
    ],
    suggestions: [
      "Verificar tensão da correia",
      "Substituir correia se necessário",
      "Inspeção do tensionador"
    ]
  }
]

// Códigos OBD2 comuns
const obdCodesDatabase: { [key: string]: { description: string; severity: SeverityLevel } } = {
  "P0300": { description: "Falha de ignição aleatória detectada", severity: "alta" },
  "P0420": { description: "Eficiência do catalisador abaixo do limite", severity: "média" },
  "P0171": { description: "Sistema muito pobre (Banco 1)", severity: "média" },
  "P0128": { description: "Temperatura do líquido de arrefecimento abaixo da temperatura de operação", severity: "baixa" },
  "P0442": { description: "Vazamento pequeno detectado no sistema EVAP", severity: "baixa" },
  "P0455": { description: "Vazamento grande detectado no sistema EVAP", severity: "média" },
  "P0101": { description: "Problema no sensor de fluxo de ar (MAF)", severity: "média" },
  "P0401": { description: "Fluxo insuficiente de recirculação de gases (EGR)", severity: "baixa" }
}

export default function DiagnosticoSonoroAutomotivo() {
  const router = useRouter()
  
  // Estados de autenticação
  const [user, setUser] = useState<any>(null)
  const [isPremium, setIsPremium] = useState(false)
  const [loading, setLoading] = useState(true)
  
  // Estados principais
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisProgress, setAnalysisProgress] = useState(0)
  const [currentDiagnosis, setCurrentDiagnosis] = useState<Diagnosis | null>(null)
  const [diagnosisHistory, setDiagnosisHistory] = useState<Diagnosis[]>([])
  const [microphoneError, setMicrophoneError] = useState<string | null>(null)
  
  // Estados do veículo
  const [vehicleType, setVehicleType] = useState<string>("carro")
  const [vehicleBrand, setVehicleBrand] = useState<string>("")
  const [vehicleModel, setVehicleModel] = useState<string>("")
  const [audioSource, setAudioSource] = useState<string>("motor")
  
  // Estados OBD2
  const [obdData, setObdData] = useState<OBDData>({
    connected: false,
    codes: []
  })

  const [showSubscriptionDialog, setShowSubscriptionDialog] = useState(false)
  
  // Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Verificar autenticação ao carregar
  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (session) {
        setUser(session.user)
        
        // Buscar status premium
        const { data: profile } = await supabase
          .from("user_profiles")
          .select("has_premium")
          .eq("id", session.user.id)
          .single()
        
        if (profile) {
          setIsPremium(profile.has_premium)
        }
      }
    } catch (error) {
      console.error("Erro ao verificar autenticação:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setIsPremium(false)
    router.push("/auth")
  }

  // Limpar timer ao desmontar
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  // Obter modelos disponíveis baseado no tipo e marca
  const getAvailableModels = () => {
    if (!vehicleBrand) return []
    const brands = vehicleBrands[vehicleType as keyof typeof vehicleBrands] as Record<string, string[]>
    return brands[vehicleBrand] || []
  }

  // Resetar modelo quando marca ou tipo mudar
  useEffect(() => {
    setVehicleModel("")
  }, [vehicleType, vehicleBrand])

  // Verificar se funcionalidade requer premium
  const requiresPremium = (action: string) => {
    if (isPremium) return false
    
    // Limitar funcionalidades gratuitas
    if (action === "analyze" && diagnosisHistory.length >= 3) {
      setShowSubscriptionDialog(true)
      return true
    }
    if (action === "obd2") {
      setShowSubscriptionDialog(true)
      return true
    }
    return false
  }

  // Redirecionar para pagamento
  const handleSubscribe = () => {
    if (!user) {
      router.push("/auth")
      return
    }
    router.push("/payment")
  }

  // Iniciar gravação
  const startRecording = async () => {
    if (!user) {
      router.push("/auth")
      return
    }

    try {
      setMicrophoneError(null)
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" })
        setAudioBlob(audioBlob)
        stream.getTracks().forEach(track => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
      setRecordingTime(0)

      // Timer de gravação
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1)
      }, 1000)
    } catch (error) {
      console.error("Erro ao acessar microfone:", error)
      
      // Tratamento específico de erros
      if (error instanceof Error) {
        if (error.name === "NotAllowedError") {
          setMicrophoneError("permission")
        } else if (error.name === "NotFoundError") {
          setMicrophoneError("notfound")
        } else {
          setMicrophoneError("unknown")
        }
      } else {
        setMicrophoneError("unknown")
      }
    }
  }

  // Parar gravação
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }

  // Analisar áudio
  const analyzeAudio = async () => {
    if (!audioBlob) return
    if (requiresPremium("analyze")) return

    setIsAnalyzing(true)
    setAnalysisProgress(0)

    // Simular análise progressiva
    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval)
          return 100
        }
        return prev + 10
      })
    }, 200)

    // Simular análise de IA (2 segundos)
    await new Promise(resolve => setTimeout(resolve, 2000))

    // Gerar diagnóstico baseado na fonte de áudio selecionada
    const matchedProblem = problemDatabase.find(p => p.pattern === audioSource) || problemDatabase[0]
    
    const diagnosis: Diagnosis = {
      id: Date.now().toString(),
      timestamp: new Date(),
      vehicleType,
      vehicleBrand,
      vehicleModel,
      audioSource,
      problem: matchedProblem.problem,
      description: matchedProblem.description,
      severity: matchedProblem.severity,
      causes: matchedProblem.causes,
      suggestions: matchedProblem.suggestions,
      obdCodes: obdData.connected ? obdData.codes : undefined,
      confidence: Math.floor(Math.random() * 20) + 80 // 80-100%
    }

    setCurrentDiagnosis(diagnosis)
    setDiagnosisHistory(prev => [diagnosis, ...prev])
    setIsAnalyzing(false)
    setAnalysisProgress(0)
  }

  // Conectar OBD2 (simulado)
  const connectOBD2 = () => {
    if (requiresPremium("obd2")) return

    // Simular conexão Bluetooth
    setTimeout(() => {
      const randomCodes = Object.keys(obdCodesDatabase)
        .sort(() => Math.random() - 0.5)
        .slice(0, Math.floor(Math.random() * 3) + 1)

      setObdData({
        connected: true,
        rpm: Math.floor(Math.random() * 3000) + 800,
        temperature: Math.floor(Math.random() * 40) + 80,
        speed: Math.floor(Math.random() * 120),
        fuelLevel: Math.floor(Math.random() * 100),
        codes: randomCodes
      })
    }, 1500)
  }

  // Desconectar OBD2
  const disconnectOBD2 = () => {
    setObdData({
      connected: false,
      codes: []
    })
  }

  // Limpar gravação
  const clearRecording = () => {
    setAudioBlob(null)
    setRecordingTime(0)
    setCurrentDiagnosis(null)
    setMicrophoneError(null)
  }

  // Formatar tempo
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  // Obter cor da severidade
  const getSeverityColor = (severity: SeverityLevel) => {
    switch (severity) {
      case "baixa": return "bg-green-500"
      case "média": return "bg-yellow-500"
      case "alta": return "bg-orange-500"
      case "crítica": return "bg-red-500"
      default: return "bg-gray-500"
    }
  }

  // Obter ícone da severidade
  const getSeverityIcon = (severity: SeverityLevel) => {
    switch (severity) {
      case "baixa": return <CheckCircle className="w-5 h-5" />
      case "média": return <AlertCircle className="w-5 h-5" />
      case "alta": return <XCircle className="w-5 h-5" />
      case "crítica": return <XCircle className="w-5 h-5" />
      default: return <AlertCircle className="w-5 h-5" />
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Car className="w-16 h-16 text-blue-400 animate-pulse mx-auto mb-4" />
          <p className="text-white">Carregando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Car className="w-12 h-12 text-blue-400" />
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                Diagnóstico Sonoro Automotivo
              </h1>
            </div>

            {/* Menu do usuário */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="border-slate-600 text-white hover:bg-slate-700">
                    <User className="w-4 h-4 mr-2" />
                    {user.email?.split("@")[0]}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-slate-800 border-slate-700 text-white">
                  <DropdownMenuLabel>Minha Conta</DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-slate-700" />
                  <DropdownMenuItem onClick={() => router.push("/account")} className="hover:bg-slate-700 cursor-pointer">
                    <User className="w-4 h-4 mr-2" />
                    Ver perfil
                  </DropdownMenuItem>
                  {!isPremium && (
                    <DropdownMenuItem onClick={() => router.push("/payment")} className="hover:bg-slate-700 cursor-pointer">
                      <Crown className="w-4 h-4 mr-2 text-yellow-400" />
                      Assinar Premium
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator className="bg-slate-700" />
                  <DropdownMenuItem onClick={handleLogout} className="hover:bg-slate-700 cursor-pointer text-red-400">
                    <LogOut className="w-4 h-4 mr-2" />
                    Sair
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button onClick={() => router.push("/auth")} className="bg-blue-600 hover:bg-blue-700">
                <User className="w-4 h-4 mr-2" />
                Entrar
              </Button>
            )}
          </div>
          
          <p className="text-lg text-slate-300">
            Análise inteligente de problemas mecânicos através do som do veículo
          </p>
          
          {/* Badge Premium */}
          <div className="mt-4 flex items-center justify-center gap-3">
            {isPremium ? (
              <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-4 py-2 text-sm">
                <Crown className="w-4 h-4 mr-2" />
                Assinatura Premium Ativa
              </Badge>
            ) : (
              <Button
                onClick={handleSubscribe}
                className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
              >
                <Crown className="w-4 h-4 mr-2" />
                Assinar Premium - R$ 6,99
              </Button>
            )}
          </div>
        </div>

        {/* Dialog de Assinatura */}
        <Dialog open={showSubscriptionDialog} onOpenChange={setShowSubscriptionDialog}>
          <DialogContent className="bg-slate-800 border-slate-700 text-white">
            <DialogHeader>
              <DialogTitle className="text-2xl flex items-center gap-2">
                <Crown className="w-6 h-6 text-yellow-500" />
                Assinatura Premium
              </DialogTitle>
              <DialogDescription className="text-slate-300">
                Desbloqueie todos os recursos do aplicativo
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              {/* Preço */}
              <div className="text-center p-6 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-lg border border-yellow-500/30">
                <p className="text-sm text-slate-300 mb-2">Compra única</p>
                <p className="text-5xl font-bold text-white mb-2">R$ 6,99</p>
                <p className="text-sm text-slate-400">Acesso vitalício a todos os recursos</p>
              </div>

              {/* Recursos Premium */}
              <div className="space-y-3">
                <h4 className="font-semibold text-white mb-3">Recursos inclusos:</h4>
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
                      <p className="text-white font-medium">Integração OBD2 completa</p>
                      <p className="text-sm text-slate-400">Conecte dispositivos via Bluetooth</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-white font-medium">Histórico completo</p>
                      <p className="text-sm text-slate-400">Acesse todos os diagnósticos anteriores</p>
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
                      <p className="text-sm text-slate-400">Novos recursos sem custo adicional</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Botão de compra */}
              <Button
                onClick={handleSubscribe}
                className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-semibold py-6 text-lg"
              >
                <Crown className="w-5 h-5 mr-2" />
                Assinar por R$ 6,99
              </Button>

              <p className="text-xs text-center text-slate-400">
                Pagamento único • Sem renovação automática • Acesso vitalício
              </p>
            </div>
          </DialogContent>
        </Dialog>

        <Tabs defaultValue="diagnostico" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8 bg-slate-800/50">
            <TabsTrigger value="diagnostico" className="data-[state=active]:bg-blue-600">
              <Activity className="w-4 h-4 mr-2" />
              Diagnóstico
            </TabsTrigger>
            <TabsTrigger value="obd2" className="data-[state=active]:bg-blue-600">
              <Bluetooth className="w-4 h-4 mr-2" />
              OBD2
              {!isPremium && <Lock className="w-3 h-3 ml-2" />}
            </TabsTrigger>
            <TabsTrigger value="historico" className="data-[state=active]:bg-blue-600">
              <History className="w-4 h-4 mr-2" />
              Histórico
            </TabsTrigger>
          </TabsList>

          {/* Aba Diagnóstico */}
          <TabsContent value="diagnostico" className="space-y-6">
            {/* Alerta versão gratuita */}
            {!isPremium && diagnosisHistory.length >= 2 && (
              <Alert className="bg-yellow-900/20 border-yellow-500">
                <AlertCircle className="h-5 w-5 text-yellow-400" />
                <AlertTitle className="text-white font-semibold">
                  Limite de diagnósticos gratuitos
                </AlertTitle>
                <AlertDescription className="text-slate-300">
                  Você tem {3 - diagnosisHistory.length} diagnóstico(s) gratuito(s) restante(s). 
                  Assine o Premium para diagnósticos ilimitados!
                </AlertDescription>
              </Alert>
            )}

            {/* Alerta de erro do microfone */}
            {microphoneError && (
              <Alert className="bg-red-900/20 border-red-500">
                <AlertCircle className="h-5 w-5 text-red-400" />
                <AlertTitle className="text-white font-semibold">
                  {microphoneError === "permission" && "Permissão do microfone negada"}
                  {microphoneError === "notfound" && "Microfone não encontrado"}
                  {microphoneError === "unknown" && "Erro ao acessar microfone"}
                </AlertTitle>
                <AlertDescription className="text-slate-300">
                  {microphoneError === "permission" && (
                    <div className="space-y-2 mt-2">
                      <p>Para usar o diagnóstico sonoro, você precisa permitir o acesso ao microfone.</p>
                      <p className="font-semibold">Como permitir:</p>
                      <ol className="list-decimal list-inside space-y-1 ml-2">
                        <li>Clique no ícone de cadeado ou informação na barra de endereço do navegador</li>
                        <li>Procure por "Microfone" nas permissões</li>
                        <li>Altere para "Permitir"</li>
                        <li>Recarregue a página e tente novamente</li>
                      </ol>
                    </div>
                  )}
                  {microphoneError === "notfound" && (
                    <p>Nenhum microfone foi detectado no seu dispositivo. Conecte um microfone e tente novamente.</p>
                  )}
                  {microphoneError === "unknown" && (
                    <p>Ocorreu um erro inesperado ao tentar acessar o microfone. Verifique as configurações do navegador e tente novamente.</p>
                  )}
                </AlertDescription>
              </Alert>
            )}

            {/* Informações do Veículo */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Informações do Veículo</CardTitle>
                <CardDescription className="text-slate-400">
                  Preencha os dados do veículo para um diagnóstico mais preciso
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="vehicleType" className="text-white">Tipo</Label>
                    <Select value={vehicleType} onValueChange={setVehicleType}>
                      <SelectTrigger id="vehicleType" className="bg-slate-700 border-slate-600 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-700 border-slate-600">
                        <SelectItem value="carro">Carro</SelectItem>
                        <SelectItem value="moto">Moto</SelectItem>
                        <SelectItem value="caminhao">Caminhão</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vehicleBrand" className="text-white">Marca</Label>
                    <Select value={vehicleBrand} onValueChange={setVehicleBrand}>
                      <SelectTrigger id="vehicleBrand" className="bg-slate-700 border-slate-600 text-white">
                        <SelectValue placeholder="Selecione a marca" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-700 border-slate-600">
                        {Object.keys(vehicleBrands[vehicleType as keyof typeof vehicleBrands]).map((brand) => (
                          <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vehicleModel" className="text-white">Modelo</Label>
                    <Select 
                      value={vehicleModel} 
                      onValueChange={setVehicleModel}
                      disabled={!vehicleBrand}
                    >
                      <SelectTrigger id="vehicleModel" className="bg-slate-700 border-slate-600 text-white">
                        <SelectValue placeholder={vehicleBrand ? "Selecione o modelo" : "Selecione a marca primeiro"} />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-700 border-slate-600">
                        {getAvailableModels().map((model) => (
                          <SelectItem key={model} value={model}>{model}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="audioSource" className="text-white">Fonte do Som</Label>
                  <Select value={audioSource} onValueChange={setAudioSource}>
                    <SelectTrigger id="audioSource" className="bg-slate-700 border-slate-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600">
                      <SelectItem value="motor">Motor</SelectItem>
                      <SelectItem value="freio">Freios</SelectItem>
                      <SelectItem value="suspensão">Suspensão</SelectItem>
                      <SelectItem value="escapamento">Escapamento</SelectItem>
                      <SelectItem value="transmissão">Transmissão</SelectItem>
                      <SelectItem value="correia">Correias</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Gravação de Áudio */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Gravação de Áudio</CardTitle>
                <CardDescription className="text-slate-400">
                  Grave o som do veículo para análise
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col items-center gap-6">
                  {/* Botão de gravação */}
                  <div className="relative">
                    <Button
                      size="lg"
                      onClick={isRecording ? stopRecording : startRecording}
                      disabled={isAnalyzing}
                      className={`w-32 h-32 rounded-full transition-all duration-300 ${
                        isRecording
                          ? "bg-red-600 hover:bg-red-700 animate-pulse"
                          : "bg-blue-600 hover:bg-blue-700"
                      }`}
                    >
                      {isRecording ? (
                        <MicOff className="w-12 h-12" />
                      ) : (
                        <Mic className="w-12 h-12" />
                      )}
                    </Button>
                    {isRecording && (
                      <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-center">
                        <p className="text-2xl font-mono font-bold text-red-400">
                          {formatTime(recordingTime)}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Status */}
                  <div className="text-center">
                    <p className="text-lg font-semibold text-white">
                      {isRecording ? "Gravando..." : audioBlob ? "Gravação concluída" : "Pronto para gravar"}
                    </p>
                    <p className="text-sm text-slate-400 mt-1">
                      {isRecording
                        ? "Clique novamente para parar"
                        : audioBlob
                        ? "Clique em 'Analisar' para diagnóstico"
                        : "Clique no microfone para iniciar"}
                    </p>
                  </div>

                  {/* Ações */}
                  {audioBlob && !isRecording && (
                    <div className="flex gap-3">
                      <Button
                        onClick={analyzeAudio}
                        disabled={isAnalyzing}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Activity className="w-4 h-4 mr-2" />
                        Analisar Áudio
                      </Button>
                      <Button
                        onClick={clearRecording}
                        disabled={isAnalyzing}
                        variant="outline"
                        className="border-slate-600 text-white hover:bg-slate-700"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Limpar
                      </Button>
                    </div>
                  )}
                </div>

                {/* Progresso da análise */}
                {isAnalyzing && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm text-slate-400">
                      <span>Analisando padrões sonoros...</span>
                      <span>{analysisProgress}%</span>
                    </div>
                    <Progress value={analysisProgress} className="h-2" />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Resultado do Diagnóstico */}
            {currentDiagnosis && (
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-white text-2xl mb-2">
                        Resultado do Diagnóstico
                      </CardTitle>
                      <CardDescription className="text-slate-400">
                        {new Date(currentDiagnosis.timestamp).toLocaleString("pt-BR")}
                      </CardDescription>
                    </div>
                    <Badge
                      className={`${getSeverityColor(currentDiagnosis.severity)} text-white px-3 py-1`}
                    >
                      {currentDiagnosis.severity.toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Confiança */}
                  <div className="flex items-center gap-3 p-4 bg-slate-700/50 rounded-lg">
                    <Activity className="w-6 h-6 text-blue-400" />
                    <div className="flex-1">
                      <p className="text-sm text-slate-400">Confiança do diagnóstico</p>
                      <p className="text-2xl font-bold text-white">{currentDiagnosis.confidence}%</p>
                    </div>
                  </div>

                  {/* Problema identificado */}
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      {getSeverityIcon(currentDiagnosis.severity)}
                      <h3 className="text-xl font-semibold text-white">
                        {currentDiagnosis.problem}
                      </h3>
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      {currentDiagnosis.description}
                    </p>
                  </div>

                  <Separator className="bg-slate-700" />

                  {/* Possíveis causas */}
                  <div>
                    <h4 className="text-lg font-semibold text-white mb-3">Possíveis Causas</h4>
                    <ul className="space-y-2">
                      {currentDiagnosis.causes.map((cause, index) => (
                        <li key={index} className="flex items-start gap-2 text-slate-300">
                          <span className="text-blue-400 mt-1">•</span>
                          <span>{cause}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Separator className="bg-slate-700" />

                  {/* Sugestões de manutenção */}
                  <div>
                    <h4 className="text-lg font-semibold text-white mb-3">
                      Sugestões de Manutenção
                    </h4>
                    <ul className="space-y-2">
                      {currentDiagnosis.suggestions.map((suggestion, index) => (
                        <li key={index} className="flex items-start gap-2 text-slate-300">
                          <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                          <span>{suggestion}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Códigos OBD2 se disponíveis */}
                  {currentDiagnosis.obdCodes && currentDiagnosis.obdCodes.length > 0 && (
                    <>
                      <Separator className="bg-slate-700" />
                      <div>
                        <h4 className="text-lg font-semibold text-white mb-3">
                          Códigos OBD2 Detectados
                        </h4>
                        <div className="space-y-2">
                          {currentDiagnosis.obdCodes.map((code) => (
                            <div
                              key={code}
                              className="p-3 bg-slate-700/50 rounded-lg flex items-start gap-3"
                            >
                              <Badge variant="outline" className="border-orange-500 text-orange-400">
                                {code}
                              </Badge>
                              <div className="flex-1">
                                <p className="text-white font-medium">
                                  {obdCodesDatabase[code]?.description}
                                </p>
                                <p className="text-sm text-slate-400 mt-1">
                                  Severidade: {obdCodesDatabase[code]?.severity}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {/* Informações do veículo */}
                  <Separator className="bg-slate-700" />
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-slate-400">Tipo</p>
                      <p className="text-white font-medium capitalize">{currentDiagnosis.vehicleType}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Marca</p>
                      <p className="text-white font-medium">{currentDiagnosis.vehicleBrand || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Modelo</p>
                      <p className="text-white font-medium">{currentDiagnosis.vehicleModel || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Fonte</p>
                      <p className="text-white font-medium capitalize">{currentDiagnosis.audioSource}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Aba OBD2 */}
          <TabsContent value="obd2" className="space-y-6">
            {!isPremium && (
              <Alert className="bg-yellow-900/20 border-yellow-500">
                <Lock className="h-5 w-5 text-yellow-400" />
                <AlertTitle className="text-white font-semibold">
                  Recurso Premium
                </AlertTitle>
                <AlertDescription className="text-slate-300">
                  A integração OBD2 está disponível apenas para assinantes Premium.
                  Assine agora por apenas R$ 6,99 e tenha acesso completo!
                </AlertDescription>
              </Alert>
            )}

            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Conexão OBD2 via Bluetooth</CardTitle>
                <CardDescription className="text-slate-400">
                  Conecte um dispositivo OBD2 para diagnósticos complementares
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Status da conexão */}
                <div className="flex items-center justify-between p-4 bg-slate-700/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Bluetooth className={`w-6 h-6 ${obdData.connected ? "text-blue-400" : "text-slate-500"}`} />
                    <div>
                      <p className="text-white font-semibold">
                        {obdData.connected ? "Conectado" : "Desconectado"}
                      </p>
                      <p className="text-sm text-slate-400">
                        {obdData.connected ? "Dispositivo ELM327" : "Nenhum dispositivo conectado"}
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={obdData.connected ? disconnectOBD2 : connectOBD2}
                    disabled={!isPremium}
                    className={obdData.connected ? "bg-red-600 hover:bg-red-700" : "bg-blue-600 hover:bg-blue-700"}
                  >
                    {obdData.connected ? "Desconectar" : "Conectar"}
                  </Button>
                </div>

                {/* Dados em tempo real */}
                {obdData.connected && isPremium && (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-4 bg-slate-700/50 rounded-lg text-center">
                        <p className="text-sm text-slate-400 mb-1">RPM</p>
                        <p className="text-2xl font-bold text-white">{obdData.rpm}</p>
                      </div>
                      <div className="p-4 bg-slate-700/50 rounded-lg text-center">
                        <p className="text-sm text-slate-400 mb-1">Temperatura</p>
                        <p className="text-2xl font-bold text-white">{obdData.temperature}°C</p>
                      </div>
                      <div className="p-4 bg-slate-700/50 rounded-lg text-center">
                        <p className="text-sm text-slate-400 mb-1">Velocidade</p>
                        <p className="text-2xl font-bold text-white">{obdData.speed} km/h</p>
                      </div>
                      <div className="p-4 bg-slate-700/50 rounded-lg text-center">
                        <p className="text-sm text-slate-400 mb-1">Combustível</p>
                        <p className="text-2xl font-bold text-white">{obdData.fuelLevel}%</p>
                      </div>
                    </div>

                    {/* Códigos de falha */}
                    {obdData.codes.length > 0 ? (
                      <div>
                        <h4 className="text-lg font-semibold text-white mb-4">
                          Códigos de Falha Detectados ({obdData.codes.length})
                        </h4>
                        <div className="space-y-3">
                          {obdData.codes.map((code) => (
                            <Alert key={code} className="bg-slate-700/50 border-orange-500">
                              <AlertCircle className="h-5 w-5 text-orange-400" />
                              <AlertTitle className="text-white font-semibold">
                                {code}
                              </AlertTitle>
                              <AlertDescription className="text-slate-300">
                                {obdCodesDatabase[code]?.description}
                                <Badge
                                  className={`ml-2 ${getSeverityColor(obdCodesDatabase[code]?.severity || "baixa")}`}
                                >
                                  {obdCodesDatabase[code]?.severity}
                                </Badge>
                              </AlertDescription>
                            </Alert>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <Alert className="bg-green-900/20 border-green-500">
                        <CheckCircle className="h-5 w-5 text-green-400" />
                        <AlertTitle className="text-white">Nenhum código de falha</AlertTitle>
                        <AlertDescription className="text-slate-300">
                          O sistema não detectou códigos de falha ativos no momento.
                        </AlertDescription>
                      </Alert>
                    )}
                  </>
                )}

                {/* Instruções */}
                {!obdData.connected && isPremium && (
                  <Alert className="bg-blue-900/20 border-blue-500">
                    <Info className="h-5 w-5 text-blue-400" />
                    <AlertTitle className="text-white">Como conectar</AlertTitle>
                    <AlertDescription className="text-slate-300">
                      <ol className="list-decimal list-inside space-y-1 mt-2">
                        <li>Conecte o dispositivo OBD2 na porta do veículo</li>
                        <li>Ligue a ignição do veículo</li>
                        <li>Ative o Bluetooth no seu dispositivo</li>
                        <li>Clique em "Conectar" e selecione o dispositivo ELM327</li>
                      </ol>
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Aba Histórico */}
          <TabsContent value="historico" className="space-y-6">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Histórico de Diagnósticos</CardTitle>
                <CardDescription className="text-slate-400">
                  {diagnosisHistory.length} diagnóstico(s) realizado(s)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {diagnosisHistory.length === 0 ? (
                  <div className="text-center py-12">
                    <History className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                    <p className="text-slate-400 text-lg">Nenhum diagnóstico realizado ainda</p>
                    <p className="text-slate-500 text-sm mt-2">
                      Grave um áudio na aba "Diagnóstico" para começar
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {diagnosisHistory.map((diagnosis) => (
                      <div
                        key={diagnosis.id}
                        className="p-4 bg-slate-700/50 rounded-lg border border-slate-600 hover:border-slate-500 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h4 className="text-lg font-semibold text-white mb-1">
                              {diagnosis.problem}
                            </h4>
                            <p className="text-sm text-slate-400">
                              {new Date(diagnosis.timestamp).toLocaleString("pt-BR")}
                            </p>
                          </div>
                          <Badge className={`${getSeverityColor(diagnosis.severity)} text-white`}>
                            {diagnosis.severity}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                          <div>
                            <p className="text-slate-400">Veículo</p>
                            <p className="text-white font-medium capitalize">
                              {diagnosis.vehicleType}
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-400">Marca</p>
                            <p className="text-white font-medium">
                              {diagnosis.vehicleBrand || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-400">Fonte</p>
                            <p className="text-white font-medium capitalize">
                              {diagnosis.audioSource}
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-400">Confiança</p>
                            <p className="text-white font-medium">{diagnosis.confidence}%</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
