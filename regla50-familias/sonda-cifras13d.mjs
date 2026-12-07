// sonda-cifras13d — la forma del stock de ahorros en el libro de porque.
import { fixture, KEY } from "./libro-porque.mjs";
import { savingsStock } from "../src/lib/faro/savings.ts";
import { hostAccounts } from "../src/lib/faro/funds.ts";
const ledger = fixture();
try {
  const stock = savingsStock(ledger, KEY);
  console.log("total", stock.total, "byClass", JSON.stringify(stock.byClass), "kept", JSON.stringify(stock.keptByPocket));
  console.log("hosts", JSON.stringify(hostAccounts(ledger, KEY, stock)));
} catch (e) { console.log("ERR", e.message); }
