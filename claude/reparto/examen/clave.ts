/* LA CLAVE, sin motor: los céntimos que pone cada persona, hacia abajo, están escritos en la clase. */
export const clave = (c: string) => ({ t: "cada", minor: +c.split("-")[1] });
