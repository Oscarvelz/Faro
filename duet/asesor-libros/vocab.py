"""vocab.py — el vocabulario de cada libro: cómo la gente nombra sus categorías, conceptos y montos.
Escrito por Claude el 2026-12-24. Todo sintético."""

MESES_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]
MESES_EN = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"]

# cada categoría: palabras en español, en inglés y el filtro de la verdad (cat / sub / ids)
CATS = {
 1: [
  dict(k="comida", es=["comida", "alimentos", "la comida"], en=["food", "groceries"], f=dict(cat="f-alimentos")),
  dict(k="casa", es=["la casa", "gastos de la casa", "los gastos de casa"], en=["house bills", "home expenses"], f=dict(cat="f-casa")),
  dict(k="luz", es=["luz", "la luz", "energía"], en=["electricity", "the light bill", "power"], f=dict(ids=["luz"])),
  dict(k="agua", es=["agua", "el agua"], en=["water", "the water bill"], f=dict(ids=["agu"])),
  dict(k="internet", es=["internet", "el internet", "el wifi"], en=["internet", "wifi"], f=dict(ids=["int"])),
  dict(k="alquiler", es=["alquiler", "el alquiler", "la renta"], en=["rent"], f=dict(ids=["alq"])),
  dict(k="transporte", es=["transporte", "bus", "pasajes"], en=["transport", "bus fare"], f=dict(cat="f-transporte")),
  dict(k="colegio", es=["el colegio", "la escuela", "colegiatura"], en=["school", "school fees"], f=dict(cat="f-familia")),
  dict(k="farmacia", es=["farmacia", "medicinas", "la farmacia"], en=["pharmacy", "meds"], f=dict(ids=["far"])),
  dict(k="perro", es=["el perro", "la comida del perro", "la mascota"], en=["the dog", "dog food", "my pet"], f=dict(cat="f-mascotas")),
  dict(k="fritanga", es=["fritanga", "comer afuera", "la fritanga"], en=["eating out", "fritanga"], f=dict(ids=["fri"])),
  dict(k="entretenimiento", es=["entretenimiento", "diversión"], en=["entertainment", "fun"], f=dict(cat="v-entretenimiento")),
  dict(k="gaseosas", es=["gaseosas", "golosinas", "gastos hormiga"], en=["sodas", "snacks"], f=dict(cat="v-hormiga")),
  dict(k="gas", es=["el gas", "gas butano", "el tanque de gas"], en=["cooking gas", "the gas tank"], f=dict(ids=["gas"])),
 ],
 2: [
  dict(k="groceries", es=["comida", "el súper", "supermercado"], en=["groceries", "food", "the supermarket"], f=dict(cat="f-alimentos")),
  dict(k="rent", es=["renta", "el alquiler"], en=["rent", "my rent"], f=dict(ids=["ren"])),
  dict(k="internet", es=["internet", "el wifi"], en=["internet", "wifi"], f=dict(ids=["int"])),
  dict(k="phone", es=["el celular", "el plan del teléfono"], en=["phone bill", "my phone plan"], f=dict(ids=["cel"])),
  dict(k="gasolina", es=["gasolina", "la gasolina"], en=["gas", "gasoline", "fuel"], f=dict(cat="f-transporte")),
  dict(k="insurance", es=["seguro", "el seguro médico"], en=["insurance", "health insurance"], f=dict(cat="f-seguros")),
  dict(k="entretenimiento", es=["entretenimiento"], en=["entertainment", "fun stuff"], f=dict(cat="v-entretenimiento")),
  dict(k="restaurants", es=["restaurantes", "comer afuera"], en=["eating out", "restaurants", "takeout"], f=dict(ids=["res"])),
  dict(k="subs", es=["suscripciones", "streaming"], en=["subscriptions", "streaming", "netflix and spotify"], f=dict(sub="v.entretenimiento.tv")),
  dict(k="gym", es=["el gimnasio", "el gym"], en=["gym", "the gym"], f=dict(ids=["gym"])),
  dict(k="clothes", es=["ropa"], en=["clothes", "clothing"], f=dict(ids=["rop"])),
  dict(k="coffee", es=["café", "el cafecito"], en=["coffee"], f=dict(cat="v-hormiga")),
  dict(k="vet", es=["el veterinario", "la mascota"], en=["the vet", "my dog", "pet stuff"], f=dict(cat="v-mascotas")),
 ],
}

