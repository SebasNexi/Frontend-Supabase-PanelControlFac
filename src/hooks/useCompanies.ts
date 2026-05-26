// src/hooks/useCompanies.ts
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Database } from '../types/database.types'

type Company = Database['public']['Views']['companies_complete']['Row']

export const useCompanies = () => {
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchCompanies = async () => {
    setLoading(true)
    setError(null)
    
    console.log('🔍 Fetching companies from companies_complete...')
    
    const { data, error } = await supabase
      .from('companies_complete')
      .select('*')
      .order('legal_name', { ascending: true })

    console.log('📊 Data:', data)
    console.log('❌ Error:', error)

    if (error) {
      setError(error.message)
      console.error('Error fetching companies:', error)
    } else {
      setCompanies(data || [])
    }
    
    setLoading(false)
  }

  useEffect(() => {
    fetchCompanies()
  }, [])

  return {
    companies,
    loading,
    error,
    refresh: fetchCompanies
  }
}