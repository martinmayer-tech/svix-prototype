// Every collection that core-api owns. Routes share one Db, so link checks see every resource.
import { Collection } from "./collection.ts";
import type { Product } from "./products/store.ts";
import type { Category } from "./categories/store.ts";
import type { Customer } from "./customers/store.ts";
import type { Order } from "./orders/store.ts";

export interface Db {
  products: Collection<Product>;
  categories: Collection<Category>;
  customers: Collection<Customer>;
  orders: Collection<Order>;
}

export function newDb(): Db {
  return { products: new Collection(), categories: new Collection(), customers: new Collection(), orders: new Collection() };
}
