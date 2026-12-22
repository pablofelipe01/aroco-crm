/**
 * Database types for the AROCO Supabase schema.
 *
 * Generated from the live schema (project cmr-a) via
 * `supabase gen types typescript`. Regenerate with `pnpm db:types` after any
 * migration. Convenience aliases (Profile, Lead, Department, …) are appended
 * at the bottom of this file.
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      finca_empleados: {
        Row: {
          id: string
          nombre: string
          clave: string
          profile_id: string | null
          jornal_cop: number | null
          activo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          nombre: string
          clave: string
          profile_id?: string | null
          jornal_cop?: number | null
          activo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          nombre?: string
          clave?: string
          profile_id?: string | null
          jornal_cop?: number | null
          activo?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "finca_empleados_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      finca_valvulas: {
        Row: {
          codigo: string
          orden: number
          hectareas: number | null
          arboles: number | null
          activo: boolean
          created_at: string
        }
        Insert: {
          codigo: string
          orden: number
          hectareas?: number | null
          arboles?: number | null
          activo?: boolean
          created_at?: string
        }
        Update: {
          codigo?: string
          orden?: number
          hectareas?: number | null
          arboles?: number | null
          activo?: boolean
          created_at?: string
        }
        Relationships: []
      }
      finca_labores: {
        Row: {
          id: string
          nombre: string
          categoria: Database["public"]["Enums"]["finca_categoria"]
          unidad: string | null
          activo: boolean
          created_at: string
        }
        Insert: {
          id?: string
          nombre: string
          categoria: Database["public"]["Enums"]["finca_categoria"]
          unidad?: string | null
          activo?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          nombre?: string
          categoria?: Database["public"]["Enums"]["finca_categoria"]
          unidad?: string | null
          activo?: boolean
          created_at?: string
        }
        Relationships: []
      }
      finca_registros: {
        Row: {
          id: string
          fecha: string
          empleado_id: string | null
          labor_id: string
          valvulas: string[]
          sitio: string | null
          hora_inicio: string | null
          hora_fin: string | null
          horas: number | null
          cantidad: number | null
          unidad: string | null
          sanas: number | null
          pasador_monilia: number | null
          negras: number | null
          observaciones: string | null
          origen: string
          ref_hoja: string | null
          dudoso: boolean
          motivo_duda: string | null
          original: Json | null
          registrado_por: string | null
          registrado_en: string | null
          telegram_mensaje_id: string | null
          editado_por: string | null
          editado_en: string | null
          anulado_por: string | null
          anulado_en: string | null
          motivo_anulacion: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          fecha: string
          empleado_id?: string | null
          labor_id: string
          valvulas?: string[]
          sitio?: string | null
          hora_inicio?: string | null
          hora_fin?: string | null
          horas?: number | null
          cantidad?: number | null
          unidad?: string | null
          sanas?: number | null
          pasador_monilia?: number | null
          negras?: number | null
          observaciones?: string | null
          origen?: string
          ref_hoja?: string | null
          dudoso?: boolean
          motivo_duda?: string | null
          original?: Json | null
          registrado_por?: string | null
          registrado_en?: string | null
          telegram_mensaje_id?: string | null
          editado_por?: string | null
          editado_en?: string | null
          anulado_por?: string | null
          anulado_en?: string | null
          motivo_anulacion?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          fecha?: string
          empleado_id?: string | null
          labor_id?: string
          valvulas?: string[]
          sitio?: string | null
          hora_inicio?: string | null
          hora_fin?: string | null
          horas?: number | null
          cantidad?: number | null
          unidad?: string | null
          sanas?: number | null
          pasador_monilia?: number | null
          negras?: number | null
          observaciones?: string | null
          origen?: string
          ref_hoja?: string | null
          dudoso?: boolean
          motivo_duda?: string | null
          original?: Json | null
          registrado_por?: string | null
          registrado_en?: string | null
          telegram_mensaje_id?: string | null
          editado_por?: string | null
          editado_en?: string | null
          anulado_por?: string | null
          anulado_en?: string | null
          motivo_anulacion?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "finca_registros_empleado_id_fkey"
            columns: ["empleado_id"]
            isOneToOne: false
            referencedRelation: "finca_empleados"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finca_registros_labor_id_fkey"
            columns: ["labor_id"]
            isOneToOne: false
            referencedRelation: "finca_labores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finca_registros_registrado_por_fkey"
            columns: ["registrado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      // 0119 — historial de correcciones. Solo lectura (se escribe por RPC).
      finca_registros_cambios: {
        Row: {
          id: number
          registro_id: string
          accion: "corregir" | "anular" | "restaurar" | "revisar"
          antes: Json | null
          despues: Json | null
          motivo: string | null
          por: string | null
          en: string
        }
        Insert: {
          id?: never
          registro_id: string
          accion: "corregir" | "anular" | "restaurar" | "revisar"
          antes?: Json | null
          despues?: Json | null
          motivo?: string | null
          por?: string | null
          en?: string
        }
        Update: {
          motivo?: string | null
        }
        Relationships: []
      }
      // 0120 — riego, equipos y combustible.
      finca_equipos: {
        Row: {
          id: string
          codigo: string
          nombre: string
          combustible: "acpm" | "gasolina"
          consumo_gal_h: number | null
          activo_fijo: string | null
          activo: boolean
          created_at: string
        }
        Insert: {
          id?: string
          codigo: string
          nombre: string
          combustible: "acpm" | "gasolina"
          consumo_gal_h?: number | null
          activo_fijo?: string | null
          activo?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          codigo?: string
          nombre?: string
          combustible?: "acpm" | "gasolina"
          consumo_gal_h?: number | null
          activo_fijo?: string | null
          activo?: boolean
          created_at?: string
        }
        Relationships: []
      }
      finca_combustible_compras: {
        Row: {
          id: string
          fecha: string
          combustible: "acpm" | "gasolina"
          recibo: string | null
          galones: number | null
          precio_galon: number | null
          valor: number | null
          proveedor: string | null
          destino: string | null
          observaciones: string | null
          origen: string
          ref_hoja: string | null
          dudoso: boolean
          motivo_duda: string | null
          original: Json | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          fecha: string
          combustible: "acpm" | "gasolina"
          recibo?: string | null
          galones?: number | null
          precio_galon?: number | null
          valor?: number | null
          proveedor?: string | null
          destino?: string | null
          observaciones?: string | null
          origen?: string
          ref_hoja?: string | null
          dudoso?: boolean
          motivo_duda?: string | null
          original?: Json | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          fecha?: string
          combustible?: "acpm" | "gasolina"
          recibo?: string | null
          galones?: number | null
          precio_galon?: number | null
          valor?: number | null
          proveedor?: string | null
          destino?: string | null
          observaciones?: string | null
          origen?: string
          ref_hoja?: string | null
          dudoso?: boolean
          motivo_duda?: string | null
          original?: Json | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      finca_equipo_usos: {
        Row: {
          id: string
          fecha: string
          equipo_id: string
          actividad: string | null
          valvulas: string[]
          sitio: string | null
          hora_inicio: string | null
          hora_fin: string | null
          horas: number | null
          carga_galones: number | null
          empleado_id: string | null
          observaciones: string | null
          origen: string
          ref_hoja: string | null
          dudoso: boolean
          motivo_duda: string | null
          original: Json | null
          registrado_por: string | null
          registrado_en: string | null
          telegram_mensaje_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          fecha: string
          equipo_id: string
          actividad?: string | null
          valvulas?: string[]
          sitio?: string | null
          hora_inicio?: string | null
          hora_fin?: string | null
          horas?: number | null
          carga_galones?: number | null
          empleado_id?: string | null
          observaciones?: string | null
          origen?: string
          ref_hoja?: string | null
          dudoso?: boolean
          motivo_duda?: string | null
          original?: Json | null
          registrado_por?: string | null
          registrado_en?: string | null
          telegram_mensaje_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          fecha?: string
          equipo_id?: string
          actividad?: string | null
          valvulas?: string[]
          sitio?: string | null
          hora_inicio?: string | null
          hora_fin?: string | null
          horas?: number | null
          carga_galones?: number | null
          empleado_id?: string | null
          observaciones?: string | null
          origen?: string
          ref_hoja?: string | null
          dudoso?: boolean
          motivo_duda?: string | null
          original?: Json | null
          registrado_por?: string | null
          registrado_en?: string | null
          telegram_mensaje_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      finca_telegram_usuarios: {
        Row: {
          id: string
          nombre: string
          telefono: string
          empleado_id: string | null
          rol: string
          recibe_avisos: boolean
          chat_id: number | null
          telegram_user_id: number | null
          vinculado_en: string | null
          activo: boolean
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          nombre: string
          telefono: string
          empleado_id?: string | null
          rol?: string
          recibe_avisos?: boolean
          chat_id?: number | null
          telegram_user_id?: number | null
          vinculado_en?: string | null
          activo?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          nombre?: string
          telefono?: string
          empleado_id?: string | null
          rol?: string
          recibe_avisos?: boolean
          chat_id?: number | null
          telegram_user_id?: number | null
          vinculado_en?: string | null
          activo?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      finca_telegram_mensajes: {
        Row: {
          id: string
          update_id: number | null
          chat_id: number
          usuario_id: string | null
          tipo: string
          file_id: string | null
          audio_path: string | null
          duracion_s: number | null
          texto: string | null
          extraccion: Json | null
          propuesta: Json | null
          estado: string
          error: string | null
          fecha_labor: string | null
          anterior_id: string | null
          registros: string[]
          usos: string[]
          confirmado_en: string | null
          bot_message_id: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          update_id?: number | null
          chat_id: number
          usuario_id?: string | null
          tipo: string
          file_id?: string | null
          audio_path?: string | null
          duracion_s?: number | null
          texto?: string | null
          extraccion?: Json | null
          propuesta?: Json | null
          estado?: string
          error?: string | null
          fecha_labor?: string | null
          anterior_id?: string | null
          registros?: string[]
          usos?: string[]
          confirmado_en?: string | null
          bot_message_id?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          update_id?: number | null
          chat_id?: number
          usuario_id?: string | null
          tipo?: string
          file_id?: string | null
          audio_path?: string | null
          duracion_s?: number | null
          texto?: string | null
          extraccion?: Json | null
          propuesta?: Json | null
          estado?: string
          error?: string | null
          fecha_labor?: string | null
          anterior_id?: string | null
          registros?: string[]
          usos?: string[]
          confirmado_en?: string | null
          bot_message_id?: number | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      finca_telegram_envios: {
        Row: {
          id: string
          fecha: string
          tipo: string
          usuario_id: string
          created_at: string
        }
        Insert: {
          id?: string
          fecha: string
          tipo: string
          usuario_id: string
          created_at?: string
        }
        Update: {
          id?: string
          fecha?: string
          tipo?: string
          usuario_id?: string
          created_at?: string
        }
        Relationships: []
      }
      finca_baches: {
        Row: {
          numero: number
          valvulas_texto: string | null
          variedad: string | null
          calidad: string | null
          fecha_inicio: string | null
          peso_baba: number | null
          fecha_salida_secado: string | null
          peso_fermentado: number | null
          peso_final: number | null
          fecha_fin: string | null
          fecha_despacho: string | null
          peso_salida: number | null
          observaciones: string | null
          origen: string
          dudoso: boolean
          motivo_duda: string | null
          original: Json | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          numero: number
          valvulas_texto?: string | null
          variedad?: string | null
          calidad?: string | null
          fecha_inicio?: string | null
          peso_baba?: number | null
          fecha_salida_secado?: string | null
          peso_fermentado?: number | null
          peso_final?: number | null
          fecha_fin?: string | null
          fecha_despacho?: string | null
          peso_salida?: number | null
          observaciones?: string | null
          origen?: string
          dudoso?: boolean
          motivo_duda?: string | null
          original?: Json | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          numero?: number
          valvulas_texto?: string | null
          variedad?: string | null
          calidad?: string | null
          fecha_inicio?: string | null
          peso_baba?: number | null
          fecha_salida_secado?: string | null
          peso_fermentado?: number | null
          peso_final?: number | null
          fecha_fin?: string | null
          fecha_despacho?: string | null
          peso_salida?: number | null
          observaciones?: string | null
          origen?: string
          dudoso?: boolean
          motivo_duda?: string | null
          original?: Json | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "finca_baches_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      firmas_eventos: {
        Row: {
          actor: string | null
          detalle: Json
          firmante_id: string | null
          hash: string
          hash_previo: string | null
          id: number
          ip: string | null
          ocurrido_en: string
          sobre_id: string
          tipo: string
          user_agent: string | null
        }
        Insert: {
          actor?: string | null
          detalle?: Json
          firmante_id?: string | null
          hash?: string
          hash_previo?: string | null
          id?: never
          ip?: string | null
          ocurrido_en?: string
          sobre_id: string
          tipo: string
          user_agent?: string | null
        }
        Update: {
          actor?: string | null
          detalle?: Json
          firmante_id?: string | null
          hash?: string
          hash_previo?: string | null
          id?: never
          ip?: string | null
          ocurrido_en?: string
          sobre_id?: string
          tipo?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "firmas_eventos_actor_fkey"
            columns: ["actor"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "firmas_eventos_firmante_id_fkey"
            columns: ["firmante_id"]
            isOneToOne: false
            referencedRelation: "firmas_firmantes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "firmas_eventos_sobre_id_fkey"
            columns: ["sobre_id"]
            isOneToOne: false
            referencedRelation: "firmas_sobres"
            referencedColumns: ["id"]
          },
        ]
      }
      firmas_firmantes: {
        Row: {
          codigo_hash: string | null
          codigo_intentos: number
          codigo_vence: string | null
          created_at: string
          documento: string | null
          documento_firmado: string | null
          email: string
          estado: string
          firma_modo: string | null
          firma_path: string | null
          firmado_en: string | null
          firmado_ip: string | null
          firmado_user_agent: string | null
          id: string
          motivo_rechazo: string | null
          nombre: string
          nombre_firmado: string | null
          notificado_en: string | null
          orden: number
          posicion: Json | null
          rechazado_en: string | null
          rol: string | null
          sobre_id: string
          token_hash: string | null
          verificado_canal: string | null
          verificado_en: string | null
        }
        Insert: {
          codigo_hash?: string | null
          codigo_intentos?: number
          codigo_vence?: string | null
          created_at?: string
          documento?: string | null
          documento_firmado?: string | null
          email: string
          estado?: string
          firma_modo?: string | null
          firma_path?: string | null
          firmado_en?: string | null
          firmado_ip?: string | null
          firmado_user_agent?: string | null
          id?: string
          motivo_rechazo?: string | null
          nombre: string
          nombre_firmado?: string | null
          notificado_en?: string | null
          orden?: number
          posicion?: Json | null
          rechazado_en?: string | null
          rol?: string | null
          sobre_id: string
          token_hash?: string | null
          verificado_canal?: string | null
          verificado_en?: string | null
        }
        Update: {
          codigo_hash?: string | null
          codigo_intentos?: number
          codigo_vence?: string | null
          created_at?: string
          documento?: string | null
          documento_firmado?: string | null
          email?: string
          estado?: string
          firma_modo?: string | null
          firma_path?: string | null
          firmado_en?: string | null
          firmado_ip?: string | null
          firmado_user_agent?: string | null
          id?: string
          motivo_rechazo?: string | null
          nombre?: string
          nombre_firmado?: string | null
          notificado_en?: string | null
          orden?: number
          posicion?: Json | null
          rechazado_en?: string | null
          rol?: string | null
          sobre_id?: string
          token_hash?: string | null
          verificado_canal?: string | null
          verificado_en?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "firmas_firmantes_sobre_id_fkey"
            columns: ["sobre_id"]
            isOneToOne: false
            referencedRelation: "firmas_sobres"
            referencedColumns: ["id"]
          },
        ]
      }
      firmas_sobres: {
        Row: {
          anulado_en: string | null
          codigo: string
          completado_en: string | null
          created_at: string
          created_by: string
          en_orden: boolean
          enviado_en: string | null
          estado: string
          firmado_path: string | null
          firmado_sha256: string | null
          id: string
          idioma: string
          mensaje: string | null
          motivo_anulacion: string | null
          original_bytes: number
          original_nombre: string
          original_paginas: number
          original_path: string
          original_sha256: string
          tipo: string
          titulo: string
          updated_at: string
          vence_en: string | null
        }
        Insert: {
          anulado_en?: string | null
          codigo?: string
          completado_en?: string | null
          created_at?: string
          created_by?: string
          en_orden?: boolean
          enviado_en?: string | null
          estado?: string
          firmado_path?: string | null
          firmado_sha256?: string | null
          id?: string
          idioma?: string
          mensaje?: string | null
          motivo_anulacion?: string | null
          original_bytes: number
          original_nombre: string
          original_paginas: number
          original_path: string
          original_sha256: string
          tipo: string
          titulo: string
          updated_at?: string
          vence_en?: string | null
        }
        Update: {
          anulado_en?: string | null
          codigo?: string
          completado_en?: string | null
          created_at?: string
          created_by?: string
          en_orden?: boolean
          enviado_en?: string | null
          estado?: string
          firmado_path?: string | null
          firmado_sha256?: string | null
          id?: string
          idioma?: string
          mensaje?: string | null
          motivo_anulacion?: string | null
          original_bytes?: number
          original_nombre?: string
          original_paginas?: number
          original_path?: string
          original_sha256?: string
          tipo?: string
          titulo?: string
          updated_at?: string
          vence_en?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "firmas_sobres_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      commission_calcs: {
        Row: {
          agent: string | null;
          applied_pct: number | null;
          commission_cop: number | null;
          cost_total_cop: number;
          created_at: string;
          created_by: string | null;
          dispatch_id: string | null;
          gross_utility: number | null;
          id: string;
          level: Database["public"]["Enums"]["commission_level"];
          market: Database["public"]["Enums"]["market"];
          quote_id: string | null;
          role: Database["public"]["Enums"]["commission_role"];
          sale_total_cop: number;
        };
        Insert: {
          agent?: string | null;
          applied_pct?: number | null;
          commission_cop?: number | null;
          cost_total_cop: number;
          created_at?: string;
          created_by?: string | null;
          dispatch_id?: string | null;
          gross_utility?: number | null;
          id?: string;
          level: Database["public"]["Enums"]["commission_level"];
          market: Database["public"]["Enums"]["market"];
          quote_id?: string | null;
          role: Database["public"]["Enums"]["commission_role"];
          sale_total_cop: number;
        };
        Update: {
          agent?: string | null;
          applied_pct?: number | null;
          commission_cop?: number | null;
          cost_total_cop?: number;
          created_at?: string;
          created_by?: string | null;
          dispatch_id?: string | null;
          gross_utility?: number | null;
          id?: string;
          level?: Database["public"]["Enums"]["commission_level"];
          market?: Database["public"]["Enums"]["market"];
          quote_id?: string | null;
          role?: Database["public"]["Enums"]["commission_role"];
          sale_total_cop?: number;
        };
        Relationships: [];
      };
      commission_rules: {
        Row: {
          created_at: string;
          id: string;
          level: Database["public"]["Enums"]["commission_level"];
          market: Database["public"]["Enums"]["market"];
          pct_full: number;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          level: Database["public"]["Enums"]["commission_level"];
          market: Database["public"]["Enums"]["market"];
          pct_full: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          level?: Database["public"]["Enums"]["commission_level"];
          market?: Database["public"]["Enums"]["market"];
          pct_full?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      compra_cotizaciones: {
        Row: {
          archivo_nombre: string | null;
          archivo_path: string | null;
          created_at: string;
          created_by: string | null;
          descripcion: string | null;
          id: string;
          incluye_iva: boolean;
          moneda: string;
          monto: number;
          nit: string | null;
          notas: string | null;
          proveedor: string;
          solicitud_id: string;
          proveedor_id: string | null;
          updated_at: string;
          tiempo_entrega: string | null;
          valida_hasta: string | null;
        };
        Insert: {
          archivo_nombre?: string | null;
          archivo_path?: string | null;
          created_at?: string;
          created_by?: string | null;
          descripcion?: string | null;
          id?: string;
          incluye_iva?: boolean;
          moneda?: string;
          monto: number;
          nit?: string | null;
          notas?: string | null;
          proveedor: string;
          proveedor_id?: string | null;
          solicitud_id: string;
          updated_at?: string;
          tiempo_entrega?: string | null;
          valida_hasta?: string | null;
        };
        Update: {
          archivo_nombre?: string | null;
          archivo_path?: string | null;
          created_at?: string;
          created_by?: string | null;
          descripcion?: string | null;
          id?: string;
          incluye_iva?: boolean;
          moneda?: string;
          monto?: number;
          nit?: string | null;
          notas?: string | null;
          proveedor?: string;
          solicitud_id?: string;
          proveedor_id?: string | null;
          updated_at?: string;
          tiempo_entrega?: string | null;
          valida_hasta?: string | null;
        };
        Relationships: [];
      };
      ventas: {
        Row: {
          bonificacion: number;
          bultos: number | null;
          cliente: string;
          fecha: string;
          fila: number;
          id: string;
          kg: number;
          mercado: string | null;
          odc: string | null;
          origen: string | null;
          synced_at: string;
          valor_pagar: number;
          valor_total: number;
        };
        Insert: {
          bonificacion?: number;
          bultos?: number | null;
          cliente: string;
          fecha: string;
          fila: number;
          id?: string;
          kg?: number;
          mercado?: string | null;
          odc?: string | null;
          origen?: string | null;
          synced_at?: string;
          valor_pagar?: number;
          valor_total?: number;
        };
        Update: {
          bonificacion?: number;
          bultos?: number | null;
          cliente?: string;
          fecha?: string;
          fila?: number;
          id?: string;
          kg?: number;
          mercado?: string | null;
          odc?: string | null;
          origen?: string | null;
          synced_at?: string;
          valor_pagar?: number;
          valor_total?: number;
        };
        Relationships: [];
      };
      broker_statements: {
        Row: {
          id: string;
          filename: string;
          statement_date: string;
          account: string;
          file_hash: string;
          num_positions: number | null;
          processed_at: string;
        };
        Insert: {
          id?: string;
          filename?: string;
          statement_date?: string;
          account?: string;
          file_hash?: string;
          num_positions?: number | null;
          processed_at?: string;
        };
        Update: {
          id?: string;
          filename?: string;
          statement_date?: string;
          account?: string;
          file_hash?: string;
          num_positions?: number | null;
          processed_at?: string;
        };
        Relationships: [];
      };
      broker_positions: {
        Row: {
          id: string;
          statement_date: string;
          account: string;
          trade_date: string | null;
          card: string | null;
          long_qty: number;
          short_qty: number;
          option_type: string | null;
          contract_month: string | null;
          exchange: string | null;
          strike: number | null;
          settle_price: number | null;
          last_trade_date: string | null;
          avg_price: number | null;
          open_price: number | null;
          market_value: number | null;
          dr_cr: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          statement_date?: string;
          account?: string;
          trade_date?: string | null;
          card?: string | null;
          long_qty?: number;
          short_qty?: number;
          option_type?: string | null;
          contract_month?: string | null;
          exchange?: string | null;
          strike?: number | null;
          settle_price?: number | null;
          last_trade_date?: string | null;
          avg_price?: number | null;
          open_price?: number | null;
          market_value?: number | null;
          dr_cr?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          statement_date?: string;
          account?: string;
          trade_date?: string | null;
          card?: string | null;
          long_qty?: number;
          short_qty?: number;
          option_type?: string | null;
          contract_month?: string | null;
          exchange?: string | null;
          strike?: number | null;
          settle_price?: number | null;
          last_trade_date?: string | null;
          avg_price?: number | null;
          open_price?: number | null;
          market_value?: number | null;
          dr_cr?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      account_balance: {
        Row: {
          id: string;
          statement_date: string;
          account: string;
          beginning_balance: number | null;
          ending_balance: number | null;
          total_equity: number | null;
          long_option_value: number | null;
          short_option_value: number | null;
          net_option_value: number | null;
          net_liquidating_value: number | null;
          prior_net_liquidating_value: number | null;
          market_variance: number | null;
          initial_margin: number | null;
          maintenance_margin: number | null;
          excess_equity: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          statement_date?: string;
          account?: string;
          beginning_balance?: number | null;
          ending_balance?: number | null;
          total_equity?: number | null;
          long_option_value?: number | null;
          short_option_value?: number | null;
          net_option_value?: number | null;
          net_liquidating_value?: number | null;
          prior_net_liquidating_value?: number | null;
          market_variance?: number | null;
          initial_margin?: number | null;
          maintenance_margin?: number | null;
          excess_equity?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          statement_date?: string;
          account?: string;
          beginning_balance?: number | null;
          ending_balance?: number | null;
          total_equity?: number | null;
          long_option_value?: number | null;
          short_option_value?: number | null;
          net_option_value?: number | null;
          net_liquidating_value?: number | null;
          prior_net_liquidating_value?: number | null;
          market_variance?: number | null;
          initial_margin?: number | null;
          maintenance_margin?: number | null;
          excess_equity?: number | null;
          created_at?: string;
        };
        Relationships: [];
      };
      broker_pnl: {
        Row: {
          id: string;
          statement_date: string;
          account: string;
          realized_pnl_mtd: number | null;
          realized_pnl_ytd: number | null;
          currency: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          statement_date?: string;
          account?: string;
          realized_pnl_mtd?: number | null;
          realized_pnl_ytd?: number | null;
          currency?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          statement_date?: string;
          account?: string;
          realized_pnl_mtd?: number | null;
          realized_pnl_ytd?: number | null;
          currency?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      cocoa_ratios: {
        Row: {
          id: string;
          report_date: string;
          categoria: string;
          producto: string;
          incoterm: string | null;
          mercado: string | null;
          ratio: number;
          ratio_anterior: number | null;
          precio_usd: number | null;
          precio_gbp: number | null;
          precio_eur: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          report_date?: string;
          categoria?: string;
          producto?: string;
          incoterm?: string | null;
          mercado?: string | null;
          ratio?: number;
          ratio_anterior?: number | null;
          precio_usd?: number | null;
          precio_gbp?: number | null;
          precio_eur?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          report_date?: string;
          categoria?: string;
          producto?: string;
          incoterm?: string | null;
          mercado?: string | null;
          ratio?: number;
          ratio_anterior?: number | null;
          precio_usd?: number | null;
          precio_gbp?: number | null;
          precio_eur?: number | null;
          created_at?: string;
        };
        Relationships: [];
      };
      cocoa_futuros: {
        Row: {
          id: string;
          report_date: string;
          contrato: string;
          valor: number;
          valor_anterior: number | null;
          moneda: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          report_date?: string;
          contrato?: string;
          valor?: number;
          valor_anterior?: number | null;
          moneda?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          report_date?: string;
          contrato?: string;
          valor?: number;
          valor_anterior?: number | null;
          moneda?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      cocoa_report_tables: {
        Row: {
          id: string;
          reporte: string;
          report_date: string;
          pdf_url: string | null;
          matriz: Json;
          synced_at: string;
        };
        Insert: {
          id?: string;
          reporte?: string;
          report_date?: string;
          pdf_url?: string | null;
          matriz?: Json;
          synced_at?: string;
        };
        Update: {
          id?: string;
          reporte?: string;
          report_date?: string;
          pdf_url?: string | null;
          matriz?: Json;
          synced_at?: string;
        };
        Relationships: [];
      };
      cocoa_differentials: {
        Row: {
          id: string;
          report_date: string;
          origen: string;
          grado: string | null;
          valor: number;
          unidad: string;
          fuente: string;
          metodo: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          report_date?: string;
          origen?: string;
          grado?: string | null;
          valor?: number;
          unidad?: string;
          fuente?: string;
          metodo?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          report_date?: string;
          origen?: string;
          grado?: string | null;
          valor?: number;
          unidad?: string;
          fuente?: string;
          metodo?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      ajustes_mercado: {
        Row: {
          clave: string;
          valor: number | null;
          texto: string | null;
          descripcion: string | null;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          clave?: string;
          valor?: number | null;
          texto?: string | null;
          descripcion?: string | null;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          clave?: string;
          valor?: number | null;
          texto?: string | null;
          descripcion?: string | null;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      cotizador_parametros: {
        Row: {
          clave: string;
          valor: number;
          unidad: "ratio" | "cop_kg";
          descripcion: string;
          orden: number;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          clave: string;
          valor: number;
          unidad: "ratio" | "cop_kg";
          descripcion: string;
          orden?: number;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          clave?: string;
          valor?: number;
          unidad?: "ratio" | "cop_kg";
          descripcion?: string;
          orden?: number;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      proveedores_insumos: {
        Row: {
          id: string;
          codigo: string;
          auth_user_id: string | null;
          tipo_persona: Database["public"]["Enums"]["persona_tipo"];
          tipo_documento: Database["public"]["Enums"]["documento_tipo"];
          numero_documento: string;
          nombres: string | null;
          apellidos: string | null;
          razon_social: string | null;
          email: string;
          telefono: string;
          direccion: string | null;
          departamento: string | null;
          municipio: string | null;
          categorias: Database["public"]["Enums"]["compra_categoria"][];
          descripcion: string | null;
          banco: string | null;
          tipo_cuenta: string | null;
          numero_cuenta: string | null;
          titular_cuenta: string | null;
          documento_titular: string | null;
          estado: Database["public"]["Enums"]["proveedor_insumo_estado"];
          motivo_rechazo: string | null;
          verificado_por: string | null;
          verificado_en: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          codigo?: string;
          auth_user_id?: string | null;
          tipo_persona?: Database["public"]["Enums"]["persona_tipo"];
          tipo_documento?: Database["public"]["Enums"]["documento_tipo"];
          numero_documento?: string;
          nombres?: string | null;
          apellidos?: string | null;
          razon_social?: string | null;
          email?: string;
          telefono?: string;
          direccion?: string | null;
          departamento?: string | null;
          municipio?: string | null;
          categorias?: Database["public"]["Enums"]["compra_categoria"][];
          descripcion?: string | null;
          banco?: string | null;
          tipo_cuenta?: string | null;
          numero_cuenta?: string | null;
          titular_cuenta?: string | null;
          documento_titular?: string | null;
          estado?: Database["public"]["Enums"]["proveedor_insumo_estado"];
          motivo_rechazo?: string | null;
          verificado_por?: string | null;
          verificado_en?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          codigo?: string;
          auth_user_id?: string | null;
          tipo_persona?: Database["public"]["Enums"]["persona_tipo"];
          tipo_documento?: Database["public"]["Enums"]["documento_tipo"];
          numero_documento?: string;
          nombres?: string | null;
          apellidos?: string | null;
          razon_social?: string | null;
          email?: string;
          telefono?: string;
          direccion?: string | null;
          departamento?: string | null;
          municipio?: string | null;
          categorias?: Database["public"]["Enums"]["compra_categoria"][];
          descripcion?: string | null;
          banco?: string | null;
          tipo_cuenta?: string | null;
          numero_cuenta?: string | null;
          titular_cuenta?: string | null;
          documento_titular?: string | null;
          estado?: Database["public"]["Enums"]["proveedor_insumo_estado"];
          motivo_rechazo?: string | null;
          verificado_por?: string | null;
          verificado_en?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      proveedor_insumo_documentos: {
        Row: {
          id: string;
          proveedor_id: string;
          tipo: Database["public"]["Enums"]["documento_proveedor_tipo"];
          archivo_path: string;
          archivo_nombre: string | null;
          vence_el: string | null;
          subido_en: string;
        };
        Insert: {
          id?: string;
          proveedor_id?: string;
          tipo?: Database["public"]["Enums"]["documento_proveedor_tipo"];
          archivo_path?: string;
          archivo_nombre?: string | null;
          vence_el?: string | null;
          subido_en?: string;
        };
        Update: {
          id?: string;
          proveedor_id?: string;
          tipo?: Database["public"]["Enums"]["documento_proveedor_tipo"];
          archivo_path?: string;
          archivo_nombre?: string | null;
          vence_el?: string | null;
          subido_en?: string;
        };
        Relationships: [];
      };
      cuentas_cobro: {
        Row: {
          id: string;
          consecutivo: string;
          proveedor_id: string;
          solicitud_id: string | null;
          fecha: string;
          concepto: string | null;
          estado: Database["public"]["Enums"]["cuenta_cobro_estado"];
          motivo_rechazo: string | null;
          decidida_por: string | null;
          decidida_en: string | null;
          pagada_en: string | null;
          pago_referencia: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          consecutivo?: string;
          proveedor_id?: string;
          solicitud_id?: string | null;
          fecha?: string;
          concepto?: string | null;
          estado?: Database["public"]["Enums"]["cuenta_cobro_estado"];
          motivo_rechazo?: string | null;
          decidida_por?: string | null;
          decidida_en?: string | null;
          pagada_en?: string | null;
          pago_referencia?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          consecutivo?: string;
          proveedor_id?: string;
          solicitud_id?: string | null;
          fecha?: string;
          concepto?: string | null;
          estado?: Database["public"]["Enums"]["cuenta_cobro_estado"];
          motivo_rechazo?: string | null;
          decidida_por?: string | null;
          decidida_en?: string | null;
          pagada_en?: string | null;
          pago_referencia?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      cuenta_cobro_items: {
        Row: {
          id: string;
          cuenta_id: string;
          orden: number;
          descripcion: string;
          cantidad: number;
          valor_unitario: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          cuenta_id?: string;
          orden?: number;
          descripcion?: string;
          cantidad?: number;
          valor_unitario?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          cuenta_id?: string;
          orden?: number;
          descripcion?: string;
          cantidad?: number;
          valor_unitario?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      market_intel: {
        Row: {
          id: string;
          article_id: string;
          title: string;
          abstract: string | null;
          resumen: string | null;
          author: string | null;
          market_name: string | null;
          url: string | null;
          texto: string | null;
          published_at: string;
          synced_at: string;
        };
        Insert: {
          id?: string;
          article_id?: string;
          title?: string;
          abstract?: string | null;
          resumen?: string | null;
          author?: string | null;
          market_name?: string | null;
          url?: string | null;
          texto?: string | null;
          published_at?: string;
          synced_at?: string;
        };
        Update: {
          id?: string;
          article_id?: string;
          title?: string;
          abstract?: string | null;
          resumen?: string | null;
          author?: string | null;
          market_name?: string | null;
          url?: string | null;
          texto?: string | null;
          published_at?: string;
          synced_at?: string;
        };
        Relationships: [];
      };
      market_data: {
        Row: {
          id: string;
          date: string;
          ticker: string;
          close_price: number | null;
          open_price: number | null;
          high: number | null;
          low: number | null;
          volume: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          date?: string;
          ticker?: string;
          close_price?: number | null;
          open_price?: number | null;
          high?: number | null;
          low?: number | null;
          volume?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          date?: string;
          ticker?: string;
          close_price?: number | null;
          open_price?: number | null;
          high?: number | null;
          low?: number | null;
          volume?: number | null;
          created_at?: string;
        };
        Relationships: [];
      };
      trm_data: {
        Row: {
          id: string;
          date: string;
          trm: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          date?: string;
          trm?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          date?: string;
          trm?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      options_board: {
        Row: {
          id: string;
          date: string;
          contract_month: string;
          underlying_price: number | null;
          dte: number | null;
          expiration: string | null;
          volatility_calls: number | null;
          volatility_puts: number | null;
          interest_rate: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          date?: string;
          contract_month?: string;
          underlying_price?: number | null;
          dte?: number | null;
          expiration?: string | null;
          volatility_calls?: number | null;
          volatility_puts?: number | null;
          interest_rate?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          date?: string;
          contract_month?: string;
          underlying_price?: number | null;
          dte?: number | null;
          expiration?: string | null;
          volatility_calls?: number | null;
          volatility_puts?: number | null;
          interest_rate?: number | null;
          created_at?: string;
        };
        Relationships: [];
      };
      options_chain: {
        Row: {
          id: string;
          board_id: string;
          strike: number;
          call_premium: number | null;
          call_delta: number | null;
          call_delta_calc: number | null;
          put_premium: number | null;
          put_delta: number | null;
          put_delta_calc: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          board_id?: string;
          strike?: number;
          call_premium?: number | null;
          call_delta?: number | null;
          call_delta_calc?: number | null;
          put_premium?: number | null;
          put_delta?: number | null;
          put_delta_calc?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          board_id?: string;
          strike?: number;
          call_premium?: number | null;
          call_delta?: number | null;
          call_delta_calc?: number | null;
          put_premium?: number | null;
          put_delta?: number | null;
          put_delta_calc?: number | null;
          created_at?: string;
        };
        Relationships: [];
      };
      risk_snapshots: {
        Row: {
          id: string;
          date: string;
          total_physical_tonnes: number | null;
          covered_tonnes: number | null;
          coverage_pct: number | null;
          cacao_price_usd: number | null;
          trm: number | null;
          net_liquidating_value: number | null;
          unrealized_pnl_physical: number | null;
          unrealized_pnl_hedge: number | null;
          collar_floor: number | null;
          collar_cap: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          date?: string;
          total_physical_tonnes?: number | null;
          covered_tonnes?: number | null;
          coverage_pct?: number | null;
          cacao_price_usd?: number | null;
          trm?: number | null;
          net_liquidating_value?: number | null;
          unrealized_pnl_physical?: number | null;
          unrealized_pnl_hedge?: number | null;
          collar_floor?: number | null;
          collar_cap?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          date?: string;
          total_physical_tonnes?: number | null;
          covered_tonnes?: number | null;
          coverage_pct?: number | null;
          cacao_price_usd?: number | null;
          trm?: number | null;
          net_liquidating_value?: number | null;
          unrealized_pnl_physical?: number | null;
          unrealized_pnl_hedge?: number | null;
          collar_floor?: number | null;
          collar_cap?: number | null;
          created_at?: string;
        };
        Relationships: [];
      };
      reunion_preparaciones: {
        Row: { id: string; meeting_id: string; resumen: string; notas: string; generado_en: string | null; created_at: string; updated_at: string };
        Insert: { id?: string; meeting_id: string; resumen?: string; notas?: string; generado_en?: string | null; created_at?: string; updated_at?: string };
        Update: { id?: string; meeting_id?: string; resumen?: string; notas?: string; generado_en?: string | null; created_at?: string; updated_at?: string };
        Relationships: [
          {
            foreignKeyName: "reunion_preparaciones_meeting_id_fkey";
            columns: ["meeting_id"];
            isOneToOne: true;
            referencedRelation: "meetings";
            referencedColumns: ["id"];
          },
        ];
      };
      reunion_puntos: {
        Row: { id: string; preparacion_id: string; titulo: string; detalle: string | null; hecho: boolean; origen: string; orden: number; created_at: string };
        Insert: { id?: string; preparacion_id: string; titulo: string; detalle?: string | null; hecho?: boolean; origen?: string; orden?: number; created_at?: string };
        Update: { id?: string; preparacion_id?: string; titulo?: string; detalle?: string | null; hecho?: boolean; origen?: string; orden?: number; created_at?: string };
        Relationships: [
          {
            foreignKeyName: "reunion_puntos_preparacion_id_fkey";
            columns: ["preparacion_id"];
            isOneToOne: false;
            referencedRelation: "reunion_preparaciones";
            referencedColumns: ["id"];
          },
        ];
      };
      preguntas: {
        Row: {
          area: Database["public"]["Enums"]["department"] | null;
          bloquea: string | null;
          contexto: string | null;
          created_at: string;
          created_by: string | null;
          estado: Database["public"]["Enums"]["pregunta_estado"];
          id: string;
          meeting_id: string | null;
          para_quien: string | null;
          pregunta: string;
          prioridad: Database["public"]["Enums"]["pregunta_prioridad"];
          respondida_en: string | null;
          respondida_por: string | null;
          respuesta: string | null;
          updated_at: string;
        };
        Insert: {
          area?: Database["public"]["Enums"]["department"] | null;
          bloquea?: string | null;
          contexto?: string | null;
          created_at?: string;
          created_by?: string | null;
          estado?: Database["public"]["Enums"]["pregunta_estado"];
          id?: string;
          meeting_id?: string | null;
          para_quien?: string | null;
          pregunta: string;
          prioridad?: Database["public"]["Enums"]["pregunta_prioridad"];
          respondida_en?: string | null;
          respondida_por?: string | null;
          respuesta?: string | null;
          updated_at?: string;
        };
        Update: {
          area?: Database["public"]["Enums"]["department"] | null;
          bloquea?: string | null;
          contexto?: string | null;
          created_at?: string;
          created_by?: string | null;
          estado?: Database["public"]["Enums"]["pregunta_estado"];
          id?: string;
          meeting_id?: string | null;
          para_quien?: string | null;
          pregunta?: string;
          prioridad?: Database["public"]["Enums"]["pregunta_prioridad"];
          respondida_en?: string | null;
          respondida_por?: string | null;
          respuesta?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      comision_comerciales: {
        Row: { nombre: string; profile_id: string | null; es_casa: boolean; created_at: string; updated_at: string };
        Insert: { nombre: string; profile_id?: string | null; es_casa?: boolean; created_at?: string; updated_at?: string };
        Update: { nombre?: string; profile_id?: string | null; es_casa?: boolean; created_at?: string; updated_at?: string };
        Relationships: [];
      };
      comision_periodos: {
        Row: {
          id: string; anio: number; mes: number; mes_nombre: string | null;
          mercado_por_defecto: string | null; umbral_senior_ton: number | null;
          share_vendedor: number | null; share_comprador: number | null;
          transporte_kg: number | null; seleccion_kg: number | null;
          toneladas: number; utilidad: number; total_comisiones: number; suma_lineas: number;
          origen: string;
          synced_at: string; created_at: string; updated_at: string;
        };
        Insert: {
          id?: string; anio: number; mes: number; mes_nombre?: string | null;
          mercado_por_defecto?: string | null; umbral_senior_ton?: number | null;
          share_vendedor?: number | null; share_comprador?: number | null;
          transporte_kg?: number | null; seleccion_kg?: number | null;
          toneladas?: number; utilidad?: number; total_comisiones?: number; suma_lineas?: number;
          origen?: string;
          synced_at?: string; created_at?: string; updated_at?: string;
        };
        Update: {
          id?: string; anio?: number; mes?: number; mes_nombre?: string | null;
          mercado_por_defecto?: string | null; umbral_senior_ton?: number | null;
          share_vendedor?: number | null; share_comprador?: number | null;
          transporte_kg?: number | null; seleccion_kg?: number | null;
          toneladas?: number; utilidad?: number; total_comisiones?: number; suma_lineas?: number;
          origen?: string;
          synced_at?: string; created_at?: string; updated_at?: string;
        };
        Relationships: [];
      };
      comision_lineas: {
        Row: {
          id: string; periodo_id: string; comercial: string; profile_id: string | null;
          anio: number; mes: number;
          ton_venta: number; ton_compra: number; ton_total: number;
          nivel: string | null; pct_techo: number | null;
          utilidad_venta: number; utilidad_compra: number;
          comision_venta: number; comision_compra: number; total_pagar: number;
          origen: string;
          created_at: string;
        };
        Insert: {
          id?: string; periodo_id: string; comercial: string; profile_id?: string | null;
          anio: number; mes: number;
          ton_venta?: number; ton_compra?: number; ton_total?: number;
          nivel?: string | null; pct_techo?: number | null;
          utilidad_venta?: number; utilidad_compra?: number;
          comision_venta?: number; comision_compra?: number; total_pagar?: number;
          origen?: string;
          created_at?: string;
        };
        Update: {
          id?: string; periodo_id?: string; comercial?: string; profile_id?: string | null;
          anio?: number; mes?: number;
          ton_venta?: number; ton_compra?: number; ton_total?: number;
          nivel?: string | null; pct_techo?: number | null;
          utilidad_venta?: number; utilidad_compra?: number;
          comision_venta?: number; comision_compra?: number; total_pagar?: number;
          origen?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      comision_operaciones: {
        Row: {
          id: string; periodo_id: string; fila: number; fecha: string | null;
          cliente: string | null; odc: string | null; descripcion: string | null;
          kg: number; utilidad_bruta: number; proveedor: string | null;
          vendedor: string | null; comprador: string | null; kg_aroco: number;
          costo_transp_selec: number; utilidad_neta: number; remision: string | null;
          destino: string | null; mercado: string | null;
          comision_vendedor: number; comision_comprador: number; created_at: string;
        };
        Insert: {
          id?: string; periodo_id: string; fila: number; fecha?: string | null;
          cliente?: string | null; odc?: string | null; descripcion?: string | null;
          kg?: number; utilidad_bruta?: number; proveedor?: string | null;
          vendedor?: string | null; comprador?: string | null; kg_aroco?: number;
          costo_transp_selec?: number; utilidad_neta?: number; remision?: string | null;
          destino?: string | null; mercado?: string | null;
          comision_vendedor?: number; comision_comprador?: number; created_at?: string;
        };
        Update: {
          id?: string; periodo_id?: string; fila?: number; fecha?: string | null;
          cliente?: string | null; odc?: string | null; descripcion?: string | null;
          kg?: number; utilidad_bruta?: number; proveedor?: string | null;
          vendedor?: string | null; comprador?: string | null; kg_aroco?: number;
          costo_transp_selec?: number; utilidad_neta?: number; remision?: string | null;
          destino?: string | null; mercado?: string | null;
          comision_vendedor?: number; comision_comprador?: number; created_at?: string;
        };
        Relationships: [];
      };
      compra_solicitudes: {
        Row: {
          aprobada_en: string | null;
          aprobada_por: string | null;
          area: Database["public"]["Enums"]["department"] | null;
          categoria: Database["public"]["Enums"]["compra_categoria"];
          consecutivo: string;
          cotizacion_elegida_id: string | null;
          created_at: string;
          created_by: string | null;
          descripcion: string | null;
          entrega_notas: string | null;
          enviada_en: string | null;
          estado: Database["public"]["Enums"]["compra_estado"];
          id: string;
          justificacion: string | null;
          motivo_rechazo: string | null;
          pagada_en: string | null;
          pagada_por: string | null;
          pago_medio: string | null;
          pago_referencia: string | null;
          recibida_en: string | null;
          recibida_por: string | null;
          titulo: string;
          updated_at: string;
        };
        Insert: {
          aprobada_en?: string | null;
          aprobada_por?: string | null;
          area?: Database["public"]["Enums"]["department"] | null;
          categoria?: Database["public"]["Enums"]["compra_categoria"];
          consecutivo?: string;
          cotizacion_elegida_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          descripcion?: string | null;
          entrega_notas?: string | null;
          enviada_en?: string | null;
          estado?: Database["public"]["Enums"]["compra_estado"];
          id?: string;
          justificacion?: string | null;
          motivo_rechazo?: string | null;
          pagada_en?: string | null;
          pagada_por?: string | null;
          pago_medio?: string | null;
          pago_referencia?: string | null;
          recibida_en?: string | null;
          recibida_por?: string | null;
          titulo: string;
          updated_at?: string;
        };
        Update: {
          aprobada_en?: string | null;
          aprobada_por?: string | null;
          area?: Database["public"]["Enums"]["department"] | null;
          categoria?: Database["public"]["Enums"]["compra_categoria"];
          consecutivo?: string;
          cotizacion_elegida_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          descripcion?: string | null;
          entrega_notas?: string | null;
          enviada_en?: string | null;
          estado?: Database["public"]["Enums"]["compra_estado"];
          id?: string;
          justificacion?: string | null;
          motivo_rechazo?: string | null;
          pagada_en?: string | null;
          pagada_por?: string | null;
          pago_medio?: string | null;
          pago_referencia?: string | null;
          recibida_en?: string | null;
          recibida_por?: string | null;
          titulo?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      dispatches: {
        Row: {
          qty_baba_kg: number;
          qty_estandar_kg: number;
          qty_fairtrade_kg: number;
          qty_rainforest_kg: number;
          qty_pasilla_kg: number;
          lote_origen_id: string | null;
          bultos: number | null;
          created_at: string;
          created_by: string | null;
          destination: string | null;
          dispatch_date: string | null;
          id: string;
          lead_id: string | null;
          lot_id: string | null;
          needs_review: boolean;
          oc: string | null;
          origin: string | null;
          purchase_price_cop_kg: number | null;
          qty_corriente_c_kg: number;
          qty_corriente_kg: number;
          qty_kg: number;
          qty_organico_kg: number;
          qty_premium_kg: number;
          remision_entrada: string | null;
          remision_salida: string | null;
          source: string | null;
          source_key: string | null;
          total_salida_kg: number | null;
          updated_at: string;
        };
        Insert: {
          qty_baba_kg?: number;
          qty_estandar_kg?: number;
          qty_fairtrade_kg?: number;
          qty_rainforest_kg?: number;
          qty_pasilla_kg?: number;
          lote_origen_id?: string | null;
          bultos?: number | null;
          created_at?: string;
          created_by?: string | null;
          destination?: string | null;
          dispatch_date?: string | null;
          id?: string;
          lead_id?: string | null;
          lot_id?: string | null;
          needs_review?: boolean;
          oc?: string | null;
          origin?: string | null;
          purchase_price_cop_kg?: number | null;
          qty_corriente_c_kg?: number;
          qty_corriente_kg?: number;
          qty_kg: number;
          qty_organico_kg?: number;
          qty_premium_kg?: number;
          remision_entrada?: string | null;
          remision_salida?: string | null;
          source?: string | null;
          source_key?: string | null;
          total_salida_kg?: number | null;
          updated_at?: string;
        };
        Update: {
          qty_baba_kg?: number;
          qty_estandar_kg?: number;
          qty_fairtrade_kg?: number;
          qty_rainforest_kg?: number;
          qty_pasilla_kg?: number;
          lote_origen_id?: string | null;
          bultos?: number | null;
          created_at?: string;
          created_by?: string | null;
          destination?: string | null;
          dispatch_date?: string | null;
          id?: string;
          lead_id?: string | null;
          lot_id?: string | null;
          needs_review?: boolean;
          oc?: string | null;
          origin?: string | null;
          purchase_price_cop_kg?: number | null;
          qty_corriente_c_kg?: number;
          qty_corriente_kg?: number;
          qty_kg?: number;
          qty_organico_kg?: number;
          qty_premium_kg?: number;
          remision_entrada?: string | null;
          remision_salida?: string | null;
          source?: string | null;
          source_key?: string | null;
          total_salida_kg?: number | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      inventario_ajustes: {
        Row: {
          id: string;
          lot_id: string;
          fecha: string;
          tipo: string;
          clase_origen: string;
          clase_destino: string | null;
          kg: number;
          nota: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          lot_id: string;
          fecha?: string;
          tipo: string;
          clase_origen: string;
          clase_destino?: string | null;
          kg: number;
          nota?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          lot_id?: string;
          fecha?: string;
          tipo?: string;
          clase_origen?: string;
          clase_destino?: string | null;
          kg?: number;
          nota?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      inventario_config: {
        Row: {
          id: boolean;
          fuente: string;
          cambiado_en: string | null;
          cambiado_por: string | null;
        };
        Insert: {
          id?: boolean;
          fuente?: string;
          cambiado_en?: string | null;
          cambiado_por?: string | null;
        };
        Update: {
          id?: boolean;
          fuente?: string;
          cambiado_en?: string | null;
          cambiado_por?: string | null;
        };
        Relationships: [];
      };
      inventory_lots: {
        Row: {
          qty_in_baba_kg: number;
          qty_avail_baba_kg: number;
          proveedor_id: string | null;
          responsable: string | null;
          bonificacion_cop_kg: number | null;
          created_by: string | null;
          bodega: string | null;
          bodega_por: string | null;
          bodega_en: string | null;
          bodega_hoja: string | null;
          archivo: string | null;
          variante: string;
          proceso_etapa: string | null;
          proceso_kg: number;
          proceso_desde: string | null;
          precio_pagado_cop_kg: number | null;
          kg_baba_pagado: number | null;
          kg_seco_final: number | null;
          clase: string;
          codigo_nuevo: string | null;
          proveedor: string | null;
          departamento: string | null;
          municipio: string | null;
          qty_in_estandar_kg: number;
          qty_in_fairtrade_kg: number;
          qty_in_rainforest_kg: number;
          qty_in_pasilla_kg: number;
          qty_avail_estandar_kg: number;
          qty_avail_fairtrade_kg: number;
          qty_avail_rainforest_kg: number;
          qty_avail_pasilla_kg: number;
          bultos_in: number;
          bultos_out: number;
          bultos_total: number;
          cadmio: string | null;
          code: string;
          created_at: string;
          entry_date: string | null;
          id: string;
          indice_grano_100g: number | null;
          merma_kg: number;
          merma_pct: number | null;
          needs_review: boolean;
          notes: string | null;
          odc: string | null;
          origin: string | null;
          pasilla_kg: number;
          pasilla_pct: number | null;
          pct_bien_fermentado: number | null;
          pct_fermentacion_total: number | null;
          pct_hongos: number | null;
          pct_humedad: number | null;
          pct_parcialmente_fermentado: number | null;
          pct_pizarroso: number | null;
          pct_purpura: number | null;
          pct_sobre_fermentado: number | null;
          purchase_price_cop_kg: number | null;
          qty_avail_corriente_c_kg: number;
          qty_avail_corriente_kg: number;
          qty_avail_organico_kg: number;
          qty_avail_premium_kg: number;
          qty_available_kg: number;
          qty_in_corriente_c_kg: number;
          qty_in_corriente_kg: number;
          qty_in_kg: number;
          qty_in_organico_kg: number;
          qty_in_premium_kg: number;
          qty_out_kg: number;
          qty_requested_kg: number | null;
          quality: string | null;
          recepcion: string | null;
          remision: string | null;
          samples_pasilla_merma_kg: number;
          source: string;
          updated_at: string;
        };
        Insert: {
          qty_in_baba_kg?: number;
          qty_avail_baba_kg?: number;
          proveedor_id?: string | null;
          responsable?: string | null;
          bonificacion_cop_kg?: number | null;
          created_by?: string | null;
          bodega?: string | null;
          bodega_por?: string | null;
          bodega_en?: string | null;
          bodega_hoja?: string | null;
          archivo?: string | null;
          variante?: string;
          proceso_etapa?: string | null;
          proceso_kg?: number;
          proceso_desde?: string | null;
          precio_pagado_cop_kg?: number | null;
          kg_baba_pagado?: number | null;
          kg_seco_final?: number | null;
          clase?: string;
          codigo_nuevo?: string | null;
          proveedor?: string | null;
          departamento?: string | null;
          municipio?: string | null;
          qty_in_estandar_kg?: number;
          qty_in_fairtrade_kg?: number;
          qty_in_rainforest_kg?: number;
          qty_in_pasilla_kg?: number;
          qty_avail_estandar_kg?: number;
          qty_avail_fairtrade_kg?: number;
          qty_avail_rainforest_kg?: number;
          qty_avail_pasilla_kg?: number;
          bultos_in?: number;
          bultos_out?: number;
          bultos_total?: number;
          cadmio?: string | null;
          code: string;
          created_at?: string;
          entry_date?: string | null;
          id?: string;
          indice_grano_100g?: number | null;
          merma_kg?: number;
          merma_pct?: number | null;
          needs_review?: boolean;
          notes?: string | null;
          odc?: string | null;
          origin?: string | null;
          pasilla_kg?: number;
          pasilla_pct?: number | null;
          pct_bien_fermentado?: number | null;
          pct_fermentacion_total?: number | null;
          pct_hongos?: number | null;
          pct_humedad?: number | null;
          pct_parcialmente_fermentado?: number | null;
          pct_pizarroso?: number | null;
          pct_purpura?: number | null;
          pct_sobre_fermentado?: number | null;
          purchase_price_cop_kg?: number | null;
          qty_avail_corriente_c_kg?: number;
          qty_avail_corriente_kg?: number;
          qty_avail_organico_kg?: number;
          qty_avail_premium_kg?: number;
          qty_available_kg?: number;
          qty_in_corriente_c_kg?: number;
          qty_in_corriente_kg?: number;
          qty_in_kg?: number;
          qty_in_organico_kg?: number;
          qty_in_premium_kg?: number;
          qty_out_kg?: number;
          qty_requested_kg?: number | null;
          quality?: string | null;
          recepcion?: string | null;
          remision?: string | null;
          samples_pasilla_merma_kg?: number;
          source?: string;
          updated_at?: string;
        };
        Update: {
          qty_in_baba_kg?: number;
          qty_avail_baba_kg?: number;
          proveedor_id?: string | null;
          responsable?: string | null;
          bonificacion_cop_kg?: number | null;
          created_by?: string | null;
          bodega?: string | null;
          bodega_por?: string | null;
          bodega_en?: string | null;
          bodega_hoja?: string | null;
          archivo?: string | null;
          variante?: string;
          proceso_etapa?: string | null;
          proceso_kg?: number;
          proceso_desde?: string | null;
          precio_pagado_cop_kg?: number | null;
          kg_baba_pagado?: number | null;
          kg_seco_final?: number | null;
          clase?: string;
          codigo_nuevo?: string | null;
          proveedor?: string | null;
          departamento?: string | null;
          municipio?: string | null;
          qty_in_estandar_kg?: number;
          qty_in_fairtrade_kg?: number;
          qty_in_rainforest_kg?: number;
          qty_in_pasilla_kg?: number;
          qty_avail_estandar_kg?: number;
          qty_avail_fairtrade_kg?: number;
          qty_avail_rainforest_kg?: number;
          qty_avail_pasilla_kg?: number;
          bultos_in?: number;
          bultos_out?: number;
          bultos_total?: number;
          cadmio?: string | null;
          code?: string;
          created_at?: string;
          entry_date?: string | null;
          id?: string;
          indice_grano_100g?: number | null;
          merma_kg?: number;
          merma_pct?: number | null;
          needs_review?: boolean;
          notes?: string | null;
          odc?: string | null;
          origin?: string | null;
          pasilla_kg?: number;
          pasilla_pct?: number | null;
          pct_bien_fermentado?: number | null;
          pct_fermentacion_total?: number | null;
          pct_hongos?: number | null;
          pct_humedad?: number | null;
          pct_parcialmente_fermentado?: number | null;
          pct_pizarroso?: number | null;
          pct_purpura?: number | null;
          pct_sobre_fermentado?: number | null;
          purchase_price_cop_kg?: number | null;
          qty_avail_corriente_c_kg?: number;
          qty_avail_corriente_kg?: number;
          qty_avail_organico_kg?: number;
          qty_avail_premium_kg?: number;
          qty_available_kg?: number;
          qty_in_corriente_c_kg?: number;
          qty_in_corriente_kg?: number;
          qty_in_kg?: number;
          qty_in_organico_kg?: number;
          qty_in_premium_kg?: number;
          qty_out_kg?: number;
          qty_requested_kg?: number | null;
          quality?: string | null;
          recepcion?: string | null;
          remision?: string | null;
          samples_pasilla_merma_kg?: number;
          source?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      inventory_movements: {
        Row: {
          company: string | null;
          created_at: string;
          created_by: string | null;
          date: string;
          id: string;
          kind: Database["public"]["Enums"]["movement_kind"];
          lot_id: string;
          notes: string | null;
          qty_kg: number;
          remision: string | null;
        };
        Insert: {
          company?: string | null;
          created_at?: string;
          created_by?: string | null;
          date?: string;
          id?: string;
          kind: Database["public"]["Enums"]["movement_kind"];
          lot_id: string;
          notes?: string | null;
          qty_kg: number;
          remision?: string | null;
        };
        Update: {
          company?: string | null;
          created_at?: string;
          created_by?: string | null;
          date?: string;
          id?: string;
          kind?: Database["public"]["Enums"]["movement_kind"];
          lot_id?: string;
          notes?: string | null;
          qty_kg?: number;
          remision?: string | null;
        };
        Relationships: [];
      };
      inventory_sync_runs: {
        Row: {
          dispatches_upserted: number;
          duration_ms: number | null;
          error: string | null;
          id: string;
          lots_upserted: number;
          ran_at: string;
          rows_read: number;
          source: string;
          status: string;
        };
        Insert: {
          dispatches_upserted?: number;
          duration_ms?: number | null;
          error?: string | null;
          id?: string;
          lots_upserted?: number;
          ran_at?: string;
          rows_read?: number;
          source?: string;
          status: string;
        };
        Update: {
          dispatches_upserted?: number;
          duration_ms?: number | null;
          error?: string | null;
          id?: string;
          lots_upserted?: number;
          ran_at?: string;
          rows_read?: number;
          source?: string;
          status?: string;
        };
        Relationships: [];
      };
      inventory_quality: {
        Row: {
          cadmio: string | null;
          en_bodega_kg: number;
          entry_date: string | null;
          id: string;
          licor_kg: number;
          oc: string | null;
          por_llegar_kg: number;
          position: number;
          procedencia: string;
          purchase_price_cop_kg: number | null;
          qty_b_kg: number;
          qty_c_kg: number;
          qty_organico_kg: number;
          qty_premium_kg: number;
          source: string;
          synced_at: string;
          tolimax_kg: number;
        };
        Insert: {
          cadmio?: string | null;
          en_bodega_kg?: number;
          entry_date?: string | null;
          id?: string;
          licor_kg?: number;
          oc?: string | null;
          por_llegar_kg?: number;
          position?: number;
          procedencia: string;
          purchase_price_cop_kg?: number | null;
          qty_b_kg?: number;
          qty_c_kg?: number;
          qty_organico_kg?: number;
          qty_premium_kg?: number;
          source?: string;
          synced_at?: string;
          tolimax_kg?: number;
        };
        Update: {
          cadmio?: string | null;
          en_bodega_kg?: number;
          entry_date?: string | null;
          id?: string;
          licor_kg?: number;
          oc?: string | null;
          por_llegar_kg?: number;
          position?: number;
          procedencia?: string;
          purchase_price_cop_kg?: number | null;
          qty_b_kg?: number;
          qty_c_kg?: number;
          qty_organico_kg?: number;
          qty_premium_kg?: number;
          source?: string;
          synced_at?: string;
          tolimax_kg?: number;
        };
        Relationships: [];
      };
      lead_activities: {
        Row: {
          created_at: string;
          created_by: string | null;
          description: string;
          id: string;
          lead_id: string;
          type: Database["public"]["Enums"]["activity_type"];
          user_name: string | null;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          description: string;
          id?: string;
          lead_id: string;
          type?: Database["public"]["Enums"]["activity_type"];
          user_name?: string | null;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          description?: string;
          id?: string;
          lead_id?: string;
          type?: Database["public"]["Enums"]["activity_type"];
          user_name?: string | null;
        };
        Relationships: [];
      };
      leads: {
        Row: {
          city: string | null;
          commercial_owner: string | null;
          company: string;
          contact_email: string | null;
          contact_name: string | null;
          contact_phone: string | null;
          country: string | null;
          created_at: string;
          created_by: string | null;
          id: string;
          market: Database["public"]["Enums"]["market"] | null;
          next_action: string | null;
          next_action_date: string | null;
          notes: string | null;
          potential_value_cop: number | null;
          product_interest: string | null;
          source: string | null;
          status: Database["public"]["Enums"]["lead_status"];
          negocio: "Compra" | "Venta";
          region: string | null;
          cadmio: "Alto" | "Bajo" | null;
          toneladas: number | null;
          type: Database["public"]["Enums"]["lead_type"] | null;
          updated_at: string;
          volume: string | null;
        };
        Insert: {
          city?: string | null;
          commercial_owner?: string | null;
          company: string;
          contact_email?: string | null;
          contact_name?: string | null;
          contact_phone?: string | null;
          country?: string | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          market?: Database["public"]["Enums"]["market"] | null;
          next_action?: string | null;
          next_action_date?: string | null;
          notes?: string | null;
          potential_value_cop?: number | null;
          product_interest?: string | null;
          source?: string | null;
          status?: Database["public"]["Enums"]["lead_status"];
          negocio?: "Compra" | "Venta" | null;
          region?: string | null;
          cadmio?: "Alto" | "Bajo" | null;
          toneladas?: number | null;
          type?: Database["public"]["Enums"]["lead_type"] | null;
          updated_at?: string;
          volume?: string | null;
        };
        Update: {
          city?: string | null;
          commercial_owner?: string | null;
          company?: string;
          contact_email?: string | null;
          contact_name?: string | null;
          contact_phone?: string | null;
          country?: string | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          market?: Database["public"]["Enums"]["market"] | null;
          next_action?: string | null;
          next_action_date?: string | null;
          notes?: string | null;
          potential_value_cop?: number | null;
          product_interest?: string | null;
          source?: string | null;
          status?: Database["public"]["Enums"]["lead_status"];
          negocio?: "Compra" | "Venta" | null;
          region?: string | null;
          cadmio?: "Alto" | "Bajo" | null;
          toneladas?: number | null;
          type?: Database["public"]["Enums"]["lead_type"] | null;
          updated_at?: string;
          volume?: string | null;
        };
        Relationships: [];
      };
      monthly_tonnage: {
        Row: {
          agent: string;
          created_at: string;
          created_by: string | null;
          id: string;
          market: Database["public"]["Enums"]["market"];
          note: string | null;
          period: string;
          role: Database["public"]["Enums"]["commission_role"];
          tons: number;
          updated_at: string;
        };
        Insert: {
          agent: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          market: Database["public"]["Enums"]["market"];
          note?: string | null;
          period: string;
          role?: Database["public"]["Enums"]["commission_role"];
          tons?: number;
          updated_at?: string;
        };
        Update: {
          agent?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          market?: Database["public"]["Enums"]["market"];
          note?: string | null;
          period?: string;
          role?: Database["public"]["Enums"]["commission_role"];
          tons?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      proceso_casos: {
        Row: {
          created_at: string;
          created_by: string | null;
          estado: Database["public"]["Enums"]["proceso_estado"];
          fase_actual: number;
          id: string;
          origen: string | null;
          proceso_key: string;
          proveedor_ref: string | null;
          tipo: Database["public"]["Enums"]["proceso_tipo"];
          titulo: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          estado?: Database["public"]["Enums"]["proceso_estado"];
          fase_actual?: number;
          id?: string;
          origen?: string | null;
          proceso_key?: string;
          proveedor_ref?: string | null;
          tipo: Database["public"]["Enums"]["proceso_tipo"];
          titulo: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          estado?: Database["public"]["Enums"]["proceso_estado"];
          fase_actual?: number;
          id?: string;
          origen?: string | null;
          proceso_key?: string;
          proveedor_ref?: string | null;
          tipo?: Database["public"]["Enums"]["proceso_tipo"];
          titulo?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      proceso_pasos: {
        Row: {
          asignado_a: string | null;
          caso_id: string;
          completado_el: string | null;
          completado_por: string | null;
          created_at: string;
          es_automatico: boolean;
          es_rama: boolean;
          estado: Database["public"]["Enums"]["paso_estado"];
          fase_nombre: string;
          fase_numero: number;
          fecha_limite: string | null;
          id: string;
          notas: string | null;
          numero: string;
          orden: number;
          rol: string;
          titulo: string;
          updated_at: string;
        };
        Insert: {
          asignado_a?: string | null;
          caso_id: string;
          completado_el?: string | null;
          completado_por?: string | null;
          created_at?: string;
          es_automatico?: boolean;
          es_rama?: boolean;
          estado?: Database["public"]["Enums"]["paso_estado"];
          fase_nombre: string;
          fase_numero: number;
          fecha_limite?: string | null;
          id?: string;
          notas?: string | null;
          numero: string;
          orden?: number;
          rol: string;
          titulo: string;
          updated_at?: string;
        };
        Update: {
          asignado_a?: string | null;
          caso_id?: string;
          completado_el?: string | null;
          completado_por?: string | null;
          created_at?: string;
          es_automatico?: boolean;
          es_rama?: boolean;
          estado?: Database["public"]["Enums"]["paso_estado"];
          fase_nombre?: string;
          fase_numero?: number;
          fecha_limite?: string | null;
          id?: string;
          notas?: string | null;
          numero?: string;
          orden?: number;
          rol?: string;
          titulo?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      proceso_decisiones: {
        Row: {
          caso_id: string;
          clave: string;
          created_at: string;
          elegida: string | null;
          fase_numero: number;
          id: string;
          opciones: Json;
          orden: number;
          pregunta: string;
          rol: string;
          updated_at: string;
        };
        Insert: {
          caso_id: string;
          clave: string;
          created_at?: string;
          elegida?: string | null;
          fase_numero: number;
          id?: string;
          opciones: Json;
          orden?: number;
          pregunta: string;
          rol: string;
          updated_at?: string;
        };
        Update: {
          caso_id?: string;
          clave?: string;
          created_at?: string;
          elegida?: string | null;
          fase_numero?: number;
          id?: string;
          opciones?: Json;
          orden?: number;
          pregunta?: string;
          rol?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      proceso_eventos: {
        Row: {
          actor: string | null;
          caso_id: string;
          created_at: string;
          descripcion: string;
          id: string;
          paso_numero: string | null;
        };
        Insert: {
          actor?: string | null;
          caso_id: string;
          created_at?: string;
          descripcion: string;
          id?: string;
          paso_numero?: string | null;
        };
        Update: {
          actor?: string | null;
          caso_id?: string;
          created_at?: string;
          descripcion?: string;
          id?: string;
          paso_numero?: string | null;
        };
        Relationships: [];
      };
      proceso_revisiones: {
        Row: {
          caso_id: string;
          created_at: string;
          fecha: string;
          id: string;
          metas: string | null;
          notas: string | null;
        };
        Insert: {
          caso_id: string;
          created_at?: string;
          fecha: string;
          id?: string;
          metas?: string | null;
          notas?: string | null;
        };
        Update: {
          caso_id?: string;
          created_at?: string;
          fecha?: string;
          id?: string;
          metas?: string | null;
          notas?: string | null;
        };
        Relationships: [];
      };
      contratos: {
        Row: {
          bonificaciones_calidad: string | null;
          created_at: string;
          created_by: string | null;
          estado: string;
          fermentacion_minima: number | null;
          forma_pago: string | null;
          garantia: string | null;
          granos_enteros_minimo: number | null;
          humedad_maxima: number | null;
          id: string;
          libre_olores: string | null;
          lugar_entrega: string | null;
          numero_contrato: string | null;
          novedades_aroco: string | null;
          novedades_proveedor: string | null;
          proveedor_id: string;
          sanciones_calidad: string | null;
          updated_at: string;
        };
        Insert: {
          bonificaciones_calidad?: string | null;
          created_at?: string;
          created_by?: string | null;
          estado?: string;
          fermentacion_minima?: number | null;
          forma_pago?: string | null;
          garantia?: string | null;
          granos_enteros_minimo?: number | null;
          humedad_maxima?: number | null;
          id?: string;
          libre_olores?: string | null;
          lugar_entrega?: string | null;
          numero_contrato?: string | null;
          novedades_aroco?: string | null;
          novedades_proveedor?: string | null;
          proveedor_id: string;
          sanciones_calidad?: string | null;
          updated_at?: string;
        };
        Update: {
          bonificaciones_calidad?: string | null;
          created_at?: string;
          created_by?: string | null;
          estado?: string;
          fermentacion_minima?: number | null;
          forma_pago?: string | null;
          garantia?: string | null;
          granos_enteros_minimo?: number | null;
          humedad_maxima?: number | null;
          id?: string;
          libre_olores?: string | null;
          lugar_entrega?: string | null;
          numero_contrato?: string | null;
          novedades_aroco?: string | null;
          novedades_proveedor?: string | null;
          proveedor_id?: string;
          sanciones_calidad?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      liquidaciones: {
        Row: {
          id: string;
          recepcion_id: string;
          orden_id: string;
          estado: Database["public"]["Enums"]["liquidacion_estado"];
          tipo_pago: Database["public"]["Enums"]["liquidacion_pago"];
          peso_recibido_kg: number | null;
          precio_kg: number | null;
          humedad_pct: number | null;
          fermentacion_pct: number | null;
          impurezas_pct: number | null;
          params: Json;
          valor_base: number;
          total_sanciones: number;
          total_bonificaciones: number;
          valor_total: number;
          desglose: Json | null;
          observaciones: string | null;
          aprobada_por: string | null;
          aprobada_en: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          recepcion_id: string;
          orden_id: string;
          estado?: Database["public"]["Enums"]["liquidacion_estado"];
          tipo_pago?: Database["public"]["Enums"]["liquidacion_pago"];
          peso_recibido_kg?: number | null;
          precio_kg?: number | null;
          humedad_pct?: number | null;
          fermentacion_pct?: number | null;
          impurezas_pct?: number | null;
          params?: Json;
          valor_base?: number;
          total_sanciones?: number;
          total_bonificaciones?: number;
          valor_total?: number;
          desglose?: Json | null;
          observaciones?: string | null;
          aprobada_por?: string | null;
          aprobada_en?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          recepcion_id?: string;
          orden_id?: string;
          estado?: Database["public"]["Enums"]["liquidacion_estado"];
          tipo_pago?: Database["public"]["Enums"]["liquidacion_pago"];
          peso_recibido_kg?: number | null;
          precio_kg?: number | null;
          humedad_pct?: number | null;
          fermentacion_pct?: number | null;
          impurezas_pct?: number | null;
          params?: Json;
          valor_base?: number;
          total_sanciones?: number;
          total_bonificaciones?: number;
          valor_total?: number;
          desglose?: Json | null;
          observaciones?: string | null;
          aprobada_por?: string | null;
          aprobada_en?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      recepciones: {
        Row: {
          id: string;
          orden_id: string;
          estado: Database["public"]["Enums"]["recepcion_estado"];
          tipo_envio: Database["public"]["Enums"]["recepcion_envio"] | null;
          peso_solicitado_kg: number | null;
          peso_recibido_kg: number | null;
          humedad_pct: number | null;
          fermentacion_pct: number | null;
          impurezas_pct: number | null;
          analisis_sensorial: string | null;
          remisiones: string | null;
          observaciones: string | null;
          recibido_por: string | null;
          cerrada_en: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          orden_id: string;
          estado?: Database["public"]["Enums"]["recepcion_estado"];
          tipo_envio?: Database["public"]["Enums"]["recepcion_envio"] | null;
          peso_solicitado_kg?: number | null;
          peso_recibido_kg?: number | null;
          humedad_pct?: number | null;
          fermentacion_pct?: number | null;
          impurezas_pct?: number | null;
          analisis_sensorial?: string | null;
          remisiones?: string | null;
          observaciones?: string | null;
          recibido_por?: string | null;
          cerrada_en?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          orden_id?: string;
          estado?: Database["public"]["Enums"]["recepcion_estado"];
          tipo_envio?: Database["public"]["Enums"]["recepcion_envio"] | null;
          peso_solicitado_kg?: number | null;
          peso_recibido_kg?: number | null;
          humedad_pct?: number | null;
          fermentacion_pct?: number | null;
          impurezas_pct?: number | null;
          analisis_sensorial?: string | null;
          remisiones?: string | null;
          observaciones?: string | null;
          recibido_por?: string | null;
          cerrada_en?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      recepcion_fotos: {
        Row: {
          id: string;
          recepcion_id: string;
          categoria: string;
          nombre: string;
          file_path: string;
          size_bytes: number | null;
          content_type: string | null;
          uploaded_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          recepcion_id: string;
          categoria: string;
          nombre: string;
          file_path: string;
          size_bytes?: number | null;
          content_type?: string | null;
          uploaded_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          recepcion_id?: string;
          categoria?: string;
          nombre?: string;
          file_path?: string;
          size_bytes?: number | null;
          content_type?: string | null;
          uploaded_by?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      ordenes_compra: {
        Row: {
          id: string;
          consecutivo: string | null;
          proveedor_id: string;
          tipo_caso: Database["public"]["Enums"]["oc_caso"];
          estado: Database["public"]["Enums"]["oc_estado"];
          volumen_kg: number | null;
          precio_kg: number | null;
          valor_total: number | null;
          fecha_entrega: string | null;
          lugar_entrega: string | null;
          observaciones: string | null;
          motivo_rechazo: string | null;
          created_by: string | null;
          aprobada_por: string | null;
          aprobada_en: string | null;
          emitida_en: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          consecutivo?: string | null;
          proveedor_id: string;
          tipo_caso?: Database["public"]["Enums"]["oc_caso"];
          estado?: Database["public"]["Enums"]["oc_estado"];
          volumen_kg?: number | null;
          precio_kg?: number | null;
          fecha_entrega?: string | null;
          lugar_entrega?: string | null;
          observaciones?: string | null;
          motivo_rechazo?: string | null;
          created_by?: string | null;
          aprobada_por?: string | null;
          aprobada_en?: string | null;
          emitida_en?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          consecutivo?: string | null;
          proveedor_id?: string;
          tipo_caso?: Database["public"]["Enums"]["oc_caso"];
          estado?: Database["public"]["Enums"]["oc_estado"];
          volumen_kg?: number | null;
          precio_kg?: number | null;
          fecha_entrega?: string | null;
          lugar_entrega?: string | null;
          observaciones?: string | null;
          motivo_rechazo?: string | null;
          created_by?: string | null;
          aprobada_por?: string | null;
          aprobada_en?: string | null;
          emitida_en?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      oc_comerciales: {
        Row: {
          id: string;
          orden_id: string;
          comercial_id: string;
          rol: Database["public"]["Enums"]["commission_role"];
          nota: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          orden_id: string;
          comercial_id: string;
          rol?: Database["public"]["Enums"]["commission_role"];
          nota?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          orden_id?: string;
          comercial_id?: string;
          rol?: Database["public"]["Enums"]["commission_role"];
          nota?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      notificaciones: {
        Row: {
          id: string;
          usuario_id: string;
          tipo: string;
          titulo: string;
          cuerpo: string | null;
          enlace: string | null;
          entidad: string | null;
          entidad_id: string | null;
          leida: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          usuario_id: string;
          tipo: string;
          titulo: string;
          cuerpo?: string | null;
          enlace?: string | null;
          entidad?: string | null;
          entidad_id?: string | null;
          leida?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          usuario_id?: string;
          tipo?: string;
          titulo?: string;
          cuerpo?: string | null;
          enlace?: string | null;
          entidad?: string | null;
          entidad_id?: string | null;
          leida?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      audit_log: {
        Row: {
          id: string;
          entidad: string;
          entidad_id: string | null;
          accion: string;
          descripcion: string;
          meta: Json | null;
          usuario_id: string | null;
          usuario_nombre: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          entidad: string;
          entidad_id?: string | null;
          accion: string;
          descripcion: string;
          meta?: Json | null;
          usuario_id?: string | null;
          usuario_nombre?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          entidad?: string;
          entidad_id?: string | null;
          accion?: string;
          descripcion?: string;
          meta?: Json | null;
          usuario_id?: string | null;
          usuario_nombre?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      catalogos: {
        Row: {
          id: string;
          tipo: string;
          valor: string;
          descripcion: string | null;
          orden: number;
          activo: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tipo: string;
          valor: string;
          descripcion?: string | null;
          orden?: number;
          activo?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tipo?: string;
          valor?: string;
          descripcion?: string | null;
          orden?: number;
          activo?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      departamentos: {
        Row: { id: string; nombre: string };
        Insert: { id: string; nombre: string };
        Update: { id?: string; nombre?: string };
        Relationships: [];
      };
      municipios: {
        Row: { codigo: string | null; departamento: string; id: string; nombre: string };
        Insert: { codigo?: string | null; departamento: string; id?: string; nombre: string };
        Update: { codigo?: string | null; departamento?: string; id?: string; nombre?: string };
        Relationships: [];
      };
      proveedores: {
        Row: {
          acepta_compromisos_eticos: string | null;
          acepta_politica_datos: string | null;
          autoriza_verificacion: string | null;
          capacidad_comercializacion: string | null;
          declara_origen_licito: string | null;
          documento_representante: string | null;
          municipios_produccion: string | null;
          representante_legal: string | null;
          tipo_documento_titular: string | null;
          asociacion: string | null;
          banco: string | null;
          cap_baba_anual: number | null;
          cap_baba_mensual: number | null;
          cap_seco_anual: number | null;
          cap_seco_mensual: number | null;
          cedula_titular: string | null;
          celular: string | null;
          certificaciones: string[];
          codigo: string | null;
          comentarios_estado: string | null;
          contacto: string | null;
          coordenadas: string | null;
          created_at: string;
          created_by: string | null;
          departamento: string | null;
          direccion: string | null;
          email: string | null;
          estado: Database["public"]["Enums"]["proveedor_estado"];
          humedad: number | null;
          id: string;
          libre_deforestacion: string | null;
          libre_trabajo_infantil: string | null;
          municipio: string | null;
          nit_asociacion: string | null;
          nombre: string;
          nombre_titular: string | null;
          num_productores_compra: number | null;
          numero_cuenta: string | null;
          numero_documento: string | null;
          pertenece_asociacion: string | null;
          pertenece_programa: string | null;
          programa: string | null;
          referencia_comercial_1: string | null;
          referencia_comercial_2: string | null;
          regimen_tributario: string | null;
          sellos: string[];
          tipo_cuenta: string | null;
          tipo_documento: string | null;
          tipo_producto: string | null;
          tipo_proveedor: string | null;
          tipo_secado: string | null;
          updated_at: string;
          usuario_asignado: string | null;
          variedad_cacao: string | null;
          whatsapp: string | null;
        };
        Insert: {
          acepta_compromisos_eticos?: string | null;
          acepta_politica_datos?: string | null;
          autoriza_verificacion?: string | null;
          capacidad_comercializacion?: string | null;
          declara_origen_licito?: string | null;
          documento_representante?: string | null;
          municipios_produccion?: string | null;
          representante_legal?: string | null;
          tipo_documento_titular?: string | null;
          asociacion?: string | null;
          banco?: string | null;
          cap_baba_anual?: number | null;
          cap_baba_mensual?: number | null;
          cap_seco_anual?: number | null;
          cap_seco_mensual?: number | null;
          cedula_titular?: string | null;
          celular?: string | null;
          certificaciones?: string[];
          codigo?: string | null;
          comentarios_estado?: string | null;
          contacto?: string | null;
          coordenadas?: string | null;
          created_at?: string;
          created_by?: string | null;
          departamento?: string | null;
          direccion?: string | null;
          email?: string | null;
          estado?: Database["public"]["Enums"]["proveedor_estado"];
          humedad?: number | null;
          id?: string;
          libre_deforestacion?: string | null;
          libre_trabajo_infantil?: string | null;
          municipio?: string | null;
          nit_asociacion?: string | null;
          nombre: string;
          nombre_titular?: string | null;
          num_productores_compra?: number | null;
          numero_cuenta?: string | null;
          numero_documento?: string | null;
          pertenece_asociacion?: string | null;
          pertenece_programa?: string | null;
          programa?: string | null;
          referencia_comercial_1?: string | null;
          referencia_comercial_2?: string | null;
          regimen_tributario?: string | null;
          sellos?: string[];
          tipo_cuenta?: string | null;
          tipo_documento?: string | null;
          tipo_producto?: string | null;
          tipo_proveedor?: string | null;
          tipo_secado?: string | null;
          updated_at?: string;
          usuario_asignado?: string | null;
          variedad_cacao?: string | null;
          whatsapp?: string | null;
        };
        Update: {
          acepta_compromisos_eticos?: string | null;
          acepta_politica_datos?: string | null;
          autoriza_verificacion?: string | null;
          capacidad_comercializacion?: string | null;
          declara_origen_licito?: string | null;
          documento_representante?: string | null;
          municipios_produccion?: string | null;
          representante_legal?: string | null;
          tipo_documento_titular?: string | null;
          asociacion?: string | null;
          banco?: string | null;
          cap_baba_anual?: number | null;
          cap_baba_mensual?: number | null;
          cap_seco_anual?: number | null;
          cap_seco_mensual?: number | null;
          cedula_titular?: string | null;
          celular?: string | null;
          certificaciones?: string[];
          codigo?: string | null;
          comentarios_estado?: string | null;
          contacto?: string | null;
          coordenadas?: string | null;
          created_at?: string;
          created_by?: string | null;
          departamento?: string | null;
          direccion?: string | null;
          email?: string | null;
          estado?: Database["public"]["Enums"]["proveedor_estado"];
          humedad?: number | null;
          id?: string;
          libre_deforestacion?: string | null;
          libre_trabajo_infantil?: string | null;
          municipio?: string | null;
          nit_asociacion?: string | null;
          nombre?: string;
          nombre_titular?: string | null;
          num_productores_compra?: number | null;
          numero_cuenta?: string | null;
          numero_documento?: string | null;
          pertenece_asociacion?: string | null;
          pertenece_programa?: string | null;
          programa?: string | null;
          referencia_comercial_1?: string | null;
          referencia_comercial_2?: string | null;
          regimen_tributario?: string | null;
          sellos?: string[];
          tipo_cuenta?: string | null;
          tipo_documento?: string | null;
          tipo_producto?: string | null;
          tipo_proveedor?: string | null;
          tipo_secado?: string | null;
          updated_at?: string;
          usuario_asignado?: string | null;
          variedad_cacao?: string | null;
          whatsapp?: string | null;
        };
        Relationships: [];
      };
      proveedor_estado_log: {
        Row: {
          created_at: string;
          estado_anterior: string | null;
          estado_nuevo: string;
          id: string;
          motivo: string | null;
          proveedor_id: string;
          usuario_id: string | null;
          usuario_nombre: string | null;
        };
        Insert: {
          created_at?: string;
          estado_anterior?: string | null;
          estado_nuevo: string;
          id?: string;
          motivo?: string | null;
          proveedor_id: string;
          usuario_id?: string | null;
          usuario_nombre?: string | null;
        };
        Update: {
          created_at?: string;
          estado_anterior?: string | null;
          estado_nuevo?: string;
          id?: string;
          motivo?: string | null;
          proveedor_id?: string;
          usuario_id?: string | null;
          usuario_nombre?: string | null;
        };
        Relationships: [];
      };
      proveedor_documentos: {
        Row: {
          categoria: string;
          content_type: string | null;
          created_at: string;
          file_path: string;
          id: string;
          nombre: string;
          proveedor_id: string;
          size_bytes: number | null;
          uploaded_by: string | null;
        };
        Insert: {
          categoria: string;
          content_type?: string | null;
          created_at?: string;
          file_path: string;
          id?: string;
          nombre: string;
          proveedor_id: string;
          size_bytes?: number | null;
          uploaded_by?: string | null;
        };
        Update: {
          categoria?: string;
          content_type?: string | null;
          created_at?: string;
          file_path?: string;
          id?: string;
          nombre?: string;
          proveedor_id?: string;
          size_bytes?: number | null;
          uploaded_by?: string | null;
        };
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          type: string;
          severity: string;
          title: string;
          body: string | null;
          related_table: string | null;
          related_id: string | null;
          for_department: Database["public"]["Enums"]["department"] | null;
          for_user: string | null;
          dedupe_key: string | null;
          read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          type: string;
          severity?: string;
          title: string;
          body?: string | null;
          related_table?: string | null;
          related_id?: string | null;
          for_department?: Database["public"]["Enums"]["department"] | null;
          for_user?: string | null;
          dedupe_key?: string | null;
          read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          type?: string;
          severity?: string;
          title?: string;
          body?: string | null;
          related_table?: string | null;
          related_id?: string | null;
          for_department?: Database["public"]["Enums"]["department"] | null;
          for_user?: string | null;
          dedupe_key?: string | null;
          read?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      price_history: {
        Row: {
          company: string;
          created_at: string;
          date: string;
          id: string;
          price_cop_kg: number;
        };
        Insert: {
          company: string;
          created_at?: string;
          date: string;
          id?: string;
          price_cop_kg: number;
        };
        Update: {
          company?: string;
          created_at?: string;
          date?: string;
          id?: string;
          price_cop_kg?: number;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          active: boolean;
          aprueba_compras: boolean;
          ve_comisiones_todas: boolean;
          ve_mercado: boolean;
          ve_uso: boolean;
          ve_inventario: boolean;
          verifica_proveedores: boolean;
          created_at: string;
          department: Database["public"]["Enums"]["department"] | null;
          email: string;
          es_prueba: boolean;
          full_name: string;
          id: string;
          idioma: string;
          onboarded: boolean;
          role: Database["public"]["Enums"]["user_role"];
          updated_at: string;
        };
        Insert: {
          active?: boolean;
          aprueba_compras?: boolean;
          ve_comisiones_todas?: boolean;
          ve_mercado?: boolean;
          ve_uso?: boolean;
          ve_inventario?: boolean;
          verifica_proveedores?: boolean;
          created_at?: string;
          department?: Database["public"]["Enums"]["department"] | null;
          email: string;
          es_prueba?: boolean;
          full_name: string;
          id: string;
          idioma?: string;
          onboarded?: boolean;
          role?: Database["public"]["Enums"]["user_role"];
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          aprueba_compras?: boolean;
          ve_comisiones_todas?: boolean;
          ve_mercado?: boolean;
          ve_uso?: boolean;
          ve_inventario?: boolean;
          verifica_proveedores?: boolean;
          created_at?: string;
          department?: Database["public"]["Enums"]["department"] | null;
          email?: string;
          es_prueba?: boolean;
          full_name?: string;
          id?: string;
          idioma?: string;
          onboarded?: boolean;
          role?: Database["public"]["Enums"]["user_role"];
          updated_at?: string;
        };
        Relationships: [];
      };
      quotes: {
        Row: {
          bonif_cadmio: number;
          bonif_calidad: number;
          bonif_calidad_pct: number;
          bonif_calidad_proveedor_pct: number;
          factor_nacional: number;
          fnc_pct: number;
          merma_pct: number;
          bonif_transporte: number;
          bonif_trazabilidad: number;
          client_name: string | null;
          coberturas: number;
          cocoa_usd_t: number;
          commission_pct: number;
          costales: number;
          costo_total_usd_tm: number | null;
          costos_exportacion: number;
          created_at: string;
          created_by: string | null;
          differential: number;
          estibas: number;
          fumigacion: number;
          id: string;
          incoterm: Database["public"]["Enums"]["incoterm"];
          lead_id: string | null;
          market: Database["public"]["Enums"]["market"] | null;
          port_destination: string | null;
          port_origin: string | null;
          precio_final_cop_tm: number | null;
          precio_final_usd_tm: number | null;
          purchase_price_cop_kg: number;
          quote_number: string | null;
          seleccion: number;
          status: Database["public"]["Enums"]["quote_status"];
          target_utility_pct: number;
          total_operacion_cop: number | null;
          total_operacion_usd: number | null;
          transporte_bodega: number;
          trm: number;
          updated_at: string;
          utilidad_pct: number | null;
          validity_days: number | null;
          volume_tm: number;
        };
        Insert: {
          bonif_cadmio?: number;
          bonif_calidad?: number;
          bonif_calidad_pct?: number;
          bonif_calidad_proveedor_pct?: number;
          factor_nacional?: number;
          fnc_pct?: number;
          merma_pct?: number;
          bonif_transporte?: number;
          bonif_trazabilidad?: number;
          client_name?: string | null;
          coberturas?: number;
          cocoa_usd_t: number;
          commission_pct?: number;
          costales?: number;
          costo_total_usd_tm?: number | null;
          costos_exportacion?: number;
          created_at?: string;
          created_by?: string | null;
          differential?: number;
          estibas?: number;
          fumigacion?: number;
          id?: string;
          incoterm: Database["public"]["Enums"]["incoterm"];
          lead_id?: string | null;
          market?: Database["public"]["Enums"]["market"] | null;
          port_destination?: string | null;
          port_origin?: string | null;
          precio_final_cop_tm?: number | null;
          precio_final_usd_tm?: number | null;
          purchase_price_cop_kg: number;
          quote_number?: string | null;
          seleccion?: number;
          status?: Database["public"]["Enums"]["quote_status"];
          target_utility_pct?: number;
          total_operacion_cop?: number | null;
          total_operacion_usd?: number | null;
          transporte_bodega?: number;
          trm: number;
          updated_at?: string;
          utilidad_pct?: number | null;
          validity_days?: number | null;
          volume_tm?: number;
        };
        Update: {
          bonif_cadmio?: number;
          bonif_calidad?: number;
          bonif_calidad_pct?: number;
          bonif_calidad_proveedor_pct?: number;
          factor_nacional?: number;
          fnc_pct?: number;
          merma_pct?: number;
          bonif_transporte?: number;
          bonif_trazabilidad?: number;
          client_name?: string | null;
          coberturas?: number;
          cocoa_usd_t?: number;
          commission_pct?: number;
          costales?: number;
          costo_total_usd_tm?: number | null;
          costos_exportacion?: number;
          created_at?: string;
          created_by?: string | null;
          differential?: number;
          estibas?: number;
          fumigacion?: number;
          id?: string;
          incoterm?: Database["public"]["Enums"]["incoterm"];
          lead_id?: string | null;
          market?: Database["public"]["Enums"]["market"] | null;
          port_destination?: string | null;
          port_origin?: string | null;
          precio_final_cop_tm?: number | null;
          precio_final_usd_tm?: number | null;
          purchase_price_cop_kg?: number;
          quote_number?: string | null;
          seleccion?: number;
          status?: Database["public"]["Enums"]["quote_status"];
          target_utility_pct?: number;
          total_operacion_cop?: number | null;
          total_operacion_usd?: number | null;
          transporte_bodega?: number;
          trm?: number;
          updated_at?: string;
          utilidad_pct?: number | null;
          validity_days?: number | null;
          volume_tm?: number;
        };
        Relationships: [];
      };
      meeting_attendees: {
        Row: {
          id: string;
          meeting_id: string;
          profile_id: string | null;
          email: string | null;
          name: string | null;
          created_at: string;
          can_view: boolean;
          attended: boolean;
          can_manage: boolean;
        };
        Insert: {
          id?: string;
          meeting_id: string;
          profile_id?: string | null;
          email?: string | null;
          name?: string | null;
          created_at?: string;
          can_view?: boolean;
          attended?: boolean;
          can_manage?: boolean;
        };
        Update: {
          id?: string;
          meeting_id?: string;
          profile_id?: string | null;
          email?: string | null;
          name?: string | null;
          created_at?: string;
          can_view?: boolean;
          attended?: boolean;
          can_manage?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "meeting_attendees_meeting_id_fkey";
            columns: ["meeting_id"];
            isOneToOne: false;
            referencedRelation: "meetings";
            referencedColumns: ["id"];
          },
        ];
      };
      meeting_temas: {
        Row: {
          created_at: string;
          id: string;
          meeting_id: string;
          orden: number;
          resumen: string | null;
          titulo: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          meeting_id: string;
          orden?: number;
          resumen?: string | null;
          titulo: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          meeting_id?: string;
          orden?: number;
          resumen?: string | null;
          titulo?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "meeting_temas_meeting_id_fkey";
            columns: ["meeting_id"];
            isOneToOne: false;
            referencedRelation: "meetings";
            referencedColumns: ["id"];
          },
        ];
      };
      meetings: {
        Row: {
          id: string;
          title: string;
          meeting_date: string | null;
          file_path: string | null;
          file_name: string | null;
          notes: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
          source_email_id: string | null;
          restricted: boolean;
        };
        Insert: {
          id?: string;
          title: string;
          meeting_date?: string | null;
          file_path?: string | null;
          file_name?: string | null;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
          source_email_id?: string | null;
          restricted?: boolean;
        };
        Update: {
          id?: string;
          title?: string;
          meeting_date?: string | null;
          file_path?: string | null;
          file_name?: string | null;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
          source_email_id?: string | null;
          restricted?: boolean;
        };
        Relationships: [];
      };
      correos_resumenes: {
        Row: {
          created_at: string;
          enviado_at: string | null;
          estado: "enviando" | "enviado" | "error";
          id: string;
          motivo: string | null;
          periodo: string;
          team_member_id: string;
          tipo: "diario" | "semanal";
        };
        Insert: {
          created_at?: string;
          enviado_at?: string | null;
          estado?: "enviando" | "enviado" | "error";
          id?: string;
          motivo?: string | null;
          periodo: string;
          team_member_id: string;
          tipo: "diario" | "semanal";
        };
        Update: {
          created_at?: string;
          enviado_at?: string | null;
          estado?: "enviando" | "enviado" | "error";
          id?: string;
          motivo?: string | null;
          periodo?: string;
          team_member_id?: string;
          tipo?: "diario" | "semanal";
        };
        Relationships: [];
      };
      correos_compras: {
        Row: {
          created_at: string;
          enviado_at: string | null;
          estado: "pendiente" | "enviando" | "enviado" | "omitido" | "error";
          id: string;
          motivo: string | null;
          notification_id: string;
          profile_id: string;
          solicitud_id: string;
        };
        Insert: {
          created_at?: string;
          enviado_at?: string | null;
          estado?: "pendiente" | "enviando" | "enviado" | "omitido" | "error";
          id?: string;
          motivo?: string | null;
          notification_id: string;
          profile_id: string;
          solicitud_id: string;
        };
        Update: {
          created_at?: string;
          enviado_at?: string | null;
          estado?: "pendiente" | "enviando" | "enviado" | "omitido" | "error";
          id?: string;
          motivo?: string | null;
          notification_id?: string;
          profile_id?: string;
          solicitud_id?: string;
        };
        Relationships: [];
      };
      correos_tareas: {
        Row: {
          asignado_por: string | null;
          created_at: string;
          enviado_at: string | null;
          estado: "pendiente" | "enviando" | "enviado" | "omitido" | "error";
          id: string;
          motivo: string | null;
          task_id: string;
          team_member_id: string;
        };
        Insert: {
          asignado_por?: string | null;
          created_at?: string;
          enviado_at?: string | null;
          estado?: "pendiente" | "enviando" | "enviado" | "omitido" | "error";
          id?: string;
          motivo?: string | null;
          task_id: string;
          team_member_id: string;
        };
        Update: {
          asignado_por?: string | null;
          created_at?: string;
          enviado_at?: string | null;
          estado?: "pendiente" | "enviando" | "enviado" | "omitido" | "error";
          id?: string;
          motivo?: string | null;
          task_id?: string;
          team_member_id?: string;
        };
        Relationships: [];
      };
      task_assignees: {
        Row: {
          created_at: string;
          task_id: string;
          team_member_id: string;
        };
        Insert: {
          created_at?: string;
          task_id: string;
          team_member_id: string;
        };
        Update: {
          created_at?: string;
          task_id?: string;
          team_member_id?: string;
        };
        Relationships: [];
      };
      task_notes: {
        Row: {
          author_name: string | null;
          body: string;
          created_at: string;
          created_by: string | null;
          id: string;
          task_id: string;
        };
        Insert: {
          author_name?: string | null;
          body: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          task_id: string;
        };
        Update: {
          author_name?: string | null;
          body?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          task_id?: string;
        };
        Relationships: [];
      };
      task_parecidas: {
        Row: {
          created_at: string;
          decidido_at: string | null;
          decidido_por: string | null;
          estado: "pendiente" | "misma" | "distinta";
          id: string;
          motivo: string | null;
          parecida_a: string;
          task_id: string;
        };
        Insert: {
          created_at?: string;
          decidido_at?: string | null;
          decidido_por?: string | null;
          estado?: "pendiente" | "misma" | "distinta";
          id?: string;
          motivo?: string | null;
          parecida_a: string;
          task_id: string;
        };
        Update: {
          created_at?: string;
          decidido_at?: string | null;
          decidido_por?: string | null;
          estado?: "pendiente" | "misma" | "distinta";
          id?: string;
          motivo?: string | null;
          parecida_a?: string;
          task_id?: string;
        };
        Relationships: [];
      };
      tasks: {
        Row: {
          completed_at: string | null;
          created_at: string;
          created_by: string | null;
          description: string | null;
          due_date: string | null;
          id: string;
          meeting_id: string | null;
          name: string;
          notes: string | null;
          person_id: string | null;
          tema_id: string | null;
          unida_a: string | null;
          person_name: string | null;
          source: string | null;
          start_date: string | null;
          status: Database["public"]["Enums"]["task_status"];
          updated_at: string;
        };
        Insert: {
          completed_at?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          due_date?: string | null;
          id?: string;
          meeting_id?: string | null;
          name: string;
          notes?: string | null;
          person_id?: string | null;
          tema_id?: string | null;
          unida_a?: string | null;
          person_name?: string | null;
          source?: string | null;
          start_date?: string | null;
          status?: Database["public"]["Enums"]["task_status"];
          updated_at?: string;
        };
        Update: {
          completed_at?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          due_date?: string | null;
          id?: string;
          meeting_id?: string | null;
          name?: string;
          notes?: string | null;
          person_id?: string | null;
          tema_id?: string | null;
          unida_a?: string | null;
          person_name?: string | null;
          source?: string | null;
          start_date?: string | null;
          status?: Database["public"]["Enums"]["task_status"];
          updated_at?: string;
        };
        Relationships: [];
      };
      team_members: {
        Row: {
          active: boolean;
          color: string | null;
          created_at: string;
          department: Database["public"]["Enums"]["department"] | null;
          id: string;
          manager_id: string | null;
          name: string;
          profile_id: string | null;
          role_title: string | null;
          updated_at: string;
        };
        Insert: {
          active?: boolean;
          color?: string | null;
          created_at?: string;
          department?: Database["public"]["Enums"]["department"] | null;
          id?: string;
          manager_id?: string | null;
          name: string;
          profile_id?: string | null;
          role_title?: string | null;
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          color?: string | null;
          created_at?: string;
          department?: Database["public"]["Enums"]["department"] | null;
          id?: string;
          manager_id?: string | null;
          name?: string;
          profile_id?: string | null;
          role_title?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      posiciones_manuales: {
        Row: {
          id: string;
          fecha: string;
          accion: string;
          tipo: string;
          lado: string;
          contrato: string;
          strike: number | null;
          contratos: number;
          precio: number | null;
          nota: string | null;
          registrado_por: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          fecha?: string;
          accion: string;
          tipo: string;
          lado: string;
          contrato: string;
          strike?: number | null;
          contratos: number;
          precio?: number | null;
          nota?: string | null;
          registrado_por?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          fecha?: string;
          accion?: string;
          tipo?: string;
          lado?: string;
          contrato?: string;
          strike?: number | null;
          contratos?: number;
          precio?: number | null;
          nota?: string | null;
          registrado_por?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      trazabilidad_acopios: {
        Row: {
          id: string;
          fecha: string;
          ruta: number;
          kg_primera: number;
          kg_segunda: number;
          kg_total: number;
          productores: number;
          veredas: number;
          total_venta: number;
          lote_id: string | null;
          enlazado_por: string | null;
          enlazado_en: string | null;
          synced_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          fecha: string;
          ruta: number;
          kg_primera?: number;
          kg_segunda?: number;
          kg_total?: number;
          productores?: number;
          veredas?: number;
          total_venta?: number;
          lote_id?: string | null;
          enlazado_por?: string | null;
          enlazado_en?: string | null;
          synced_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          fecha?: string;
          ruta?: number;
          kg_primera?: number;
          kg_segunda?: number;
          kg_total?: number;
          productores?: number;
          veredas?: number;
          total_venta?: number;
          lote_id?: string | null;
          enlazado_por?: string | null;
          enlazado_en?: string | null;
          synced_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      trazabilidad_entregas: {
        Row: {
          id: string;
          acopio_id: string;
          fila: number;
          productor: string;
          cedula: string | null;
          tipo_productor: string | null;
          vereda_cruda: string | null;
          vereda_clave: string | null;
          vereda_id: string | null;
          calidad: string | null;
          kg_primera: number;
          kg_segunda: number;
          precio_base: number | null;
          bonificacion_calidad: number | null;
          precio_kg_primera: number | null;
          total_primera: number | null;
          precio_kg_segunda: number | null;
          total_segunda: number | null;
          total_venta: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          acopio_id: string;
          fila: number;
          productor: string;
          cedula?: string | null;
          tipo_productor?: string | null;
          vereda_cruda?: string | null;
          vereda_clave?: string | null;
          vereda_id?: string | null;
          calidad?: string | null;
          kg_primera?: number;
          kg_segunda?: number;
          precio_base?: number | null;
          bonificacion_calidad?: number | null;
          precio_kg_primera?: number | null;
          total_primera?: number | null;
          precio_kg_segunda?: number | null;
          total_segunda?: number | null;
          total_venta?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          acopio_id?: string;
          fila?: number;
          productor?: string;
          cedula?: string | null;
          tipo_productor?: string | null;
          vereda_cruda?: string | null;
          vereda_clave?: string | null;
          vereda_id?: string | null;
          calidad?: string | null;
          kg_primera?: number;
          kg_segunda?: number;
          precio_base?: number | null;
          bonificacion_calidad?: number | null;
          precio_kg_primera?: number | null;
          total_primera?: number | null;
          precio_kg_segunda?: number | null;
          total_segunda?: number | null;
          total_venta?: number | null;
          created_at?: string;
        };
        Relationships: [];
      };
      trazabilidad_lugares: {
        Row: {
          id: string;
          tipo: Database["public"]["Enums"]["lugar_tipo"];
          nombre: string;
          clave: string;
          municipio_id: string | null;
          departamento: string | null;
          lat: number | null;
          lng: number | null;
          fuente: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tipo: Database["public"]["Enums"]["lugar_tipo"];
          nombre: string;
          clave: string;
          municipio_id?: string | null;
          departamento?: string | null;
          lat?: number | null;
          lng?: number | null;
          fuente?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tipo?: Database["public"]["Enums"]["lugar_tipo"];
          nombre?: string;
          clave?: string;
          municipio_id?: string | null;
          departamento?: string | null;
          lat?: number | null;
          lng?: number | null;
          fuente?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      trazabilidad_ruta_municipios: {
        Row: { ruta: number; lugar_id: string };
        Insert: { ruta: number; lugar_id: string };
        Update: { ruta?: number; lugar_id?: string };
        Relationships: [];
      };
      trazabilidad_rutas: {
        Row: {
          numero: number;
          etiqueta: string;
          nota: string | null;
          created_at: string;
        };
        Insert: {
          numero: number;
          etiqueta: string;
          nota?: string | null;
          created_at?: string;
        };
        Update: {
          numero?: number;
          etiqueta?: string;
          nota?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      ventas_operaciones: {
        Row: {
          id: string;
          fila: number;
          fecha: string | null;
          cliente: string | null;
          odc: string;
          remision_aroco: string | null;
          recepcion: string | null;
          origen: string | null;
          peso_remision_kg: number;
          aroco_kg: number;
          recepcion_kg: number;
          valor_kilo_negociado: number;
          valor_total: number;
          valor_bonificacion: number;
          valor_a_pagar: number;
          precio_base_proveedor: number;
          pago_base: number;
          descuento_humedad: number;
          bonificacion_proveedor: number;
          retenciones: number;
          pago_proveedor: number;
          a_favor_aroco: number;
          comision_flete: number;
          comision_sostenible: number;
          disponible_aroco: number;
          costo_transporte_seleccion: number;
          utilidad: number;
          venta_60: number;
          compra_40: number;
          costo_real_kg: number | null;
          descuadre: number | null;
          synced_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          fila: number;
          fecha?: string | null;
          cliente?: string | null;
          odc: string;
          remision_aroco?: string | null;
          recepcion?: string | null;
          origen?: string | null;
          peso_remision_kg?: number;
          aroco_kg?: number;
          recepcion_kg?: number;
          valor_kilo_negociado?: number;
          valor_total?: number;
          valor_bonificacion?: number;
          valor_a_pagar?: number;
          precio_base_proveedor?: number;
          pago_base?: number;
          descuento_humedad?: number;
          bonificacion_proveedor?: number;
          retenciones?: number;
          pago_proveedor?: number;
          a_favor_aroco?: number;
          comision_flete?: number;
          comision_sostenible?: number;
          disponible_aroco?: number;
          costo_transporte_seleccion?: number;
          utilidad?: number;
          venta_60?: number;
          compra_40?: number;
          descuadre?: number | null;
          synced_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          fila?: number;
          fecha?: string | null;
          cliente?: string | null;
          odc?: string;
          remision_aroco?: string | null;
          recepcion?: string | null;
          origen?: string | null;
          peso_remision_kg?: number;
          aroco_kg?: number;
          recepcion_kg?: number;
          valor_kilo_negociado?: number;
          valor_total?: number;
          valor_bonificacion?: number;
          valor_a_pagar?: number;
          precio_base_proveedor?: number;
          pago_base?: number;
          descuento_humedad?: number;
          bonificacion_proveedor?: number;
          retenciones?: number;
          pago_proveedor?: number;
          a_favor_aroco?: number;
          comision_flete?: number;
          comision_sostenible?: number;
          disponible_aroco?: number;
          costo_transporte_seleccion?: number;
          utilidad?: number;
          venta_60?: number;
          compra_40?: number;
          descuadre?: number | null;
          synced_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      // 0118 — captura de labores desde /campo.
      finca_catalogo_captura: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      finca_subir_registros: {
        Args: { p_registros: Json };
        Returns: Json;
      };
      // 0121 — riego, equipos y compras desde /campo.
      finca_subir_usos: {
        Args: { p_usos: Json };
        Returns: Json;
      };
      finca_subir_compras: {
        Args: { p_compras: Json };
        Returns: Json;
      };
      // 0119 — correcciones desde /labores-finca (solo Dirección).
      finca_corregir_registro: {
        Args: { p_id: string; p: Json };
        Returns: undefined;
      };
      finca_anular_registro: {
        Args: { p_id: string; p_anular: boolean; p_motivo?: string | null };
        Returns: undefined;
      };
      finca_marcar_revisado: {
        Args: { p_id: string };
        Returns: undefined;
      };
      inventario_pasar_a_crm: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      firmas_cadena_integra: {
        Args: { p_sobre: string };
        Returns: boolean;
      };
      cotizador_referencias: {
        Args: Record<PropertyKey, never>;
        Returns: {
          cocoa_usd_t: number | null;
          cocoa_fecha: string | null;
          trm: number | null;
          trm_fecha: string | null;
        }[];
      };
      registrar_latido: {
        Args: { p_modulo: string };
        Returns: undefined;
      };
      uso_crm: {
        Args: { p_semanas?: number };
        Returns: Json;
      };
      ve_uso: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      can_write: {
        Args: { depts: Database["public"]["Enums"]["department"][] };
        Returns: boolean;
      };
      resolver_tarea_parecida: {
        Args: { p_id: string; p_decision: "misma" | "distinta" };
        Returns: undefined;
      };
      puede_editar_acta: {
        Args: { p_meeting: string };
        Returns: boolean;
      };
      import_inventory_sheet: {
        Args: { p_lots: Json; p_dispatches: Json; p_archivo?: string };
        Returns: Json;
      };
      import_ventas_sheet: {
        Args: { filas: Json };
        Returns: number;
      };
      replace_inventory_quality: {
        Args: { p_rows: Json };
        Returns: number;
      };
      compra_seguimiento_aprobacion: {
        Args: { p_solicitud: string };
        Returns: {
          profile_id: string;
          nombre: string;
          avisado_en: string | null;
          leido: boolean;
          decidio: boolean;
        }[];
      };
      ve_comisiones_todas: { Args: Record<string, never>; Returns: boolean };
      is_active_member: { Args: Record<string, never>; Returns: boolean };
      is_admin: { Args: Record<string, never>; Returns: boolean };
    };
    Enums: {
      finca_categoria:
        | "cosecha"
        | "poscosecha"
        | "cultivo"
        | "riego"
        | "sanidad"
        | "mantenimiento"
        | "administracion"
        | "ausencia";
      lugar_tipo: "bodega" | "municipio" | "vereda";
      compra_categoria:
        | "Oficina"
        | "Finca"
        | "Cultivo"
        | "Bodega"
        | "Transporte"
        | "Mantenimiento"
        | "Tecnología"
        | "Otro";
      compra_estado: "Borrador" | "Pendiente" | "Aprobada" | "Rechazada";
      proveedor_insumo_estado: "Pendiente" | "Activo" | "Rechazado" | "Inactivo";
      persona_tipo: "Natural" | "Jurídica";
      documento_tipo: "CC" | "CE" | "NIT" | "PA";
      cuenta_cobro_estado: "Radicada" | "Aprobada" | "Rechazada" | "Pagada";
      documento_proveedor_tipo:
        | "RUT"
        | "Documento de identidad"
        | "Certificado bancario"
        | "Cámara de comercio"
        | "Otro";
      pregunta_estado: "Pendiente" | "Respondida" | "Descartada";
      pregunta_prioridad: "Alta" | "Media" | "Baja";
      activity_type:
        | "Nota"
        | "Llamada"
        | "Correo"
        | "WhatsApp"
        | "Reunión"
        | "Cambio de estado";
      commission_level: "Senior" | "Junior";
      commission_role: "Compra+Venta" | "Solo Venta" | "Solo Compra";
      paso_estado:
        | "pendiente"
        | "en_curso"
        | "completado"
        | "bloqueado"
        | "no_aplica";
      proceso_estado: "en_curso" | "bloqueado" | "completado";
      proceso_tipo: "proveedor" | "orden_compra";
      proveedor_estado:
        | "En estudio"
        | "Habilitado"
        | "Deshabilitado"
        | "Rechazado";
      department:
        | "Dirección"
        | "Comercial"
        | "Financiero"
        | "Administrativo"
        | "Bodega Central"
        | "Finca"
        | "Operaciones";
      incoterm: "NACIONAL" | "FOB" | "CIF";
      lead_status:
        | "Nuevo"
        | "Cotización"
        | "Negociación"
        | "Enviado"
        | "En espera"
        | "En pausa"
        | "Cerrado"
        | "Descartado";
      lead_type: "Comprador" | "Proveedor potencial" | "Comprador/Broker";
      market: "Nacional" | "Internacional";
      movement_kind: "entrada" | "salida";
      quote_status: "borrador" | "enviada" | "aceptada" | "rechazada";
      task_status: "pending" | "progress" | "done" | "blocked";
      oc_caso: "roc" | "otros_sin" | "otros_con";
      oc_estado: "Borrador" | "En revisión" | "Aprobada" | "Rechazada" | "Emitida";
      recepcion_estado: "En proceso" | "Cerrada";
      recepcion_envio: "Cauca" | "Finca" | "Otros";
      liquidacion_estado: "Por revisión" | "Aprobada";
      liquidacion_pago: "general" | "roc";
      user_role: "admin" | "admin_view" | "member";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type PublicSchema = Database["public"];

export type Tables<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Row"];
export type TablesInsert<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Update"];
export type Enums<T extends keyof PublicSchema["Enums"]> =
  PublicSchema["Enums"][T];

// ── Convenience aliases ──────────────────────────────────────────────────────
export type Profile = Tables<"profiles">;
export type TeamMember = Tables<"team_members">;
export type Lead = Tables<"leads">;
export type LeadActivity = Tables<"lead_activities">;
export type Quote = Tables<"quotes">;
export type CotizadorParametro = Tables<"cotizador_parametros">;
export type InventoryLot = Tables<"inventory_lots">;
export type InventarioAjuste = Tables<"inventario_ajustes">;
export type InventoryMovement = Tables<"inventory_movements">;
export type InventoryQuality = Tables<"inventory_quality">;
export type Dispatch = Tables<"dispatches">;
export type CompraSolicitud = Tables<"compra_solicitudes">;
export type Pregunta = Tables<"preguntas">;
export type MeetingTema = Tables<"meeting_temas">;
export type Venta = Tables<"ventas">;
export type ProveedorInsumo = Tables<"proveedores_insumos">;
export type CuentaCobro = Tables<"cuentas_cobro">;
export type CuentaCobroItem = Tables<"cuenta_cobro_items">;
export type ProveedorInsumoDocumento = Tables<"proveedor_insumo_documentos">;
export type CompraCotizacion = Tables<"compra_cotizaciones">;
export type PriceHistory = Tables<"price_history">;
export type Notification = Tables<"notifications">;
export type CommissionRule = Tables<"commission_rules">;
export type CommissionCalc = Tables<"commission_calcs">;
export type MonthlyTonnage = Tables<"monthly_tonnage">;
export type Proveedor = Tables<"proveedores">;
export type Departamento = Tables<"departamentos">;
export type Municipio = Tables<"municipios">;
export type ProveedorDocumento = Tables<"proveedor_documentos">;
export type ProveedorEstadoLog = Tables<"proveedor_estado_log">;
export type Catalogo = Tables<"catalogos">;
export type AuditLog = Tables<"audit_log">;
export type Notificacion = Tables<"notificaciones">;
export type OrdenCompra = Tables<"ordenes_compra">;
export type OcComercial = Tables<"oc_comerciales">;
export type Recepcion = Tables<"recepciones">;
export type RecepcionFoto = Tables<"recepcion_fotos">;
export type Liquidacion = Tables<"liquidaciones">;
export type Contrato = Tables<"contratos">;
export type Task = Tables<"tasks">;
export type TaskNote = Tables<"task_notes">;
export type PosicionManual = Tables<"posiciones_manuales">;
export type VentaOperacion = Tables<"ventas_operaciones">;
export type ComisionPeriodo = Tables<"comision_periodos">;
export type ComisionLinea = Tables<"comision_lineas">;
export type ComisionOperacion = Tables<"comision_operaciones">;
export type ComisionComercial = Tables<"comision_comerciales">;
export type TrazabilidadAcopio = Tables<"trazabilidad_acopios">;
export type TrazabilidadEntrega = Tables<"trazabilidad_entregas">;
export type TrazabilidadLugar = Tables<"trazabilidad_lugares">;
export type TrazabilidadRuta = Tables<"trazabilidad_rutas">;
export type Meeting = Tables<"meetings">;

export type Department = Enums<"department">;
export type UserRole = Enums<"user_role">;
export type Market = Enums<"market">;
export type LeadType = Enums<"lead_type">;
export type LeadStatusEnum = Enums<"lead_status">;
export type ActivityType = Enums<"activity_type">;
export type Incoterm = Enums<"incoterm">;
export type QuoteStatus = Enums<"quote_status">;
export type MovementKind = Enums<"movement_kind">;
export type TaskStatusEnum = Enums<"task_status">;
export type CommissionLevel = Enums<"commission_level">;
export type CommissionRole = Enums<"commission_role">;
export type FirmaSobre = Tables<"firmas_sobres">;
export type FirmaFirmante = Tables<"firmas_firmantes">;
export type FirmaEvento = Tables<"firmas_eventos">;
