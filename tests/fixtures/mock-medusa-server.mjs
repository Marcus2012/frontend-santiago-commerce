import http from "node:http";

/**
 * FIXTURE DE PRUEBA E2E — AISLADO DE PRODUCCIÓN.
 * Simula exclusivamente endpoints de lectura de Medusa Store API v2 en localhost
 * para validar galería, selector de variantes, disponibilidad, filtros y relacionados.
 */
const port = Number(process.env.MOCK_MEDUSA_PORT || 4010);

const categories = [
  {
    id: "pcat_fix_cruces",
    name: "Cruces [Fixture]",
    handle: "cruces",
    description: "Colección de prueba automatizada aislada de producción.",
    is_active: true,
    is_internal: false,
  },
  {
    id: "pcat_fix_rosarios",
    name: "Rosarios [Fixture]",
    handle: "rosarios",
    description: null,
    is_active: true,
    is_internal: false,
  },
];

const collections = [
  {
    id: "pcol_fix_devocion",
    title: "Selección Devocional [Fixture]",
    handle: "seleccion-devocional",
  },
];

const regions = [
  {
    id: "reg_fix_pe_pen",
    name: "Perú (Fixture)",
    currency_code: "pen",
    countries: [{ iso_2: "pe" }],
  },
];

const products = [
  {
    id: "prod_fix_cruz_01",
    title: "[FIXTURE] Cruz Tallada San Benito",
    handle: "fixture-cruz-san-benito",
    description: "Artículo de prueba automatizada para verificar variantes y galería.",
    thumbnail: "https://fixtures.invalid/cruz-view-1.jpg",
    images: [
      { id: "img_fix_1", url: "https://fixtures.invalid/cruz-view-1.jpg" },
      { id: "img_fix_2", url: "https://fixtures.invalid/cruz-view-2.jpg" },
    ],
    categories: [categories[0]],
    collection: collections[0],
    options: [
      {
        id: "opt_acabado",
        title: "Acabado",
        values: [
          { id: "optv_natural", value: "Natural" },
          { id: "optv_nogal", value: "Nogal" },
        ],
      },
      {
        id: "opt_medida",
        title: "Medida",
        values: [
          { id: "optv_15", value: "15 cm" },
          { id: "optv_25", value: "25 cm" },
        ],
      },
    ],
    variants: [
      {
        id: "var_fix_nat_15",
        title: "Natural / 15 cm",
        sku: "FIX-SB-N15",
        manage_inventory: true,
        allow_backorder: false,
        inventory_quantity: 6,
        options: [
          { option_id: "opt_acabado", value: "Natural" },
          { option_id: "opt_medida", value: "15 cm" },
        ],
        calculated_price: {
          calculated_amount: 65,
          original_amount: 75,
          currency_code: "pen",
        },
      },
      {
        id: "var_fix_nat_25",
        title: "Natural / 25 cm",
        sku: "FIX-SB-N25",
        manage_inventory: true,
        allow_backorder: false,
        inventory_quantity: 0,
        options: [
          { option_id: "opt_acabado", value: "Natural" },
          { option_id: "opt_medida", value: "25 cm" },
        ],
        calculated_price: {
          calculated_amount: 95,
          original_amount: 95,
          currency_code: "pen",
        },
      },
      {
        id: "var_fix_nog_15",
        title: "Nogal / 15 cm",
        sku: "FIX-SB-G15",
        manage_inventory: true,
        allow_backorder: false,
        inventory_quantity: 3,
        options: [
          { option_id: "opt_acabado", value: "Nogal" },
          { option_id: "opt_medida", value: "15 cm" },
        ],
        calculated_price: {
          calculated_amount: 72,
          currency_code: "pen",
        },
      },
    ],
  },
  {
    id: "prod_fix_cruz_02",
    title: "[FIXTURE] Cruz de Pared Tradicional",
    handle: "fixture-cruz-pared",
    description: "Segundo artículo de prueba en la misma categoría para relacionados.",
    thumbnail: null,
    images: [],
    categories: [categories[0]],
    collection: collections[0],
    options: [],
    variants: [
      {
        id: "var_fix_pared_unica",
        title: "Estándar",
        sku: "FIX-CP-01",
        manage_inventory: true,
        allow_backorder: false,
        inventory_quantity: 2,
        options: [],
        calculated_price: {
          calculated_amount: 48,
          currency_code: "pen",
        },
      },
    ],
  },
];

