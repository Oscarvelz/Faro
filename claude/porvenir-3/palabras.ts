/* EL VOCABULARIO de ../porvenir-3, sellado antes que el examen: el de ../porvenir-2 y unas maneras más. */
import * as V from "../porvenir-2/palabras.ts"; const P = (s: string) => s.trim().split(/\s+/); type A = "es" | "en"; export const FORMAS = V.FORMAS, NO = V.NO;
export const COMUN: Record<A, string[]> = { es: [...V.COMUN.es, ...P(`segun mira oye pues exactamente parte poco mucho`)], en: [...V.COMUN.en, ...P(`exactly according part little bit happen month's rent's`)] };
export const PAGO: Record<A, string[]> = { es: [...V.PAGO.es, ...P(`liquidar saldar cancelar`)], en: [...V.PAGO.en, ...P(`settle settled clear`)] };
export const IGUAL: Record<A, [string, string][]> = {
  es: [["(?:me tienen que cobrar|me toca que me cobren|me descuentan|me van a descontar)", "me tocan pagos"], ["lo que (?:tengo que pagar|me toca pagar|se paga|toca)", "los pagos que tocan"], ...V.IGUAL.es],
  en: [["(?:bills|payments) (?:am i|will i be) (?:getting|having|facing)", "bills do i have"], ["(?:do i get|will i get|am i getting|am i being|will i be|am i going to be) (?:charged|billed)(?: for)?", "do i have to pay"], ["(?:bills|payments) (?:land|landing|arrive|arriving|show up|showing up)", "bills due"], ...V.IGUAL.en],
};