# lo que la gente anota: (palabras es, palabras en, montos típicos, moneda habitual)
GASTOS = {
 1: [
  (["tortillas", "las tortillas"], ["tortillas"], [40, 60, 80, 120], "NIO"),
  (["el taxi", "un taxi"], ["a cab", "taxi"], [80, 100, 150, 200], "NIO"),
  (["pan", "el pan"], ["bread"], [35, 50, 70], "NIO"),
  (["frijoles y arroz", "frijoles"], ["beans and rice", "beans"], [180, 250, 320], "NIO"),
  (["una recarga", "saldo pal cel"], ["phone credit", "a top up"], [50, 100, 150], "NIO"),
  (["medicina", "pastillas"], ["medicine", "pills"], [120, 230, 340], "NIO"),
  (["un corte de pelo", "la barbería"], ["a haircut"], [150, 200], "NIO"),
  (["cuadernos", "útiles del colegio"], ["school supplies", "notebooks"], [260, 390, 450], "NIO"),
  (["una pizza", "pollo frito"], ["a pizza", "fried chicken"], [300, 420, 550], "NIO"),
  (["zapatos", "unos zapatos"], ["shoes"], [25, 40, 35], "USD"),
  (["una camisa", "ropa"], ["a shirt", "clothes"], [15, 22, 30], "USD"),
 ],
 2: [
  (["café", "un café"], ["coffee", "a latte"], [4.5, 5.25, 6], "USD"),
  (["uber", "un uber"], ["an uber", "uber"], [12, 18, 23.5], "USD"),
  (["almuerzo", "el lunch"], ["lunch"], [11, 14.75, 18], "USD"),
  (["el súper", "comida"], ["groceries", "the store"], [42, 67.3, 85], "USD"),
  (["gasolina"], ["gas", "fuel"], [35, 48, 55], "USD"),
  (["un libro"], ["a book"], [16, 22], "USD"),
  (["regalo de navidad", "un regalo"], ["a christmas gift", "a present"], [30, 45, 60], "USD"),
  (["comida del perro"], ["dog food"], [28, 34], "USD"),
  (["una cerveza", "cervezas"], ["beers", "drinks"], [9, 14, 21], "USD"),
  (["tortillas", "la pulpería"], ["tortillas", "the corner store"], [80, 150, 200], "NIO"),
  (["un taxi"], ["a cab"], [100, 150], "NIO"),
 ],
}

INGRESOS = {
 1: [(["de una venta de nacatamales", "por los nacatamales"], ["for a nacatamal sale", "selling nacatamales"], [450, 600, 900], "NIO"),
     (["por planchar ropa ajena", "por un trabajito de costura"], ["for an ironing job", "for some sewing work"], [300, 500], "NIO"),
     (["de remesa de mi hija", "que me mandó mi hija"], ["as remittance from my daughter", "from my daughter"], [50, 100], "USD")],
 2: [(["por un diseño", "de un cliente de diseño"], ["for a design job", "from a design client"], [250, 400, 650], "USD"),
     (["por clases", "de una clase particular"], ["for tutoring", "for a tutoring session"], [40, 60, 80], "USD"),
     (["de un logo", "por un logo"], ["for a logo", "for logo work"], [150, 300], "USD")],
}

# líneas del mes en curso que se pueden borrar o corregir sin ambigüedad de mes (verdad: concepto)
EDITABLES = {
 1: [dict(es="la fritanga", en="the fritanga", c="Fritanga", m=360), dict(es="las gaseosas", en="the sodas", c="Gaseosas", m=220),
     dict(es="la farmacia", en="the pharmacy", c="Farmacia", m=410), dict(es="el gas", en="the gas tank", c="Gas butano", m=520),
     dict(es="la pulpería", en="the pulpería", c="Pulpería", m=850)],
 2: [dict(es="el café", en="the coffee", c="Coffee", m=150), dict(es="los restaurantes", en="the restaurant", c="Restaurants", m=34),
     dict(es="el súper", en="the groceries", c="Groceries", m=96), dict(es="el gym", en="the gym", c="Gym", m=30),
     dict(es="spotify", en="spotify", c="Spotify", m=11.99)],
}

PERSONAS_ES = ["mi primo", "mi vecina", "mi hermano", "mi compadre", "mi cuñada", "una amiga", "mi sobrino"]
PERSONAS_EN = ["my cousin", "my neighbor", "my brother", "a coworker", "my friend", "my sister in law"]
