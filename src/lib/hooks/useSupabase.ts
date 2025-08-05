import { useEffect, useState } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { supabase } from '../supabase'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Obtener sesión inicial
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Escuchar cambios de autenticación
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  const signInWithEmail = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { data, error }
  }

  const signUpWithEmail = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })
    return { data, error }
  }

  const signInWithGoogle = async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    })
    return { data, error }
  }

  return {
    user,
    session,
    loading,
    signOut,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
  }
}

export function useProjects() {
  const [projects, setProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('project_stats')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching projects:', error)
      // Fallback to basic projects table if view doesn't exist
      const { data: basicData, error: basicError } = await supabase
        .from('projects')
        .select(`
          *,
          clients (
            id,
            name,
            company,
            email
          )
        `)
        .order('created_at', { ascending: false })
      
      if (basicError) {
        console.error('Error fetching basic projects:', basicError)
      } else {
        setProjects(basicData || [])
      }
    } else {
      setProjects(data || [])
    }
    setLoading(false)
  }

  const createProject = async (project: any) => {
    const { data, error } = await supabase
      .from('projects')
      .insert([project])
      .select()

    if (error) {
      console.error('Error creating project:', error)
      return { data: null, error }
    }

    await fetchProjects()
    return { data, error: null }
  }

  const updateProject = async (id: string, updates: any) => {
    const { data, error } = await supabase
      .from('projects')
      .update(updates)
      .eq('id', id)
      .select()

    if (error) {
      console.error('Error updating project:', error)
      return { data: null, error }
    }

    await fetchProjects()
    return { data, error: null }
  }

  const deleteProject = async (id: string) => {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting project:', error)
      return { error }
    }

    await fetchProjects()
    return { error: null }
  }

  return {
    projects,
    loading,
    fetchProjects,
    createProject,
    updateProject,
    deleteProject,
  }
}

export function useClients() {
  const [clients, setClients] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchClients()
  }, [])

  const fetchClients = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching clients:', error)
    } else {
      setClients(data || [])
    }
    setLoading(false)
  }

  const createClient = async (client: any) => {
    const { data, error } = await supabase
      .from('clients')
      .insert([client])
      .select()

    if (error) {
      console.error('Error creating client:', error)
      return { data: null, error }
    }

    await fetchClients()
    return { data, error: null }
  }

  const updateClient = async (id: string, updates: any) => {
    const { data, error } = await supabase
      .from('clients')
      .update(updates)
      .eq('id', id)
      .select()

    if (error) {
      console.error('Error updating client:', error)
      return { data: null, error }
    }

    await fetchClients()
    return { data, error: null }
  }

  const deleteClient = async (id: string) => {
    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting client:', error)
      return { error }
    }

    await fetchClients()
    return { error: null }
  }

  return {
    clients,
    loading,
    fetchClients,
    createClient,
    updateClient,
    deleteClient,
  }
}

export function useTasks() {
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('task_details')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching tasks:', error)
      // Fallback to basic tasks table if view doesn't exist
      const { data: basicData, error: basicError } = await supabase
        .from('tasks')
        .select(`
          *,
          projects (
            id,
            name,
            project_key,
            color
          )
        `)
        .order('created_at', { ascending: false })
      
      if (basicError) {
        console.error('Error fetching basic tasks:', basicError)
      } else {
        setTasks(basicData || [])
      }
    } else {
      setTasks(data || [])
    }
    setLoading(false)
  }

  const createTask = async (task: any) => {
    const { data, error } = await supabase
      .from('tasks')
      .insert([task])
      .select()

    if (error) {
      console.error('Error creating task:', error)
      return { data: null, error }
    }

    await fetchTasks()
    return { data, error: null }
  }

  const updateTask = async (id: string, updates: any) => {
    const { data, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', id)
      .select()

    if (error) {
      console.error('Error updating task:', error)
      return { data: null, error }
    }

    await fetchTasks()
    return { data, error: null }
  }

  const deleteTask = async (id: string) => {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting task:', error)
      return { error }
    }

    await fetchTasks()
    return { error: null }
  }

  return {
    tasks,
    loading,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
  }
}

