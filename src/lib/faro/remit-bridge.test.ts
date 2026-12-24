import test from "node:test";
import assert from "node:assert/strict";
import { addLinkedRemitPerson, linkedPersonOf, personDirectory, registryPeopleOf } from "./remit-people.ts";

// EL PUENTE DE LA PERSONA (Oscar, 2026-12-24): la Carmen del envío y la
// Carmen del Registro son la misma. Nombres y cifras inventados.
const person = (o: any) => ({ id: "per-1", name: "Carmen Inventada", birthday: "", dates: [], note: "", ...o });
const base = (): any => ({
  v: 1, structure: { categories: [], purchases: [], catalog: [] }, settings: { display: "USD", rateE4: 366243 }, audit: [], revision: 0, updatedAt: "",
  remitPeople: [{ id: "rp-1", name: "Carmen Inventada" }, { id: "rp-2", name: "Solo Remesas" }],
  people: [person({}), person({ id: "per-2", name: "Solo Registro" }), person({ id: "per-3", name: "Archivada Una", archived: true })],
  months: {},
});

test("el directorio une las dos listas por la clave del nombre: una entrada por humano", () => {
  const dir = personDirectory(base());
  assert.equal(dir.length, 3, "Carmen una vez, Solo Remesas, Solo Registro; la archivada no entra");
  const carmen = dir.find((e) => e.key === "carmen inventada")!;
  assert.equal(carmen.remit?.id, "rp-1");
  assert.equal(carmen.person?.id, "per-1");
  const soloR = dir.find((e) => e.key === "solo registro")!;
  assert.equal(soloR.remit, undefined);
  assert.equal(soloR.person?.id, "per-2");
});

test("la clave ignora acentos y mayúsculas: «Cármen» y «carmen» son la misma", () => {
  const s = base();
  s.remitPeople = [{ id: "rp-9", name: "Cármen Inventada" }];
  const dir = personDirectory(s);
  const carmen = dir.find((e) => e.key === "carmen inventada")!;
  assert.equal(carmen.remit?.id, "rp-9");
  assert.equal(carmen.person?.id, "per-1");
});

test("linkedPersonOf resuelve por pid primero y por nombre después", () => {
  const s = base();
  assert.equal(linkedPersonOf(s, s.remitPeople[0])?.id, "per-1", "por nombre, sin pid guardado");
  const withPid: any = { id: "rp-x", name: "Nombre Distinto", pid: "per-2" };
  assert.equal(linkedPersonOf(s, withPid)?.id, "per-2", "el pid manda sobre el nombre");
  assert.equal(linkedPersonOf(s, s.remitPeople[1]), null, "Solo Remesas no tiene pareja");
});

test("addLinkedRemitPerson crea la persona de Remesas ya enlazada, sin duplicar", () => {
  const s = base();
  const reg = registryPeopleOf(s).find((p) => p.id === "per-2")!;
  const out = addLinkedRemitPerson(s, reg, "rp-new");
  assert.equal(out.id, "rp-new");
  const created = out.state.remitPeople!.find((p: any) => p.id === "rp-new")!;
  assert.equal(created.pid, "per-2");
  assert.equal(created.name, "Solo Registro");
  // Y con una Carmen que ya existe en Remesas, completa el puente sin crear otra:
  const carmen = registryPeopleOf(s).find((p) => p.id === "per-1")!;
  const out2 = addLinkedRemitPerson(s, carmen, "rp-otra");
  assert.equal(out2.id, "rp-1", "la que ya existía manda");
  assert.equal(out2.state.remitPeople!.length, 2, "ninguna copia nueva");
  assert.equal(out2.state.remitPeople!.find((p: any) => p.id === "rp-1")!.pid, "per-1");
});
