import {
  gastosReducer,
  initialState,
  AGREGAR_GASTO,
  ELIMINAR_GASTO,
  CAMBIAR_FRECUENCIA_GASTO,
  GastoItem,
  GastosState,
} from '../app/state/gastos.reducer'

describe('gastosReducer (Redux)', () => {
  const ejemplo: GastoItem = {
    id: 1,
    nombre: 'Renta',
    monto: 8500,
    categoria: 'Vivienda',
    frecuencia: 'mensual',
  }

  it('debe retornar el estado inicial cuando recibe una acción desconocida', () => {
    const estado = gastosReducer(undefined, { type: 'ACCION_DESCONOCIDA' })
    expect(estado).toEqual(initialState)
  })

  it('debe agregar un gasto con AGREGAR_GASTO', () => {
    const estado = gastosReducer(initialState, {
      type: AGREGAR_GASTO,
      payload: ejemplo,
    })

    expect(estado.items.length).toBe(1)
    expect(estado.items[0]).toEqual(ejemplo)
  })

  it('debe cambiar la frecuencia del gasto con CAMBIAR_FRECUENCIA_GASTO', () => {
    const estadoPrevio: GastosState = { items: [ejemplo] }

    const estado = gastosReducer(estadoPrevio, {
      type: CAMBIAR_FRECUENCIA_GASTO,
      payload: { id: 1, frecuencia: 'quincenal' },
    })

    expect(estado.items[0].frecuencia).toBe('quincenal')
  })

  it('debe eliminar un gasto con ELIMINAR_GASTO', () => {
    const estadoPrevio: GastosState = { items: [ejemplo] }

    const estado = gastosReducer(estadoPrevio, {
      type: ELIMINAR_GASTO,
      payload: 1,
    })

    expect(estado.items.length).toBe(0)
  })
})