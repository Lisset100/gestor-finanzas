export interface GastoItem {
  id: number
  nombre: string
  monto: number
  categoria: string
  frecuencia: 'mensual' | 'quincenal' | 'semanal' | 'unica'
}

export interface GastosState {
  items: GastoItem[]
}

export const initialState: GastosState = {
  items: [],
}

export const AGREGAR_GASTO = 'AGREGAR_GASTO'
export const ELIMINAR_GASTO = 'ELIMINAR_GASTO'
export const CAMBIAR_FRECUENCIA_GASTO = 'CAMBIAR_FRECUENCIA_GASTO'

export interface Accion {
  type: string
  payload?: any
}

export function gastosReducer(
  state: GastosState = initialState,
  action: Accion
): GastosState {
  switch (action.type) {
    case AGREGAR_GASTO:
      return {
        ...state,
        items: [...state.items, action.payload],
      }

    case ELIMINAR_GASTO:
      return {
        ...state,
        items: state.items.filter((gasto) => gasto.id !== action.payload),
      }

    case CAMBIAR_FRECUENCIA_GASTO:
      return {
        ...state,
        items: state.items.map((gasto) =>
          gasto.id === action.payload.id
            ? { ...gasto, frecuencia: action.payload.frecuencia }
            : gasto
        ),
      }

    default:
      return state
  }
}