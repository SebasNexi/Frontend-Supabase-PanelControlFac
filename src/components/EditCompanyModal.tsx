// src/components/EditCompanyModal.tsx
import { useState } from 'react'
import { supabase } from '../lib/supabase'
import './EditCompanyModal.css'

interface EditCompanyModalProps {
  company: {
    id: string
    db_name: string
    db_host: string
    db_user: string
    db_password: string
    legal_name: string | null
    document_number: string | null
    trade_name: string | null
    is_active: boolean
    cli_sistema: string | null
    cli_facturador: string | null
    user_facturador: string | null
    psw_facturador: string | null
  }
  onClose: () => void
  onSave: () => void
}

export function EditCompanyModal({ company, onClose, onSave }: EditCompanyModalProps) {
  // Estados para companies_view (datos editables)
  const [cliSistema, setCliSistema] = useState(company.cli_sistema || '')
  const [cliFacturador, setCliFacturador] = useState(company.cli_facturador || '')
  const [userFacturador, setUserFacturador] = useState(company.user_facturador || '')
  const [pswFacturador, setPswFacturador] = useState(company.psw_facturador || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  
  // Estados para feedback de copiado
  const [copiedField, setCopiedField] = useState<string | null>(null)

  // Función para copiar al portapapeles
  const copyToClipboard = async (text: string, fieldName: string) => {
    if (!text) return
    
    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(fieldName)
      setTimeout(() => setCopiedField(null), 2000)
    } catch (err) {
      console.error('Error al copiar:', err)
      alert('No se pudo copiar al portapapeles')
    }
  }

  const handleSave = async () => {
    setSaving(true)
    setError(null)

    // Datos a guardar en companies_view
    const updateData = {
      cli_sistema: cliSistema || null,
      cli_facturador: cliFacturador || null,
      user_facturador: userFacturador || null,
      psw_facturador: pswFacturador || null
    }

    const { error: updateError } = await (supabase
      .from('companies_view') as any)
      .upsert({ 
        id: company.id,
        ...updateData
      }, { onConflict: 'id' })

    if (updateError) {
      setError(updateError.message)
      console.error('Error detallado:', updateError) 
    } else {
      onSave()  // Refrescar la lista
      onClose() // Cerrar modal
    }

    setSaving(false)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Editar empresa</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {/* ========== SECCIÓN 1: DATOS DE LA EMPRESA (solo lectura) ========== */}
          <div className="form-section">
            <h3 className="section-subtitle">📋 Datos de la empresa</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label>ID</label>
                <input type="text" value={company.id} disabled className="input-disabled" />
              </div>
              
              <div className="form-group">
                <label>Estado</label>
                <input 
                  type="text" 
                  value={company.is_active ? 'Activa' : 'Inactiva'} 
                  disabled 
                  className="input-disabled"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>RUC / Documento</label>
                <input type="text" value={company.document_number || '-'} disabled className="input-disabled" />
              </div>
              
              <div className="form-group">
                <label>Razón Social</label>
                <input type="text" value={company.legal_name || '-'} disabled className="input-disabled" />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Nombre Comercial</label>
                <input type="text" value={company.trade_name || '-'} disabled className="input-disabled" />
              </div>
            </div>
          </div>

          {/* ========== SECCIÓN 2: DATOS DE CONEXIÓN (solo lectura) ========== */}
          <div className="form-section">
            <h3 className="section-subtitle">🔌 Datos de conexión</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label>Nombre BD</label>
                <input type="text" value={company.db_name} disabled className="input-disabled" />
              </div>
              
              <div className="form-group">
                <label>Host</label>
                <input type="text" value={company.db_host} disabled className="input-disabled" />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Usuario</label>
                <input type="text" value={company.db_user} disabled className="input-disabled" />
              </div>
              
              <div className="form-group">
                <label>Contraseña</label>
                <input type="text" value={company.db_password || '••••••••'} disabled className="input-disabled" />
              </div>
            </div>
          </div>

          {/* ========== SECCIÓN 3: DATOS EDITABLES (companies_view) ========== */}
          <div className="form-section">
            <h3 className="section-subtitle">✏️ Datos editables</h3>
            
            <div className="form-group">
              <label>Sistema</label>
              <input 
                type="text" 
                value={cliSistema}
                onChange={(e) => setCliSistema(e.target.value)}
                placeholder="OptiABI o Facturador"
                className="input-editable"
              />
            </div>

            {/* Campo Facturador con botón de copiar */}
            <div className="form-group">
              <label>Facturador</label>
              <div className="input-with-copy">
                <input 
                  type="text" 
                  value={cliFacturador}
                  onChange={(e) => setCliFacturador(e.target.value)}
                  placeholder="Nombre del facturador"
                  className="input-editable"
                />
                <button
                  type="button"
                  onClick={() => copyToClipboard(cliFacturador, 'facturador')}
                  className="copy-btn"
                  title="Copiar facturador"
                  disabled={!cliFacturador}
                >
                  {copiedField === 'facturador' ? (
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="form-row">
              {/* Campo Usuario Facturador con botón de copiar */}
              <div className="form-group">
                <label>Usuario Facturador</label>
                <div className="input-with-copy">
                  <input 
                    type="text" 
                    value={userFacturador}
                    onChange={(e) => setUserFacturador(e.target.value)}
                    placeholder="Usuario para facturación"
                    className="input-editable"
                  />
                  <button
                    type="button"
                    onClick={() => copyToClipboard(userFacturador, 'usuario')}
                    className="copy-btn"
                    title="Copiar usuario"
                    disabled={!userFacturador}
                  >
                    {copiedField === 'usuario' ? (
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
              
              {/* Campo Contraseña Facturador con botón de copiar */}
              <div className="form-group">
                <label>Contraseña Facturador</label>
                <div className="password-input-wrapper">
                  <input 
                    type={showPassword ? "text" : "password"}
                    value={pswFacturador}
                    onChange={(e) => setPswFacturador(e.target.value)}
                    placeholder="Contraseña para facturación"
                    className="input-editable"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="password-toggle-btn"
                  >
                    {showPassword ? (
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(pswFacturador, 'password')}
                    className="copy-btn"
                    title="Copiar contraseña"
                    disabled={!pswFacturador}
                  >
                    {copiedField === 'password' ? (
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}
        </div>

        <div className="modal-footer">
          <button onClick={onClose} className="btn-cancel" disabled={saving}>
            Cancelar
          </button>
          <button onClick={handleSave} className="btn-save" disabled={saving}>
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  )
}