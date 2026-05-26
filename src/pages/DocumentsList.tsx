// src/pages/DocumentsList.tsx
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import * as XLSX from 'xlsx'
import type { Database } from '../types/database.types'
import './Dashboard.css'

// Usar la vista documents_complete
type DocumentComplete = Database['public']['Views']['documents_complete']['Row']

export default function DocumentsList() {
  console.log('🟢 DocumentsList component mounted')
  
  const { user } = useAuth()

  const [documents, setDocuments] = useState<DocumentComplete[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [resolvedSearchTerm, setResolvedSearchTerm] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  
  // Filtros de estado (state_type) - VALORES REALES DE LA BD
  const [statusFilter, setStatusFilter] = useState<'all' | 'Registrado' | 'Enviado' | 'Rechazado'>('all')
  
  // Paginación
  const [currentPage, setCurrentPage] = useState(1)
  const [currentResolvedPage, setCurrentResolvedPage] = useState(1)
  const [itemsPerPage] = useState(30)

  // ========== Obtener nombre del usuario logueado ==========
  const getCurrentUserName = () => {
    let userName = 'admin'  // valor por defecto en minúsculas
    
    if (user?.user_metadata?.full_name) {
      userName = user.user_metadata.full_name
    } else if (user?.email) {
      // Extraer nombre del email (antes del @)
      userName = user.email.split('@')[0]
    }
    
    // Convertir a minúsculas para consistencia con la BD
    userName = userName.toLowerCase()
    
    // Mapear nombres especiales
    const nameMap: { [key: string]: string } = {
      'admin': 'admin',
      'administrador': 'admin',
      'gino': 'gino',
      'micaela': 'micaela',
      'sebastian': 'Sebastián', 
    }
    
    return nameMap[userName] || userName
  }

  const fetchDocuments = async () => {
    setLoading(true)
    setError(null)
    
    console.log('🔍 Fetching documents from documents_complete...')
    
    const { data, error } = await supabase
      .from('documents_complete')
      .select('*')
      .order('date_of_issue', { ascending: false })

    console.log('📊 Data:', data)
    console.log('❌ Error:', error)
    console.log('📝 Cantidad:', data?.length)

    if (error) {
      setError(error.message)
      console.error('Error fetching documents:', error)
    } else {
      setDocuments(data || [])
    }
    
    setLoading(false)
  }

  useEffect(() => {
    fetchDocuments()
  }, [refreshKey])

  const refresh = () => setRefreshKey(prev => prev + 1)

  // Filtrar documentos por búsqueda y estado (state_type)
  const filteredDocuments = documents.filter(doc => {
    // Filtro de búsqueda
    const search = searchTerm.toLowerCase()
    const matchesSearch = (
      (doc.series?.toLowerCase() || '').includes(search) ||
      (doc.number?.toLowerCase() || '').includes(search) ||
      (doc.customer_name?.toLowerCase() || '').includes(search) ||
      (doc.document_type_id?.toLowerCase() || '').includes(search) ||
      (doc.legal_name?.toLowerCase() || '').includes(search) ||
      (doc.document_number?.toLowerCase() || '').includes(search) ||
      (doc.person_resol_document?.toLowerCase() || '').includes(search)
    )
    
    // Filtro de estado (state_type)
    const matchesStatus = statusFilter === 'all' ? true : doc.state_type === statusFilter
    
    return matchesSearch && matchesStatus
  })

  // Separar documentos: pendientes vs resueltos
  const pendingDocuments = filteredDocuments.filter(doc => 
    doc.document_status_resol === null || 
    doc.document_status_resol === '02'  // 'Por revisar'
  )
  
  const resolvedDocuments = filteredDocuments.filter(doc => 
    doc.document_status_resol === '01' ||  // 'Resuelto'
    doc.document_status_resol === '03'     // 'No se puede resolver'
  )

  // ========== FILTRADO ESPECÍFICO PARA DOCUMENTOS RESUELTOS ==========
  const filteredResolvedDocuments = resolvedDocuments.filter(doc => {
    const search = resolvedSearchTerm.toLowerCase()
    return (
      (doc.customer_name?.toLowerCase() || '').includes(search) ||
      (doc.legal_name?.toLowerCase() || '').includes(search) ||
      (doc.document_number?.toLowerCase() || '').includes(search) ||
      (doc.series?.toLowerCase() || '').includes(search) ||
      (doc.number?.toLowerCase() || '').includes(search) ||
      (doc.person_resol_document?.toLowerCase() || '').includes(search)
    )
  })

  // Paginación para pendientes
  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentPendingItems = pendingDocuments.slice(indexOfFirstItem, indexOfLastItem)
  const totalPendingPages = Math.ceil(pendingDocuments.length / itemsPerPage)

  // Paginación para resueltos (usando filteredResolvedDocuments)
  const indexOfLastResolvedItem = currentResolvedPage * itemsPerPage
  const indexOfFirstResolvedItem = indexOfLastResolvedItem - itemsPerPage
  const currentResolvedItems = filteredResolvedDocuments.slice(indexOfFirstResolvedItem, indexOfLastResolvedItem)
  const totalResolvedPages = Math.ceil(filteredResolvedDocuments.length / itemsPerPage)

  // Resetear páginas al buscar o cambiar filtro
  useEffect(() => {
    setCurrentPage(1)
    setCurrentResolvedPage(1)
  }, [searchTerm, statusFilter, resolvedSearchTerm])

  const goToPreviousPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1)
  }
  
  const goToNextPage = () => {
    if (currentPage < totalPendingPages) setCurrentPage(currentPage + 1)
  }

  const goToPreviousResolvedPage = () => {
    if (currentResolvedPage > 1) setCurrentResolvedPage(currentResolvedPage - 1)
  }
  
  const goToNextResolvedPage = () => {
    if (currentResolvedPage < totalResolvedPages) setCurrentResolvedPage(currentResolvedPage + 1)
  }

  // ========== FUNCIÓN PARA EXPORTAR A EXCEL ==========
  const exportToExcel = () => {
    const excelData = filteredResolvedDocuments.map(doc => ({
      'Tipo': getDocumentTypeLabel(doc.document_type_id),
      'Documento': `${doc.series || ''}-${doc.number || ''}`,
      'Fecha': doc.date_of_issue || '-',
      'Cliente': doc.customer_name || '-',
      'Razón Social': doc.legal_name || '-',
      'RUC': doc.document_number || '-',
      'Estado Doc.': getStateTypeLabel(doc.state_type),
      'Estado Res.': getResolStatusLabel(doc.document_status_resol),
      'Revisado por': doc.person_resol_document || '-',
      'Resp. Regularize': doc.response_regularize_shipping || '-',
      'Soap Response': doc.soap_shipping_response || '-'
    }))

    const worksheet = XLSX.utils.json_to_sheet(excelData)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Documentos Resueltos')
    const fileName = `documentos_resueltos_${new Date().toISOString().split('T')[0]}.xlsx`
    XLSX.writeFile(workbook, fileName)
  }

  // ========== FUNCIÓN PARA GUARDAR EN BACKUP ==========
  const saveToBackup = async (doc: DocumentComplete, newStatus: string) => {
    if (newStatus !== '01' && newStatus !== '03') return
    
    try {
      const { error } = await supabase
        .from('documents_resolved_backup')
        .upsert({
          id: doc.id,
          company_id: doc.company_id,
          document_type_id: doc.document_type_id,
          series: doc.series,
          number: doc.number,
          date_of_issue: doc.date_of_issue,
          customer_name: doc.customer_name,
          state_type: doc.state_type,
          legal_name: doc.legal_name,
          document_number: doc.document_number,
          response_regularize_shipping: doc.response_regularize_shipping,
          soap_shipping_response: doc.soap_shipping_response,
          person_resol_document: doc.person_resol_document,
          document_status_resol: newStatus,
          original_data: doc
        } as any,
        { onConflict: 'id' }
      )
      
      if (error) {
        console.error('Error guardando backup:', error)
      } else {
        console.log('✅ Backup guardado para documento:', doc.id)
      }
    } catch (err) {
      console.error('Error en saveToBackup:', err)
    }
  }

  // Actualizar document_status_resol en documents_view (CORREGIDO)
  const updateDocumentStatus = async (docId: string, newStatus: string) => {
    if (!docId) return
    
    setUpdatingId(docId)
    
    const currentDoc = documents.find(d => d.id === docId)
    const currentUserName = getCurrentUserName()
    
    // Solo asignar revisor si:
    // 1. El nuevo estado es "Resuelto" (01) o "No se puede resolver" (03)
    // 2. Y el documento NO tiene ya un revisor asignado
    const shouldAssignReviewer = (
      (newStatus === '01' || newStatus === '03') && 
      !currentDoc?.person_resol_document
    )
    
    console.log('🔍 Asignar revisor?', { 
      shouldAssignReviewer, 
      currentUserName,
      existingReviewer: currentDoc?.person_resol_document 
    })
    
    // Datos a actualizar
    const updateData: any = { document_status_resol: newStatus }
    if (shouldAssignReviewer) {
      updateData.person_resol_document = currentUserName
    }
    
    const { error, data } = await (supabase
      .from('documents_view') as any)
      .update(updateData)
      .eq('id', docId)
      .select()

    console.log('📊 Resultado:', { error, data })

    if (error) {
      console.error('Error:', error)
      alert(`Error: ${error.message}`)
    } else {
      if (currentDoc && (newStatus === '01' || newStatus === '03')) {
        const docWithReviewer = { 
          ...currentDoc, 
          document_status_resol: newStatus,
          person_resol_document: shouldAssignReviewer ? currentUserName : currentDoc.person_resol_document
        }
        await saveToBackup(docWithReviewer, newStatus)
      }
      
      setDocuments(prev => prev.map(doc => 
        doc.id === docId ? { 
          ...doc, 
          document_status_resol: newStatus,
          person_resol_document: shouldAssignReviewer ? currentUserName : doc.person_resol_document
        } : doc
      ))
      console.log('✅ Estado actualizado localmente')
    }
    
    setUpdatingId(null)
  }

  // Actualizar person_resol_document en documents_view (CORREGIDO)
  const updatePersonResol = async (docId: string, personName: string) => {
    if (!docId) return
    
    setUpdatingId(docId)
    
    const currentDoc = documents.find(d => d.id === docId)
    
    const { error: updateError } = await (supabase
      .from('documents_view') as any)
      .upsert({ 
        id: docId, 
        company_id: currentDoc?.company_id,
        document_status_resol: currentDoc?.document_status_resol || '02',
        person_resol_document: personName || null
      }, { onConflict: 'id' })

    if (updateError) {
      console.error('Error updating person:', updateError)
      alert('Error al actualizar el revisor')
    } else {
      if (currentDoc && (currentDoc.document_status_resol === '01' || currentDoc.document_status_resol === '03')) {
        const updatedDoc = { ...currentDoc, person_resol_document: personName || null }
        await saveToBackup(updatedDoc, currentDoc.document_status_resol || '02')
      }
      
      setDocuments(prev => prev.map(doc => 
        doc.id === docId ? { ...doc, person_resol_document: personName || null } : doc
      ))
    }
  
  setUpdatingId(null)
}

  // Formatear tipo de documento
  const getDocumentTypeLabel = (typeId: string | null) => {
    switch (typeId) {
      case '01': return 'Factura'
      case '03': return 'Boleta'
      case '07': return 'Nota Crédito'
      case '08': return 'Nota Débito'
      case '09': return 'Guía Remisión'
      default: return typeId || '-'
    }
  }

  // Formatear estado del documento
  const getStateTypeLabel = (stateType: string | null) => {
    switch (stateType) {
      case 'Registrado': return 'Registrado'
      case 'Enviado': return 'Enviado'
      case 'Rechazado': return 'Rechazado'
      default: return stateType || '-'
    }
  }

  const getStateTypeClass = (stateType: string | null) => {
    switch (stateType) {
      case 'Registrado': return 'status-active'
      case 'Enviado': return 'status-warning'
      case 'Rechazado': return 'status-error'
      default: return ''
    }
  }

  // Formatear estado de resolución
  const getResolStatusLabel = (status: string | null) => {
    switch (status) {
      case '01': return 'Resuelto'
      case '02': return 'Por revisar'
      case '03': return 'No se puede resolver'
      default: return status || 'Por revisar'
    }
  }

  const currentUserName = getCurrentUserName()

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <div className="loading-text">Cargando documentos...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-card">
          <div className="error-header">
            <svg className="error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h2 className="error-title">Error al cargar datos</h2>
          </div>
          <p className="error-message">{error}</p>
          <button onClick={refresh} className="btn-retry">Reintentar</button>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Header */}
      <div className="dashboard-header">
        <div className="dashboard-header-content">
          <div>
            <h1 className="dashboard-title">Documentos</h1>
            <p className="dashboard-subtitle">Documentos electrónicos</p>
          </div>
          <button onClick={refresh} className="btn-refresh">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Actualizar
          </button>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="stats-grid">
        <div className="stat-card">
          <p className="stat-label">Total Documentos</p>
          <p className="stat-value stat-value-blue">{documents.length}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Facturas</p>
          <p className="stat-value stat-value-green">
            {documents.filter(d => d.document_type_id === '01').length}
          </p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Boletas</p>
          <p className="stat-value stat-value-purple">
            {documents.filter(d => d.document_type_id === '03').length}
          </p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Notas</p>
          <p className="stat-value stat-value-orange">
            {documents.filter(d => d.document_type_id === '07' || d.document_type_id === '08').length}
          </p>
        </div>
      </div>

      {/* Filtros de búsqueda y estado */}
      <div className="filters-container">
        <div className="filters-card">
          <div className="filters-inner">
            <div className="search-input-wrapper">
              <input
                type="text"
                placeholder="Buscar por serie, número, cliente, empresa o RUC..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            <div className="filter-buttons">
              <button
                onClick={() => setStatusFilter('all')}
                className={`btn-filter ${statusFilter === 'all' ? 'btn-filter-all' : ''}`}
                style={statusFilter !== 'all' ? { backgroundColor: '#e5e7eb', color: '#374151' } : {}}
              >
                Todos
              </button>
              <button
                onClick={() => setStatusFilter('Registrado')}
                className={`btn-filter ${statusFilter === 'Registrado' ? 'btn-filter-active' : ''}`}
                style={statusFilter !== 'Registrado' ? { backgroundColor: '#e5e7eb', color: '#374151' } : {}}
              >
                📄 Registrados
              </button>
              <button
                onClick={() => setStatusFilter('Enviado')}
                className={`btn-filter ${statusFilter === 'Enviado' ? 'btn-filter-warning' : ''}`}
                style={statusFilter !== 'Enviado' ? { backgroundColor: '#e5e7eb', color: '#374151' } : {}}
              >
                📤 Enviados
              </button>
              <button
                onClick={() => setStatusFilter('Rechazado')}
                className={`btn-filter ${statusFilter === 'Rechazado' ? 'btn-filter-error' : ''}`}
                style={statusFilter !== 'Rechazado' ? { backgroundColor: '#e5e7eb', color: '#374151' } : {}}
              >
                ❌ Rechazados
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* TABLA 1: DOCUMENTOS PENDIENTES */}
      <div className="section-title">
        <h2>📋 Documentos por revisar</h2>
        <span className="section-badge">{pendingDocuments.length} documentos</span>
      </div>
      
      <div className="table-container">
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Documento</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>R.S</th>
                <th>RUC</th>
                <th>Estado Doc.</th>
                <th>Estado Res.</th>
                <th>Revisado</th>
                <th>Resp. Regularize</th>
                <th>Soap Response</th>
              </tr>
            </thead>
            <tbody>
              {currentPendingItems.length === 0 ? (
                <tr>
                  <td colSpan={11} className="empty-message">
                    No hay documentos pendientes por revisar
                  </td>
                </tr>
              ) : (
                currentPendingItems.map((doc, index) => (
                  <tr key={doc.id || index} className={updatingId === doc.id ? 'row-updating' : ''}>
                    <td className="font-medium">{getDocumentTypeLabel(doc.document_type_id)}</td>
                    <td className="font-mono text-gray-700">{doc.series}-{doc.number}</td>
                    <td>{doc.date_of_issue || '-'}</td>
                    <td>{doc.customer_name && doc.customer_name.length > 30 
                      ? doc.customer_name.substring(0, 30) + '...' 
                      : doc.customer_name || '-'}</td>
                    <td>{doc.legal_name || '-'}</td>
                    <td className="font-mono text-sm">{doc.document_number || '-'}</td>
                    <td>
                      <span className={`status-badge ${getStateTypeClass(doc.state_type)}`}>
                        <span className={`status-dot ${getStateTypeClass(doc.state_type).includes('active') ? 'status-dot-active' : 'status-dot-inactive'}`}></span>
                        {getStateTypeLabel(doc.state_type)}
                      </span>
                    </td>
                    <td>
                      <select
                        value={doc.document_status_resol || '02'}
                        onChange={(e) => {
                          if (doc.id) {
                            updateDocumentStatus(doc.id, e.target.value)
                          }
                        }}
                        className="status-select"
                        disabled={updatingId === doc.id}
                      >
                        <option value="01">✅ Resuelto</option>
                        <option value="02">⏳ Por revisar</option>
                        <option value="03">❌ No se puede resolver</option>
                      </select>
                    </td>
                    <td>
                      <select
                        value={doc.person_resol_document || ''}
                        onChange={(e) => {
                          if (doc.id) {
                            updatePersonResol(doc.id, e.target.value)
                          }
                        }}
                        className="person-select"
                        disabled={updatingId === doc.id}
                      >
                        <option value="">-- Lo revisó --</option>
                        <option value={currentUserName}>👤 {currentUserName} (Yo)</option>
                        <option value="Micaela">👩 Micaela</option>
                        <option value="Gino">👨 Gino</option>
                        <option value="Sebastián">👨 Sebastián</option>
                      </select>
                    </td>
                    <td className="text-sm">{doc.response_regularize_shipping || '-'}</td>
                    <td className="text-sm">{doc.soap_shipping_response || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          
          {/* Paginación pendientes */}
          {totalPendingPages > 1 && (
            <div className="pagination-wrapper">
              <div className="pagination-info">
                Mostrando {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, pendingDocuments.length)} de {pendingDocuments.length} documentos
              </div>
              <div className="pagination-controls">
                <button onClick={goToPreviousPage} disabled={currentPage === 1} className="pagination-btn">
                  ← Anterior
                </button>
                <div className="pagination-numbers">
                  {Array.from({ length: Math.min(5, totalPendingPages) }, (_, i) => {
                    let pageNum
                    if (totalPendingPages <= 5) {
                      pageNum = i + 1
                    } else if (currentPage <= 3) {
                      pageNum = i + 1
                    } else if (currentPage >= totalPendingPages - 2) {
                      pageNum = totalPendingPages - 4 + i
                    } else {
                      pageNum = currentPage - 2 + i
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`pagination-number ${currentPage === pageNum ? 'active' : ''}`}
                      >
                        {pageNum}
                      </button>
                    )
                  })}
                </div>
                <button onClick={goToNextPage} disabled={currentPage === totalPendingPages} className="pagination-btn">
                  Siguiente →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* TABLA 2: DOCUMENTOS RESUELTOS */}
      {resolvedDocuments.length > 0 && (
        <>
          <div className="section-title resolved-section">
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <h2>✅ Documentos resueltos / No se puede resolver</h2>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  placeholder="🔍 Buscar por Cliente, Empresa, RUC..."
                  value={resolvedSearchTerm}
                  onChange={(e) => setResolvedSearchTerm(e.target.value)}
                  className="search-input"
                  style={{ width: '250px' }}
                />
                <button onClick={exportToExcel} className="btn-export-excel">
                  📊 Exportar Excel
                </button>
              </div>
            </div>
            <span className="section-badge resolved">{filteredResolvedDocuments.length} documentos</span>
          </div>
          
          <div className="table-container">
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Tipo</th>
                    <th>Documento</th>
                    <th>Fecha</th>
                    <th>Cliente</th>
                    <th>R.S</th>
                    <th>RUC</th>
                    <th>Estado Doc.</th>
                    <th>Estado Res.</th>
                    <th>Revisado</th>
                    <th>Resp. Regularize</th>
                    <th>Soap Response</th>
                  </tr>
                </thead>
                <tbody>
                  {currentResolvedItems.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="empty-message">
                        No hay documentos resueltos que coincidan con la búsqueda
                      </td>
                    </tr>
                  ) : (
                    currentResolvedItems.map((doc, index) => (
                      <tr key={doc.id || index} className={updatingId === doc.id ? 'row-updating' : ''}>
                        <td className="font-medium">{getDocumentTypeLabel(doc.document_type_id)}</td>
                        <td className="font-mono text-gray-700">{doc.series}-{doc.number}</td>
                        <td>{doc.date_of_issue || '-'}</td>
                        <td>{doc.customer_name && doc.customer_name.length > 30 
                          ? doc.customer_name.substring(0, 30) + '...' 
                          : doc.customer_name || '-'}</td>
                        <td>{doc.legal_name || '-'}</td>
                        <td className="font-mono text-sm">{doc.document_number || '-'}</td>
                        <td>
                          <span className={`status-badge ${getStateTypeClass(doc.state_type)}`}>
                            <span className={`status-dot ${getStateTypeClass(doc.state_type).includes('active') ? 'status-dot-active' : 'status-dot-inactive'}`}></span>
                            {getStateTypeLabel(doc.state_type)}
                          </span>
                        </td>
                        <td>
                          <select
                            value={doc.document_status_resol || '02'}
                            onChange={(e) => {
                              if (doc.id) {
                                updateDocumentStatus(doc.id, e.target.value)
                              }
                            }}
                            className="status-select"
                            disabled={updatingId === doc.id}
                          >
                            <option value="01">✅ Resuelto</option>
                            <option value="02">⏳ Por revisar</option>
                            <option value="03">❌ No se puede resolver</option>
                          </select>
                        </td>
                        <td>
                          <span className="person-resolved">
                            {doc.person_resol_document === 'admin' ? 'Admin' :
                            doc.person_resol_document === 'gino' ? 'Gino' :
                            doc.person_resol_document === 'micaela' ? 'Micaela' :
                            doc.person_resol_document === 'Sebastián' ? 'Sebastián' :
                            doc.person_resol_document || '-'}
                          </span>
                        </td>
                        <td className="text-sm">{doc.response_regularize_shipping || '-'}</td>
                        <td className="text-sm">{doc.soap_shipping_response || '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
              
              {/* Paginación resueltos */}
              {totalResolvedPages > 1 && (
                <div className="pagination-wrapper">
                  <div className="pagination-info">
                    Mostrando {indexOfFirstResolvedItem + 1} - {Math.min(indexOfLastResolvedItem, filteredResolvedDocuments.length)} de {filteredResolvedDocuments.length} documentos
                  </div>
                  <div className="pagination-controls">
                    <button onClick={goToPreviousResolvedPage} disabled={currentResolvedPage === 1} className="pagination-btn">
                      ← Anterior
                    </button>
                    <div className="pagination-numbers">
                      {Array.from({ length: Math.min(5, totalResolvedPages) }, (_, i) => {
                        let pageNum
                        if (totalResolvedPages <= 5) {
                          pageNum = i + 1
                        } else if (currentResolvedPage <= 3) {
                          pageNum = i + 1
                        } else if (currentResolvedPage >= totalResolvedPages - 2) {
                          pageNum = totalResolvedPages - 4 + i
                        } else {
                          pageNum = currentResolvedPage - 2 + i
                        }
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentResolvedPage(pageNum)}
                            className={`pagination-number ${currentResolvedPage === pageNum ? 'active' : ''}`}
                          >
                            {pageNum}
                          </button>
                        )
                      })}
                    </div>
                    <button onClick={goToNextResolvedPage} disabled={currentResolvedPage === totalResolvedPages} className="pagination-btn">
                      Siguiente →
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  )
}