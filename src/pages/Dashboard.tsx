// src/pages/Dashboard.tsx
import { useState, useEffect } from 'react'
import { useCompanies } from '../hooks/useCompanies'
import { EditCompanyModal } from '../components/EditCompanyModal'
import './Dashboard.css'

export default function Dashboard() {
  const { companies, loading, error, refresh } = useCompanies()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [hostFilter, setHostFilter] = useState<'all' | 'myscomprobantes' | 'cpe_micomercio' | 'myscomprobantes2'>('all')
  const [selectedCompany, setSelectedCompany] = useState<any>(null)
  
  // Paginación
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(35)

  // Función para determinar el proveedor según el host
  const getHostProvider = (host: string): string => {
    if (host === '207.244.238.186') return 'myscomprobantes'
    if (host === '195.26.244.120') return 'cpe_micomercio'
    if (host === '144.126.130.50') return 'myscomprobantes2'
    return 'other'
  }

  // Obtener el nombre para mostrar del proveedor
  const getHostProviderLabel = (provider: string): string => {
    switch (provider) {
      case 'myscomprobantes': return 'Myscomprobantes'
      case 'cpe_micomercio': return 'CPE Micomercio'
      case 'myscomprobantes2': return 'Myscomprobantes 2'
      default: return 'Otros'
    }
  }

  // Filtrar empresas
  const filteredCompanies = companies.filter(company => {
    // Filtro de búsqueda
    const search = searchTerm.toLowerCase()
    const matchesSearch = 
      (company.legal_name?.toLowerCase() || '').includes(search) ||
      (company.trade_name?.toLowerCase() || '').includes(search) ||
      (company.db_name?.toLowerCase() || '').includes(search) ||
      (company.document_number?.toLowerCase() || '').includes(search)
    
    // Filtro de estado
    const matchesStatus = statusFilter === 'all' ? true :
                          statusFilter === 'active' ? company.is_active :
                          !company.is_active
    
    // Filtro de proveedor de hosting
    const companyProvider = getHostProvider(company.db_host)
    const matchesHost = hostFilter === 'all' ? true : companyProvider === hostFilter
    
    return matchesSearch && matchesStatus && matchesHost
  })

  // Lógica de paginación
  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, statusFilter, hostFilter])

  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentItems = filteredCompanies.slice(indexOfFirstItem, indexOfLastItem)
  const totalPages = Math.ceil(filteredCompanies.length / itemsPerPage)

  const goToPreviousPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1)
  }
  
  const goToNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1)
  }

  // Estadísticas por proveedor
  const statsByProvider = {
    myscomprobantes: companies.filter(c => getHostProvider(c.db_host) === 'myscomprobantes').length,
    cpe_micomercio: companies.filter(c => getHostProvider(c.db_host) === 'cpe_micomercio').length,
    myscomprobantes2: companies.filter(c => getHostProvider(c.db_host) === 'myscomprobantes2').length,
    other: companies.filter(c => getHostProvider(c.db_host) === 'other').length
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <div className="loading-text">Cargando companies...</div>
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
            <h1 className="dashboard-title">Companies</h1>
            <p className="dashboard-subtitle">Conexiones a bases de datos</p>
          </div>
          <button onClick={refresh} className="btn-refresh">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Actualizar
          </button>
        </div>
      </div>

      {/* Tarjetas */}
      <div className="stats-grid">
        <div className="stat-card">
          <p className="stat-label">Total Companies</p>
          <p className="stat-value stat-value-blue">{companies.length}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Activas</p>
          <p className="stat-value stat-value-green">{companies.filter(c => c.is_active).length}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Inactivas</p>
          <p className="stat-value stat-value-red">{companies.filter(c => !c.is_active).length}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Bases de Datos</p>
          <p className="stat-value stat-value-purple">{companies.length}</p>
        </div>
      </div>

      {/* Filtros de Estado */}
      <div className="filters-container">
        <div className="filters-card">
          <div className="filters-inner">
            <div className="search-input-wrapper">
              <input
                type="text"
                placeholder="Buscar por Razón Social, Cliente, BD o RUC..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            <div className="filter-buttons">
              <button
                onClick={() => setStatusFilter('all')}
                className="btn-filter"
                style={statusFilter !== 'all' ? { backgroundColor: '#e5e7eb', color: '#374151' } : {}}
              >
                Todos
              </button>
              <button
                onClick={() => setStatusFilter('active')}
                className="btn-filter"
                style={statusFilter !== 'active' ? { backgroundColor: '#e5e7eb', color: '#374151' } : {}}
              >
                Activas
              </button>
              <button
                onClick={() => setStatusFilter('inactive')}
                className="btn-filter"
                style={statusFilter !== 'inactive' ? { backgroundColor: '#e5e7eb', color: '#374151' } : {}}
              >
                Inactivas
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filtro por Proveedor de Hosting */}
      <div className="filters-container">
        <div className="filters-card">
          <div className="filters-inner">
            <div className="filter-buttons provider-filter">
              <button
                onClick={() => setHostFilter('all')}
                className={`btn-provider ${hostFilter === 'all' ? 'active' : ''}`}
              >
                📦 Todos ({companies.length})
              </button>
              <button
                onClick={() => setHostFilter('myscomprobantes')}
                className={`btn-provider ${hostFilter === 'myscomprobantes' ? 'active' : ''}`}
              >
                🏢 Myscomprobantes ({statsByProvider.myscomprobantes})
              </button>
              <button
                onClick={() => setHostFilter('cpe_micomercio')}
                className={`btn-provider ${hostFilter === 'cpe_micomercio' ? 'active' : ''}`}
              >
                🛒 CPE Micomercio ({statsByProvider.cpe_micomercio})
              </button>
              <button
                onClick={() => setHostFilter('myscomprobantes2')}
                className={`btn-provider ${hostFilter === 'myscomprobantes2' ? 'active' : ''}`}
              >
                🏢 Myscomprobantes 2 ({statsByProvider.myscomprobantes2})
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="table-container">
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>RUC</th>
                <th>Razón Social</th>
                <th>Cliente</th>
                <th>Nombre BD</th>
                <th>Host</th>
                <th>Sistema</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.map((company) => (
                <tr 
                  key={company.id}
                  onClick={() => setSelectedCompany(company)}
                  style={{ cursor: 'pointer' }}
                  className="clickable-row"
                >
                  <td className="font-mono text-sm">{company.document_number || '-'}</td>
                  <td className="font-medium">{company.legal_name || '-'}</td>
                  <td>{company.trade_name || '-'}</td>
                  <td>
                    <div className="company-name-cell">
                      <div className="company-icon">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                        </svg>
                      </div>
                      <span className="company-name">{company.db_name}</span>
                    </div>
                  </td>
                  <td className="font-mono text-sm">
                    {company.db_host}
                    <span className={`provider-badge ${getHostProvider(company.db_host)}`}>
                      {getHostProviderLabel(getHostProvider(company.db_host))}
                    </span>
                  </td>
                  <td>{company.cli_sistema || '-'}</td>
                  <td>
                    <span className={`status-badge ${company.is_active ? 'status-active' : 'status-inactive'}`}>
                      <span className={`status-dot ${company.is_active ? 'status-dot-active' : 'status-dot-inactive'}`}></span>
                      {company.is_active ? 'Activa' : 'Inactiva'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredCompanies.length === 0 && (
            <div className="empty-message">
              No hay companies que coincidan con los filtros
            </div>
          )}
        </div>
        
        <div className="table-footer">
          Mostrando {filteredCompanies.length} de {companies.length} companies
        </div>

        {/* Controles de paginación */}
        {totalPages > 1 && (
          <div className="pagination-wrapper">
            <div className="pagination-info">
              Mostrando {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredCompanies.length)} de {filteredCompanies.length} companies
            </div>
            <div className="pagination-controls">
              <button
                onClick={goToPreviousPage}
                disabled={currentPage === 1}
                className="pagination-btn"
              >
                ← Anterior
              </button>
              
              <div className="pagination-numbers">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum
                  if (totalPages <= 5) {
                    pageNum = i + 1
                  } else if (currentPage <= 3) {
                    pageNum = i + 1
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i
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
              
              <button
                onClick={goToNextPage}
                disabled={currentPage === totalPages}
                className="pagination-btn"
              >
                Siguiente →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal de edición */}
      {selectedCompany && (
        <EditCompanyModal
          company={selectedCompany}
          onClose={() => setSelectedCompany(null)}
          onSave={refresh}
        />
      )}
    </>
  )
}