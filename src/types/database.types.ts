export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      companies: {
        Row: {
          id: string
          db_name: string
          db_host: string
          db_user: string
          db_password: string
          is_active: boolean
          legal_name: string | null
          document_number: string | null
          trade_name: string | null
        }
        Insert: {
          id?: string
          db_name: string
          db_host: string
          db_user: string
          db_password: string
          is_active: boolean
          legal_name: string | null
          document_number: string | null
          trade_name: string | null
        }
        Update: {
          id?: string
          db_name?: string
          db_host?: string
          db_user?: string
          db_password?: string
          is_active?: boolean
          legal_name: string | null
          document_number: string | null
          trade_name: string | null
        }
      }
      companies_view: {
        Row: {
          id: string
          cli_sistema: string
          user_facturador: string
          psw_facturador: string
        }
        Insert: {
          id: string
          cli_sistema: string | null
          user_facturador: string | null
          psw_facturador: string | null
        }
        Update: {
          id: string
          cli_sistema: string | null
          user_facturador: string | null
          psw_facturador: string | null
        } 
      }
      documents: {
        Row: {
          source_id: string
          company_id: string
          id: string
          user_id: string | null
          external_id: string | null
          establishment_id: string | null
          establishment: string | null
          establishment_name: string | null
          soap_type_id: string | null
          state_type_id: string | null
          ubl_version: string | null
          ticket_single_shipment: string | null
          force_send_by_summary: string | null
          group_id: string | null
          document_type_id: string | null
          series: string | null
          number: string | null
          date_of_issue: string | null
          time_of_issue: string | null
          customer_id: string | null
          customer: string | null
          customer_name: string | null
          currency_type_id: string | null
          payment_condition_id: string | null
          payment_method_type_id: string | null
          purchase_order: string | null
          plate_number: string | null
          quotation_id: string | null
          sale_note_id: string | null
          user_rel_suscription_plan_id: string | null
          technical_service_id: string | null
          order_note_id: string | null
          dispatch_id: string | null
          seller_id: string | null
          seller_name: string | null
          exchange_rate_sale: string | null
          point_system: string | null
          point_system_data: string | null
          automatic_date_of_issue: string | null
          type_period: string | null
          quantity_period: string | null
          enabled_concurrency: string | null
          apply_concurrency: string | null
          total_prepayment: string | null
          total_charge: string | null
          total_discount: string | null
          total_exportation: string | null
          total_free: string | null
          total_taxed: string | null
          total_unaffected: string | null
          total_exonerated: string | null
          total_igv: string | null
          total_igv_free: string | null
          total_base_isc: string | null
          total_isc: string | null
          total_base_other_taxes: string | null
          total_other_taxes: string | null
          total_plastic_bag_taxes: string | null
          total_taxes: string | null
          total_value: string | null
          subtotal: string | null
          total: string | null
          dispatch_ticket_pdf: string | null
          has_prepayment: string | null
          affectation_type_prepayment: string | null
          was_deducted_prepayment: string | null
          pending_amount_prepayment: string | null
          total_pending_payment: string | null
          charges: string | null
          discounts: string | null
          prepayments: string | null
          guides: string | null
          related: string | null
          perception: string | null
          detraction: string | null
          retention: string | null
          legends: string | null
          additional_information: string | null
          additional_data: string | null
          filename: string | null
          unique_filename: string | null
          hash: string | null
          qr: string | null
          reference_data: string | null
          agent_id: string | null
          has_xml: string | null
          has_pdf: string | null
          has_cdr: string | null
          data_json: string | null
          send_server: string | null
          success_shipping_status: string | null
          shipping_status: string | null
          success_sunat_shipping_status: string | null
          sunat_shipping_status: string | null
          query_status: string | null
          success_query_status: string | null
          total_canceled: string | null
          soap_shipping_response: string | null
          regularize_shipping: string | null
          response_regularize_shipping: string | null
          send_to_pse: string | null
          response_signature_pse: string | null
          response_send_cdr_pse: string | null
          sale_notes_relateds: string | null
          terms_condition: string | null
          folio: string | null
          created_at: string | null
          updated_at: string | null
          is_editable: string | null
          grade: string | null
          section: string | null
          extra_data: Json | null
          soap_type: string | null
          state_type: string | null
        }
        Insert: {
          source_id: string
          company_id: string
          id?: string
          user_id?: string | null
          external_id?: string | null
          establishment_id?: string | null
          establishment?: string | null
          establishment_name?: string | null
          soap_type_id?: string | null
          state_type_id?: string | null
          ubl_version?: string | null
          ticket_single_shipment?: string | null
          force_send_by_summary?: string | null
          group_id?: string | null
          document_type_id?: string | null
          series?: string | null
          number?: string | null
          date_of_issue?: string | null
          time_of_issue?: string | null
          customer_id?: string | null
          customer?: string | null
          customer_name?: string | null
          currency_type_id?: string | null
          payment_condition_id?: string | null
          payment_method_type_id?: string | null
          purchase_order?: string | null
          plate_number?: string | null
          quotation_id?: string | null
          sale_note_id?: string | null
          user_rel_suscription_plan_id?: string | null
          technical_service_id?: string | null
          order_note_id?: string | null
          dispatch_id?: string | null
          seller_id?: string | null
          seller_name?: string | null
          exchange_rate_sale?: string | null
          point_system?: string | null
          point_system_data?: string | null
          automatic_date_of_issue?: string | null
          type_period?: string | null
          quantity_period?: string | null
          enabled_concurrency?: string | null
          apply_concurrency?: string | null
          total_prepayment?: string | null
          total_charge?: string | null
          total_discount?: string | null
          total_exportation?: string | null
          total_free?: string | null
          total_taxed?: string | null
          total_unaffected?: string | null
          total_exonerated?: string | null
          total_igv?: string | null
          total_igv_free?: string | null
          total_base_isc?: string | null
          total_isc?: string | null
          total_base_other_taxes?: string | null
          total_other_taxes?: string | null
          total_plastic_bag_taxes?: string | null
          total_taxes?: string | null
          total_value?: string | null
          subtotal?: string | null
          total?: string | null
          dispatch_ticket_pdf?: string | null
          has_prepayment?: string | null
          affectation_type_prepayment?: string | null
          was_deducted_prepayment?: string | null
          pending_amount_prepayment?: string | null
          total_pending_payment?: string | null
          charges?: string | null
          discounts?: string | null
          prepayments?: string | null
          guides?: string | null
          related?: string | null
          perception?: string | null
          detraction?: string | null
          retention?: string | null
          legends?: string | null
          additional_information?: string | null
          additional_data?: string | null
          filename?: string | null
          unique_filename?: string | null
          hash?: string | null
          qr?: string | null
          reference_data?: string | null
          agent_id?: string | null
          has_xml?: string | null
          has_pdf?: string | null
          has_cdr?: string | null
          data_json?: string | null
          send_server?: string | null
          success_shipping_status?: string | null
          shipping_status?: string | null
          success_sunat_shipping_status?: string | null
          sunat_shipping_status?: string | null
          query_status?: string | null
          success_query_status?: string | null
          total_canceled?: string | null
          soap_shipping_response?: string | null
          regularize_shipping?: string | null
          response_regularize_shipping?: string | null
          send_to_pse?: string | null
          response_signature_pse?: string | null
          response_send_cdr_pse?: string | null
          sale_notes_relateds?: string | null
          terms_condition?: string | null
          folio?: string | null
          created_at?: string | null
          updated_at?: string | null
          is_editable?: string | null
          grade?: string | null
          section?: string | null
          extra_data?: Json | null
          soap_type?: string | null
          state_type?: string | null
        }
        Update: {
          source_id?: string
          company_id?: string
          id?: string
          user_id?: string | null
          external_id?: string | null
          establishment_id?: string | null
          establishment?: string | null
          establishment_name?: string | null
          soap_type_id?: string | null
          state_type_id?: string | null
          ubl_version?: string | null
          ticket_single_shipment?: string | null
          force_send_by_summary?: string | null
          group_id?: string | null
          document_type_id?: string | null
          series?: string | null
          number?: string | null
          date_of_issue?: string | null
          time_of_issue?: string | null
          customer_id?: string | null
          customer?: string | null
          customer_name?: string | null
          currency_type_id?: string | null
          payment_condition_id?: string | null
          payment_method_type_id?: string | null
          purchase_order?: string | null
          plate_number?: string | null
          quotation_id?: string | null
          sale_note_id?: string | null
          user_rel_suscription_plan_id?: string | null
          technical_service_id?: string | null
          order_note_id?: string | null
          dispatch_id?: string | null
          seller_id?: string | null
          seller_name?: string | null
          exchange_rate_sale?: string | null
          point_system?: string | null
          point_system_data?: string | null
          automatic_date_of_issue?: string | null
          type_period?: string | null
          quantity_period?: string | null
          enabled_concurrency?: string | null
          apply_concurrency?: string | null
          total_prepayment?: string | null
          total_charge?: string | null
          total_discount?: string | null
          total_exportation?: string | null
          total_free?: string | null
          total_taxed?: string | null
          total_unaffected?: string | null
          total_exonerated?: string | null
          total_igv?: string | null
          total_igv_free?: string | null
          total_base_isc?: string | null
          total_isc?: string | null
          total_base_other_taxes?: string | null
          total_other_taxes?: string | null
          total_plastic_bag_taxes?: string | null
          total_taxes?: string | null
          total_value?: string | null
          subtotal?: string | null
          total?: string | null
          dispatch_ticket_pdf?: string | null
          has_prepayment?: string | null
          affectation_type_prepayment?: string | null
          was_deducted_prepayment?: string | null
          pending_amount_prepayment?: string | null
          total_pending_payment?: string | null
          charges?: string | null
          discounts?: string | null
          prepayments?: string | null
          guides?: string | null
          related?: string | null
          perception?: string | null
          detraction?: string | null
          retention?: string | null
          legends?: string | null
          additional_information?: string | null
          additional_data?: string | null
          filename?: string | null
          unique_filename?: string | null
          hash?: string | null
          qr?: string | null
          reference_data?: string | null
          agent_id?: string | null
          has_xml?: string | null
          has_pdf?: string | null
          has_cdr?: string | null
          data_json?: string | null
          send_server?: string | null
          success_shipping_status?: string | null
          shipping_status?: string | null
          success_sunat_shipping_status?: string | null
          sunat_shipping_status?: string | null
          query_status?: string | null
          success_query_status?: string | null
          total_canceled?: string | null
          soap_shipping_response?: string | null
          regularize_shipping?: string | null
          response_regularize_shipping?: string | null
          send_to_pse?: string | null
          response_signature_pse?: string | null
          response_send_cdr_pse?: string | null
          sale_notes_relateds?: string | null
          terms_condition?: string | null
          folio?: string | null
          created_at?: string | null
          updated_at?: string | null
          is_editable?: string | null
          grade?: string | null
          section?: string | null
          extra_data?: Json | null
          soap_type?: string | null
          state_type?: string | null
        }
      }
      documents_view:{
        Row:{
          company_id: string
          id: string
          person_resol_document:string | null
          document_status_resol: string | null
        }
        Insert:{
          company_id: string
          id: string
          person_resol_document:string | null
          document_status_resol: string | null
        }
        Update:{
          company_id: string
          id: string
          person_resol_document:string | null
          document_status_resol: string | null
        }
      }
      sync_queue: {
        Row: {
          id: string
          company_id: string
          date: string
          status: string
          started_at: string | null
          finished_at: string | null
        }
        Insert: {
          id?: string
          company_id: string
          date?: string
          status?: string
          started_at?: string | null
          finished_at?: string | null
        }
        Update: {
          id?: string
          company_id?: string
          date?: string
          status?: string
          started_at?: string | null
          finished_at?: string | null
        }
      }
      sync_runs: {
        Row: {
          id: string
          company_id: string
          entity: string
          status: string
          started_at: string
          finished_at: string | null
          rows_processed: number | null
          last_source_id: string | null
          error_message: string | null
        }
        Insert: {
          id?: string
          company_id: string
          entity: string
          status: string
          started_at: string
          finished_at?: string | null
          rows_processed?: number | null
          last_source_id?: string | null
          error_message?: string | null
        }
        Update: {
          id?: string
          company_id?: string
          entity?: string
          status?: string
          started_at?: string
          finished_at?: string | null
          rows_processed?: number | null
          last_source_id?: string | null
          error_message?: string | null
        }
      }
      documents_resolved_backup: {
        Row: {
          id: string
          company_id: string
          document_type_id: string | null
          series: string | null
          number: string | null
          date_of_issue: string | null
          customer_name: string | null
          state_type: string | null
          legal_name: string | null
          document_number: string | null
          response_regularize_shipping: string | null
          soap_shipping_response: string | null
          person_resol_document: string | null
          document_status_resol: string | null
          resolved_at: string
          original_data: Json | null
        }
        Insert: {
          id: string
          company_id: string
          document_type_id?: string | null
          series?: string | null
          number?: string | null
          date_of_issue?: string | null
          customer_name?: string | null
          state_type?: string | null
          legal_name?: string | null
          document_number?: string | null
          response_regularize_shipping?: string | null
          soap_shipping_response?: string | null
          person_resol_document?: string | null
          document_status_resol?: string | null
          resolved_at?: string
          original_data?: Json | null
        }
        Update: {
          id?: string
          company_id?: string
          document_type_id?: string | null
          series?: string | null
          number?: string | null
          date_of_issue?: string | null
          customer_name?: string | null
          state_type?: string | null
          legal_name?: string | null
          document_number?: string | null
          response_regularize_shipping?: string | null
          soap_shipping_response?: string | null
          person_resol_document?: string | null
          document_status_resol?: string | null
          resolved_at?: string
          original_data?: Json | null
        }
      }
    }
    Views: {
      companies_complete: {
        Row: {
          id: string
          db_name: string
          db_host: string
          document_number: string
          is_active: boolean
          legal_name: string
          trade_name: string
          cli_sistema: string | null
          user_facturador: string | null
          psw_facturador: string | null
        }
      }
      documents_complete: {
        Row: {
          id: string
          company_id: string
          document_type_id: string | null
          series: string | null
          number: string | null
          date_of_issue: string | null
          customer_name: string | null
          state_type: string | null
          legal_name: string | null
          document_number: string | null
          response_regularize_shipping: string | null
          soap_shipping_response: string | null
          person_resol_document: string | null
          document_status_resol: string | null
        }
      }
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}