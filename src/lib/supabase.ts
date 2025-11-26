import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Tipos do banco de dados
export interface UserProfile {
  id: string
  email: string
  full_name?: string
  created_at: string
  has_premium: boolean
  premium_purchased_at?: string
}

export interface Purchase {
  id: string
  user_id: string
  amount: number
  currency: string
  payment_method: string
  payment_status: 'pending' | 'completed' | 'failed'
  payment_provider: 'stripe' | 'mercadopago' | 'paypal'
  transaction_id?: string
  created_at: string
}