export function useFinances() {
  const [finances, setFinances] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchFinances()
  }, [])

  const fetchFinances = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase
        .from('finances')
        .select('*')
        .order('date', { ascending: false })

      if (error) {
        console.error('Error fetching finances:', error)
        setError(error.message)
        setFinances([])
      } else {
        setFinances(data || [])
      }
    } catch (err) {
      console.error('Unexpected error:', err)
      setError('Failed to load finances')
      setFinances([])
    } finally {
      setLoading(false)
    }
  }

  const createFinance = async (finance: any) => {
    const { data, error } = await supabase
      .from('finances')
      .insert([finance])
      .select()

    if (error) {
      console.error('Error creating finance:', error)
      return { data: null, error }
    }

    await fetchFinances()
    return { data, error: null }
  }

  const updateFinance = async (id: string, updates: any) => {
    const { data, error } = await supabase
      .from('finances')
      .update(updates)
      .eq('id', id)
      .select()

    if (error) {
      console.error('Error updating finance:', error)
      return { data: null, error }
    }

    await fetchFinances()
    return { data, error: null }
  }

  const deleteFinance = async (id: string) => {
    const { error } = await supabase
      .from('finances')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting finance:', error)
      return { error }
    }

    await fetchFinances()
    return { error: null }
  }

  return {
    finances,
    loading,
    error,
    fetchFinances,
    createFinance,
    updateFinance,
    deleteFinance,
  }
}

export function useDebts() {
  const [debts, setDebts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchDebts()
  }, [])

  const fetchDebts = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase
        .from('debts')
        .select('*')
        .order('due_date', { ascending: true })

      if (error) {
        console.error('Error fetching debts:', error)
        setError(error.message)
        setDebts([])
      } else {
        setDebts(data || [])
      }
    } catch (err) {
      console.error('Unexpected error:', err)
      setError('Failed to load debts')
      setDebts([])
    } finally {
      setLoading(false)
    }
  }

  const createDebt = async (debt: any) => {
    const { data, error } = await supabase
      .from('debts')
      .insert([debt])
      .select()

    if (error) {
      console.error('Error creating debt:', error)
      return { data: null, error }
    }

    await fetchDebts()
    return { data, error: null }
  }

  const updateDebt = async (id: string, updates: any) => {
    const { data, error } = await supabase
      .from('debts')
      .update(updates)
      .eq('id', id)
      .select()

    if (error) {
      console.error('Error updating debt:', error)
      return { data: null, error }
    }

    await fetchDebts()
    return { data, error: null }
  }

  const deleteDebt = async (id: string) => {
    const { error } = await supabase
      .from('debts')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting debt:', error)
      return { error }
    }

    await fetchDebts()
    return { error: null }
  }

  const makePayment = async (debtId: string, amount: number, paymentDate: string, paymentMethod: string, notes?: string, userId?: string) => {
    const { data, error } = await supabase
      .from('debt_payments')
      .insert([{
        debt_id: debtId,
        amount,
        payment_date: paymentDate,
        payment_method: paymentMethod,
        notes,
        user_id: userId
      }])
      .select()

    if (error) {
      console.error('Error making payment:', error)
      return { data: null, error }
    }

    await fetchDebts()
    return { data, error: null }
  }

  return {
    debts,
    loading,
    error,
    fetchDebts,
    createDebt,
    updateDebt,
    deleteDebt,
    makePayment,
  }
}

export function useReceivables() {
  const [receivables, setReceivables] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchReceivables()
  }, [])

  const fetchReceivables = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase
        .from('receivables')
        .select('*')
        .order('due_date', { ascending: true })

      if (error) {
        console.error('Error fetching receivables:', error)
        setError(error.message)
        setReceivables([])
      } else {
        setReceivables(data || [])
      }
    } catch (err) {
      console.error('Unexpected error:', err)
      setError('Failed to load receivables')
      setReceivables([])
    } finally {
      setLoading(false)
    }
  }

  const createReceivable = async (receivable: any) => {
    const { data, error } = await supabase
      .from('receivables')
      .insert([receivable])
      .select()

    if (error) {
      console.error('Error creating receivable:', error)
      return { data: null, error }
    }

    await fetchReceivables()
    return { data, error: null }
  }

  const updateReceivable = async (id: string, updates: any) => {
    const { data, error } = await supabase
      .from('receivables')
      .update(updates)
      .eq('id', id)
      .select()

    if (error) {
      console.error('Error updating receivable:', error)
      return { data: null, error }
    }

    await fetchReceivables()
    return { data, error: null }
  }

  const deleteReceivable = async (id: string) => {
    const { error } = await supabase
      .from('receivables')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting receivable:', error)
      return { error }
    }

    await fetchReceivables()
    return { error: null }
  }

  const receivePayment = async (receivableId: string, amount: number, paymentDate: string, paymentMethod: string, notes?: string, userId?: string) => {
    const { data, error } = await supabase
      .from('receivable_payments')
      .insert([{
        receivable_id: receivableId,
        amount,
        payment_date: paymentDate,
        payment_method: paymentMethod,
        notes,
        user_id: userId
      }])
      .select()

    if (error) {
      console.error('Error recording payment:', error)
      return { data: null, error }
    }

    await fetchReceivables()
    return { data, error: null }
  }

  return {
    receivables,
    loading,
    error,
    fetchReceivables,
    createReceivable,
    updateReceivable,
    deleteReceivable,
    receivePayment,
  }
}