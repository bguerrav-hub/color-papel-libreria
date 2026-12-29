/** Lo que devuelve una acción de formulario. `n` cambia en cada respuesta. */
export type Estado = { error?: string; ok?: string; n?: number };
export type Accion = (previo: Estado, datos: FormData) => Promise<Estado>;

export const fallo = (error: string): Estado => ({ error, n: Date.now() });
export const exito = (ok: string): Estado => ({ ok, n: Date.now() });
