import { vigila } from "../taller/vigila.ts"; import { MATERIAL } from "./material.ts"; vigila(import.meta.url, MATERIAL.map((m) => m[1]));