function sendJson(res, status, payload) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });
}

const carts = new Map();
const customers = new Map();
const tokens = new Map();
const orders = new Map();
let seq = 1;

function recalcCart(cart) {
  const subtotal = cart.items.reduce((sum, item) => sum + item.total, 0);
  const hasPromo = cart.promotions.some((p) => p.code.toUpperCase() === "PROMO10");
  const discount_total = hasPromo ? Math.round(subtotal * 0.1 * 100) / 100 : 0;
  const shipping_total = cart.shipping_methods.reduce((sum, m) => sum + m.amount, 0);
  cart.subtotal = subtotal;
  cart.discount_total = discount_total;
  cart.shipping_total = shipping_total;
  cart.tax_total = 0;
  cart.total = Math.max(0, subtotal - discount_total + shipping_total);
  return cart;
}

function findVariantInfo(variantId) {
  for (const product of products) {
    const variant = product.variants.find((v) => v.id === variantId);
    if (variant) return { product, variant };
  }
  return null;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://127.0.0.1:${port}`);
  if (url.pathname === "/health") {
    return sendJson(res, 200, { ok: true, fixture: true });
  }

  // Auth API (no publishable key required)
  if (req.method === "POST" && url.pathname === "/auth/customer/emailpass/register") {
    const body = await readBody(req);
    const email = String(body.email || "").toLowerCase();
    if (customers.has(email)) {
      return sendJson(res, 400, { message: "Customer already exists" });
    }
    const token = `tok_fix_${seq++}_${Date.now()}`;
    tokens.set(token, email);
    return sendJson(res, 200, { token });
  }

  if (req.method === "POST" && url.pathname === "/auth/customer/emailpass") {
    const body = await readBody(req);
    const email = String(body.email || "").toLowerCase();
    const record = customers.get(email);
    if (!record || (body.password && record.password && record.password !== body.password)) {
      return sendJson(res, 401, { message: "Invalid credentials" });
    }
    const token = `tok_fix_${seq++}_${Date.now()}`;
    tokens.set(token, email);
    return sendJson(res, 200, { token });
  }

  if (req.method === "POST" && url.pathname === "/auth/customer/emailpass/reset-password") {
    return sendJson(res, 200, { ok: true });
  }

  const apiKey = req.headers["x-publishable-api-key"];
  if (!apiKey || typeof apiKey !== "string" || !apiKey.startsWith("pk_")) {
    return sendJson(res, 400, { message: "Publishable API key required" });
  }

  const authHeader = req.headers.authorization || "";
  const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  const sessionEmail = bearer ? tokens.get(bearer) ?? null : null;

  // Store Customer endpoints
  if (req.method === "POST" && url.pathname === "/store/customers") {
    if (!sessionEmail) return sendJson(res, 401, { message: "Unauthorized" });
    const body = await readBody(req);
    const customer = {
      id: `cus_fix_${seq++}`,
      email: sessionEmail,
      first_name: body.first_name || "",
      last_name: body.last_name || "",
      phone: body.phone || "",
      addresses: [],
      password: null,
    };
    customers.set(sessionEmail, customer);
    return sendJson(res, 200, { customer });
  }

  if (url.pathname === "/store/customers/me") {
    const customer = sessionEmail ? customers.get(sessionEmail) : null;
    if (!customer) return sendJson(res, 401, { message: "Unauthorized" });
    if (req.method === "GET") return sendJson(res, 200, { customer });
    if (req.method === "POST") {
      const body = await readBody(req);
      customer.first_name = body.first_name ?? customer.first_name;
      customer.last_name = body.last_name ?? customer.last_name;
      customer.phone = body.phone ?? customer.phone;
      return sendJson(res, 200, { customer });
    }
  }

  if (url.pathname === "/store/customers/me/addresses" && req.method === "POST") {
    const customer = sessionEmail ? customers.get(sessionEmail) : null;
    if (!customer) return sendJson(res, 401, { message: "Unauthorized" });
    const body = await readBody(req);
    customer.addresses.push({ id: `addr_fix_${seq++}`, ...body });
    return sendJson(res, 200, { customer });
  }

  const addrMatch = url.pathname.match(/^\/store\/customers\/me\/addresses\/([^/]+)$/);
  if (addrMatch && req.method === "DELETE") {
    const customer = sessionEmail ? customers.get(sessionEmail) : null;
    if (!customer) return sendJson(res, 401, { message: "Unauthorized" });
    customer.addresses = customer.addresses.filter((a) => a.id !== addrMatch[1]);
    return sendJson(res, 200, { customer });
  }

  // Store Orders endpoints
  if (url.pathname === "/store/orders" && req.method === "GET") {
    if (!sessionEmail) return sendJson(res, 401, { message: "Unauthorized" });
    const list = Array.from(orders.values()).filter((o) => o.email === sessionEmail);
    return sendJson(res, 200, { orders: list });
  }

  const orderMatch = url.pathname.match(/^\/store\/orders\/([^/]+)$/);
  if (orderMatch && req.method === "GET") {
    if (!sessionEmail) return sendJson(res, 401, { message: "Unauthorized" });
    const order = orders.get(orderMatch[1]);
    if (!order || order.email !== sessionEmail) {
      return sendJson(res, 404, { message: "Order not found" });
    }
    return sendJson(res, 200, { order });
  }

  // Store Cart & Checkout endpoints
  if (url.pathname === "/store/carts" && req.method === "POST") {
    const body = await readBody(req);
    const id = `cart_fix_${seq++}`;
    const initialItems = Array.isArray(body.items)
      ? body.items
          .map((entry) => {
            const found = findVariantInfo(entry.variant_id);
            if (!found) return null;
            const qty = Math.max(1, Number(entry.quantity || 1));
            const unitPrice = found.variant.calculated_price?.calculated_amount ?? 0;
            return {
              id: `li_fix_${seq++}`,
              title: found.product.title,
              variant_id: found.variant.id,
              variant_title: found.variant.title,
              product_handle: found.product.handle,
              thumbnail: found.product.thumbnail,
              quantity: qty,
              unit_price: unitPrice,
              total: unitPrice * qty,
            };
          })
          .filter(Boolean)
      : [];
    const cart = {
      id,
      region_id: body.region_id || regions[0].id,
      currency_code: "pen",
      email: sessionEmail,
      items: initialItems,
      shipping_address: null,
      billing_address: null,
      shipping_methods: [],
      promotions: [],
      payment_collection: null,
      subtotal: 0,
      discount_total: 0,
      shipping_total: 0,
      tax_total: 0,
      total: 0,
    };
    carts.set(id, cart);
    return sendJson(res, 200, { cart: recalcCart(cart) });
  }

  const cartMatch = url.pathname.match(/^\/store\/carts\/([^/]+)$/);
  if (cartMatch) {
    const cart = carts.get(cartMatch[1]);
    if (!cart) return sendJson(res, 404, { message: "Cart not found" });
    if (req.method === "GET") return sendJson(res, 200, { cart: recalcCart(cart) });
    if (req.method === "POST") {
      const body = await readBody(req);
      if (typeof body.email === "string") cart.email = body.email;
      if (body.shipping_address) cart.shipping_address = body.shipping_address;
      if (body.billing_address) cart.billing_address = body.billing_address;
      if (Array.isArray(body.promo_codes)) {
        const invalid = body.promo_codes.find((c) => String(c).toUpperCase() !== "PROMO10");
        if (invalid) return sendJson(res, 400, { message: "Invalid promo code" });
        cart.promotions = body.promo_codes.map((c) => ({ code: String(c).toUpperCase() }));
      }
      return sendJson(res, 200, { cart: recalcCart(cart) });
    }
  }

  const cartCustomerMatch = url.pathname.match(/^\/store\/carts\/([^/]+)\/customer$/);
  if (cartCustomerMatch && req.method === "POST") {
    const cart = carts.get(cartCustomerMatch[1]);
    if (cart && sessionEmail) cart.email = sessionEmail;
    return sendJson(res, 200, { cart: cart ? recalcCart(cart) : null });
  }

  const addItemMatch = url.pathname.match(/^\/store\/carts\/([^/]+)\/line-items$/);
  if (addItemMatch && req.method === "POST") {
    const cart = carts.get(addItemMatch[1]);
    if (!cart) return sendJson(res, 404, { message: "Cart not found" });
    const body = await readBody(req);
    const found = findVariantInfo(body.variant_id);
    if (!found) return sendJson(res, 400, { message: "Variant not found" });
    const qty = Math.max(1, Number(body.quantity || 1));
    const unitPrice = found.variant.calculated_price?.calculated_amount ?? 0;
    const existing = cart.items.find((i) => i.variant_id === found.variant.id);
    if (existing) {
      existing.quantity += qty;
      existing.total = existing.unit_price * existing.quantity;
    } else {
      cart.items.push({
        id: `li_fix_${seq++}`,
        title: found.product.title,
        variant_id: found.variant.id,
        variant_title: found.variant.title,
        product_handle: found.product.handle,
        thumbnail: found.product.thumbnail,
        quantity: qty,
        unit_price: unitPrice,
        total: unitPrice * qty,
      });
    }
    return sendJson(res, 200, { cart: recalcCart(cart) });
  }

  const lineMatch = url.pathname.match(/^\/store\/carts\/([^/]+)\/line-items\/([^/]+)$/);
  if (lineMatch) {
    const cart = carts.get(lineMatch[1]);
    if (!cart) return sendJson(res, 404, { message: "Cart not found" });
    if (req.method === "POST") {
      const body = await readBody(req);
      const item = cart.items.find((i) => i.id === lineMatch[2]);
      if (!item) return sendJson(res, 404, { message: "Line item not found" });
      item.quantity = Math.max(1, Number(body.quantity || 1));
      item.total = item.unit_price * item.quantity;
      return sendJson(res, 200, { cart: recalcCart(cart) });
    }
    if (req.method === "DELETE") {
      cart.items = cart.items.filter((i) => i.id !== lineMatch[2]);
      return sendJson(res, 200, { id: lineMatch[2], deleted: true, parent: recalcCart(cart) });
    }
  }

  if (url.pathname === "/store/shipping-options" && req.method === "GET") {
    return sendJson(res, 200, {
      shipping_options: [
        { id: "so_fix_lima", name: "Envío Estándar Lima [Fixture]", amount: 12, price_type: "flat" },
        { id: "so_fix_tienda", name: "Retiro en Tienda [Fixture]", amount: 0, price_type: "flat" },
      ],
    });
  }

  const shipMethodMatch = url.pathname.match(/^\/store\/carts\/([^/]+)\/shipping-methods$/);
  if (shipMethodMatch && req.method === "POST") {
    const cart = carts.get(shipMethodMatch[1]);
    if (!cart) return sendJson(res, 404, { message: "Cart not found" });
    const body = await readBody(req);
    const amount = body.option_id === "so_fix_tienda" ? 0 : 12;
    const name = body.option_id === "so_fix_tienda" ? "Retiro en Tienda [Fixture]" : "Envío Estándar Lima [Fixture]";
    cart.shipping_methods = [{ id: `sm_fix_${seq++}`, shipping_option_id: body.option_id, name, amount }];
    return sendJson(res, 200, { cart: recalcCart(cart) });
  }

  if (url.pathname === "/store/payment-providers" && req.method === "GET") {
    return sendJson(res, 200, {
      payment_providers: [{ id: "pp_system_default" }],
    });
  }

  if (url.pathname === "/store/payment-collections" && req.method === "POST") {
    const body = await readBody(req);
    const cart = carts.get(body.cart_id);
    if (!cart) return sendJson(res, 404, { message: "Cart not found" });
    const payment_collection = { id: `paycol_fix_${seq++}`, payment_sessions: [] };
    cart.payment_collection = payment_collection;
    return sendJson(res, 200, { payment_collection });
  }

  const paySessMatch = url.pathname.match(/^\/store\/payment-collections\/([^/]+)\/payment-sessions$/);
  if (paySessMatch && req.method === "POST") {
    const body = await readBody(req);
    for (const cart of carts.values()) {
      if (cart.payment_collection?.id === paySessMatch[1]) {
        cart.payment_collection.payment_sessions = [
          { id: `payses_fix_${seq++}`, provider_id: body.provider_id, status: "pending" },
        ];
        return sendJson(res, 200, { payment_collection: cart.payment_collection });
      }
    }
    return sendJson(res, 404, { message: "Payment collection not found" });
  }

  const completeMatch = url.pathname.match(/^\/store\/carts\/([^/]+)\/complete$/);
  if (completeMatch && req.method === "POST") {
    const cart = carts.get(completeMatch[1]);
    if (!cart) return sendJson(res, 404, { message: "Cart not found" });
    recalcCart(cart);
    const order = {
      id: `order_fix_${seq++}`,
      display_id: 1000 + seq,
      created_at: new Date().toISOString(),
      status: "pending",
      payment_status: "authorized",
      fulfillment_status: "not_fulfilled",
      currency_code: cart.currency_code,
      subtotal: cart.subtotal,
      shipping_total: cart.shipping_total,
      discount_total: cart.discount_total,
      tax_total: cart.tax_total,
      total: cart.total,
      email: cart.email,
      shipping_address: cart.shipping_address,
      items: cart.items,
    };
    orders.set(order.id, order);
    carts.delete(cart.id);
    return sendJson(res, 200, { type: "order", order });
  }

  if (url.pathname === "/store/regions") {
    return sendJson(res, 200, { regions, count: regions.length, limit: 100, offset: 0 });
  }

  if (url.pathname === "/store/product-categories") {
    return sendJson(res, 200, {
      product_categories: categories,
      count: categories.length,
      limit: 100,
      offset: 0,
    });
  }

  if (url.pathname === "/store/collections") {
    return sendJson(res, 200, {
      collections,
      count: collections.length,
      limit: 100,
      offset: 0,
    });
  }

  if (url.pathname === "/store/products") {
    const handle = url.searchParams.get("handle");
    const query = (url.searchParams.get("q") ?? "").toLowerCase();
    const categoryIds = url.searchParams.getAll("category_id[]");
    const collectionIds = url.searchParams.getAll("collection_id[]");
    const regionId = url.searchParams.get("region_id");
    const limit = Number(url.searchParams.get("limit") ?? 24);
    const offset = Number(url.searchParams.get("offset") ?? 0);

    let filtered = products.filter((product) => {
      if (handle && product.handle !== handle) return false;
      if (query && !product.title.toLowerCase().includes(query)) return false;
      if (
        categoryIds.length > 0 &&
        !product.categories.some((cat) => categoryIds.includes(cat.id))
      ) {
        return false;
      }
      if (
        collectionIds.length > 0 &&
        (!product.collection || !collectionIds.includes(product.collection.id))
      ) {
        return false;
      }
      return true;
    });

    if (!regionId) {
      filtered = filtered.map((p) => ({
        ...p,
        variants: p.variants.map((variant) => {
          const copy = { ...variant };
          delete copy.calculated_price;
          return copy;
        }),
      }));
    }

    const sliced = filtered.slice(offset, offset + limit);
    return sendJson(res, 200, {
      products: sliced,
      count: filtered.length,
      limit,
      offset,
    });
  }

  return sendJson(res, 404, { message: "Not found" });
});

server.listen(port, "127.0.0.1");
