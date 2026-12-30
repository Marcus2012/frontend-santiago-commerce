import { test, expect } from "@playwright/test";

test("catálogo: agrupa Cruces sin duplicar productos y muestra imágenes demo identificadas", async ({ page }) => {
  await page.goto("/catalogo");
  const categorySection = page.getByRole("region", { name: "Cruces [Fixture]", exact: true });
  await expect(categorySection).toBeVisible();
  await expect(page.locator(".catalog-results article:not(.demo-product-card)")).toHaveCount(2);
  await expect(categorySection.locator("article")).toHaveCount(2);
  await expect(categorySection.getByText("Imagen DEMO", { exact: true })).toHaveCount(2);
  const singleVariant = categorySection.locator("article").filter({ hasText: "[FIXTURE] Cruz de Pared Tradicional" });
  await expect(singleVariant.getByRole("link", { name: "[FIXTURE] Cruz de Pared Tradicional", exact: true })).toHaveAttribute("href", "/productos/fixture-cruz-pared");
  await expect(singleVariant.getByText(/S\/\s*48\.00/)).toBeVisible();
  await expect(singleVariant.getByRole("button", { name: /Agregar/ })).toBeEnabled();
  const image = singleVariant.locator("img");
  await image.scrollIntoViewIfNeeded();
  await expect(image).toHaveAttribute("src", /cruces\.png/);
  await expect(image).toHaveJSProperty("complete", true);
  await expect(image).not.toHaveJSProperty("naturalWidth", 0);
  await page.goto("/categorias/cruces");
  await expect(page.getByRole("region", { name: "Cruces [Fixture]", exact: true })).toBeVisible();
  await page.goto("/catalogo?coleccion=seleccion-devocional");
  await expect(page.locator(".catalog-category-section")).toHaveCount(0);
});

test("home: muestra 12 ejemplos con precios ficticios y acceso a compra simulada", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "Explora nuestros artículos" });
  await expect(section.getByText("Catálogo de demostración.", { exact: true })).toBeVisible();
  await expect(section.locator("article")).toHaveCount(12);
  await expect(section.getByRole("heading", { name: "[DEMO] Rosario de cuentas de madera", exact: true })).toBeVisible();
  await expect(section.getByText("Solo demostración · Sin cobros reales", { exact: true })).toHaveCount(12);
  await expect(section.getByRole("link", { name: /Probar compra demo de/ })).toHaveCount(12);
  await expect(section.locator(".product-price")).toHaveCount(12);
  await expect(section.getByRole("button", { name: /Agregar/ })).toHaveCount(0);
  await expect(section.locator('a[href^="/productos/"]')).toHaveCount(0);
  for (const image of await section.getByRole("img").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveJSProperty("complete", true);
    await expect(image).not.toHaveJSProperty("naturalWidth", 0);
  }
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.goto("/catalogo");
  await expect(page.locator("[data-demo-catalog] article")).toHaveCount(12);
});

test("catálogo: seis categorías demo con imágenes, precios y acceso al simulador", async ({ page }) => {
  await page.goto("/catalogo");
  const examples = page.getByRole("region", { name: "Catálogos de ejemplo", exact: true });
  await expect(examples.locator(".catalog-demo-category")).toHaveCount(6);
  await expect(examples.locator("article")).toHaveCount(12);
  await expect(examples.locator(".product-price")).toHaveCount(12);
  await expect(examples.getByRole("button", { name: /Agregar/ })).toHaveCount(0);
  await expect(examples.getByRole("region", { name: "Rosarios · DEMO", exact: true }).locator("article")).toHaveCount(2);
  await expect(examples.getByRole("region", { name: "Cruces y crucifijos · DEMO", exact: true }).locator("article")).toHaveCount(2);
  await examples.getByRole("navigation", { name: "Categorías de ejemplo" }).getByRole("link", { name: "Medallas", exact: true }).click();
  await expect(page).toHaveURL(/#demo-category-medallas$/);
  for (const image of await examples.getByRole("img").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveJSProperty("complete", true);
    await expect(image).not.toHaveJSProperty("naturalWidth", 0);
  }
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await examples.getByRole("link", { name: "Probar compra demo de [DEMO] Medalla de San Benito", exact: true }).click();
  await expect(page).toHaveURL(/\/demo\/compra\?producto=demo_prod_003$/);
  await expect(page.getByLabel("Producto demo", { exact: true })).toHaveValue("demo_prod_003");
  for (const url of ["/catalogo?categoria=cruces", "/catalogo?coleccion=seleccion-devocional", "/catalogo?q=inexistente", "/categorias/cruces"]) {
    await page.goto(url);
    await expect(page.locator("[data-demo-catalog]")).toHaveCount(0);
  }
});

test("compra demo: variantes, cantidades, rechazo y confirmación sin mutaciones comerciales", async ({ page }) => {
  const commercialMutations: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET" && new URL(request.url()).pathname.startsWith("/api/")) commercialMutations.push(request.method());
  });
  await page.goto("/");
  await page.getByRole("link", { name: "Probar compra demo de [DEMO] Rosario de cuentas de madera", exact: true }).click();
  await expect(page).toHaveURL(/\/demo\/compra\?producto=demo_prod_001$/);
  await expect(page.getByRole("button", { name: "Confirmar compra demo", exact: true })).toBeDisabled();
  await page.getByLabel("Variante demo", { exact: true }).selectOption("DEMO-ROS-001-OSC");
  await page.getByRole("button", { name: "Agregar al carrito demo", exact: true }).click();
  const cart = page.getByRole("region", { name: "Carrito demo", exact: true });
  await cart.getByRole("combobox", { name: /^Cantidad de/ }).selectOption("2");
  await expect(cart.locator(".demo-total")).toContainText(/56\.00/);
  await page.getByLabel("Producto demo", { exact: true }).selectOption("demo_prod_003");
  await page.getByRole("button", { name: "Agregar al carrito demo", exact: true }).click();
  await expect(cart.locator(".demo-total")).toContainText(/68\.00/);
  await page.getByLabel("Resultado del pago simulado").selectOption("rejected");
  await page.getByRole("button", { name: "Confirmar compra demo", exact: true }).click();
  await expect(page.locator("#contenido").getByRole("alert")).toContainText("Pago demo rechazado");
  await expect(cart.locator("li")).toHaveCount(2);
  await page.getByLabel("Resultado del pago simulado").selectOption("approved");
  await page.getByRole("button", { name: "Confirmar compra demo", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Compra demo completada", exact: true })).toBeFocused();
  await expect(page.locator(".demo-confirmation .demo-total")).toContainText(/68\.00/);
  expect(commercialMutations).toEqual([]);
  await page.getByRole("button", { name: "Iniciar otra compra demo", exact: true }).click();
  await page.getByRole("button", { name: "Agregar al carrito demo", exact: true }).click();
  await cart.getByRole("button", { name: /^Quitar / }).click();
  await expect(cart.getByText("Tu carrito demo está vacío.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Agregar al carrito demo", exact: true }).click();
  await page.reload();
  await expect(cart.getByText("Tu carrito demo está vacío.", { exact: true })).toBeVisible();
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  const missing = await page.goto("/demo/compra?producto=inexistente");
  expect(missing?.status()).toBe(404);
});

test("catálogo con región PEN: precios reales, colecciones y chips removibles", async ({
  page,
}) => {
  await page.goto("/catalogo");
  await expect(page.getByText("2 artículos", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("link", {
      name: "[FIXTURE] Cruz Tallada San Benito",
    }),
  ).toBeVisible();
  await expect(page.getByText(/Desde\s+S\/\s*65\.00/)).toBeVisible();

  await page.goto("/catalogo?coleccion=seleccion-devocional");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Selección Devocional [Fixture]",
    }),
  ).toBeVisible();
  const chip = page.getByRole("link", {
    name: "Quitar filtro: Colección: Selección Devocional [Fixture]",
  });
  await expect(chip).toBeVisible();
  await chip.click();
  await expect(page).toHaveURL(/\/catalogo$/);
});

test("PDP: galería, selector de variantes (disponible, agotado, sin combinación), relacionados y JSON-LD", async ({
  page,
}) => {
  await page.goto("/productos/fixture-cruz-san-benito");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "[FIXTURE] Cruz Tallada San Benito",
    }),
  ).toBeVisible();

  // Variante inicial disponible: Natural / 15 cm -> S/ 65.00 (antes S/ 75.00), SKU FIX-SB-N15
  await expect(page.locator(".detail-price")).toContainText("65.00");
  await expect(page.locator(".detail-price-original")).toContainText("75.00");
  await expect(page.locator(".availability-badge")).toContainText("Disponible");
  await expect(page.locator(".detail-sku")).toContainText("FIX-SB-N15");

  // Miniaturas accesibles
  const thumb1 = page.getByRole("button", {
    name: /Ver imagen 1 de 2/,
  });
  const thumb2 = page.getByRole("button", {
    name: /Ver imagen 2 de 2/,
  });
  await expect(thumb1).toHaveAttribute("aria-pressed", "true");
  await thumb2.click();
  await expect(thumb2).toHaveAttribute("aria-pressed", "true");

  // Seleccionar variante agotada: Natural / 25 cm -> S/ 95.00, botón bloqueado "Agotado temporalmente"
  await page.locator("label.variant-pill", { hasText: "25 cm" }).click();
  await expect(page.locator(".detail-price")).toContainText("95.00");
  await expect(page.locator(".availability-badge")).toContainText(
    "Agotado temporalmente",
  );
  await expect(
    page.getByRole("button", { name: "Agotado temporalmente" }),
  ).toBeDisabled();

  // Seleccionar combinación inexistente: Nogal / 25 cm -> bloquea acción principal con "Elige una combinación válida"
  await page.locator("label.variant-pill", { hasText: "Nogal" }).click();
  await expect(page.locator(".availability-badge")).toContainText(
    "Esta combinación de opciones no está disponible",
  );
  await expect(
    page.getByRole("button", { name: "Elige una combinación válida" }),
  ).toBeDisabled();

  // Volver a combinación válida: Nogal / 15 cm -> S/ 72.00 y URL actualizada con ?variante=var_fix_nog_15
  await page.locator("label.variant-pill", { hasText: "15 cm" }).click();
  await expect(page.locator(".detail-price")).toContainText("72.00");
  await expect(page).toHaveURL(/\?variante=var_fix_nog_15/);
  await expect(
    page.locator('link[rel="canonical"]'),
  ).toHaveAttribute("href", /\/productos\/fixture-cruz-san-benito$/);

  // Relacionados de la misma categoría excluyendo el producto actual
  const relatedSection = page.getByRole("region", {
    name: "Artículos relacionados",
  });
  await expect(relatedSection).toBeVisible();
  await expect(
    relatedSection.getByRole("link", {
      name: "[FIXTURE] Cruz de Pared Tradicional",
    }),
  ).toBeVisible();

  // JSON-LD válido de BreadcrumbList y Product con Offer PEN
  const ldScripts = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  expect(ldScripts.length).toBe(2);
  const parsed = ldScripts.map((raw) => JSON.parse(raw));
  const productLd = parsed.find((item) => item["@type"] === "Product");
  expect(productLd.name).toBe("[FIXTURE] Cruz Tallada San Benito");
  expect(productLd.offers.priceCurrency).toBe("PEN");
  expect(productLd.offers.price).toBe(65);
  expect(productLd.offers.availability).toBe("https://schema.org/InStock");

  // Sin desbordamiento horizontal a 320 px en PDP
  await page.setViewportSize({ width: 320, height: 900 });
  const fits320 = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(fits320).toBe(true);
});

test("carrito a la derecha, cupón, checkout completo y cuenta de usuario", async ({
  page,
  context,
}) => {
  await page.goto("/catalogo");

  // Quick-add en producto sin variantes ambiguas abre el carrito lateral a la derecha
  await page
    .getByRole("button", {
      name: "Agregar [FIXTURE] Cruz de Pared Tradicional al carrito",
    })
    .click();

  const drawer = page.getByRole("dialog", { name: /Tu carrito/ });
  await expect(drawer).toBeVisible();
  const box = await drawer.boundingBox();
  const viewportWidth = await page.evaluate(() => window.innerWidth);
  expect(Math.round((box?.x ?? 0) + (box?.width ?? 0))).toBe(viewportWidth);
  await expect(drawer).toContainText("[FIXTURE] Cruz de Pared Tradicional");
  await expect(drawer).toContainText("48.00");

  // Aplicar código promocional real en Medusa
  await drawer.locator("summary").click();
  await drawer.getByLabel("Código promocional").fill("PROMO10");
  await drawer.getByRole("button", { name: "Aplicar" }).click();
  await expect(drawer).toContainText("PROMO10");

  // Ir al checkout invitado
  await drawer.getByRole("link", { name: "Finalizar compra" }).click();
  await expect(page).toHaveURL(/\/checkout$/);

  await page.getByLabel("Correo electrónico").fill("cliente.fixture@example.com");
  await page.getByLabel("Nombre").fill("María");
  await page.getByLabel("Apellidos").fill("Quispe");
  await page.getByLabel("Dirección de entrega").fill("Av. Arequipa 1234");
  await page.getByLabel("Distrito / Ciudad").fill("Miraflores");
  await page.getByLabel("Departamento", { exact: true }).fill("Lima");
  await page.getByRole("button", { name: "Continuar a método de envío" }).click();

  await expect(page.getByText("Envío Estándar Lima [Fixture]")).toBeVisible();
  await page.getByRole("button", { name: "Continuar al pago" }).click();

  await page.getByRole("button", { name: /Confirmar pedido/ }).click();
  await expect(page).toHaveURL(/\/pedido\/confirmacion$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Gracias por tu compra");

  // Registro e ingreso en cuenta de usuario + aislamiento de sesión en otro contexto
  await page.goto("/registrarse");
  await page.getByLabel("Nombre").fill("José");
  await page.getByLabel("Apellidos").fill("Paredes");
  await page.getByLabel("Correo electrónico").fill(`jose.${Date.now()}@example.com`);
  await page.getByLabel("Contraseña", { exact: true }).fill("ClaveSegura123");
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page).toHaveURL(/\/mi-cuenta$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mi cuenta");

  // Verificar que un segundo contexto independiente NO ve la sesión del primer usuario
  const isolatedBrowser = context.browser();
  if (isolatedBrowser) {
    const secondContext = await isolatedBrowser.newContext();
    const secondPage = await secondContext.newPage();
    await secondPage.goto("http://127.0.0.1:3100/mi-cuenta");
    await expect(secondPage).toHaveURL(/\/ingresar/);
    await secondContext.close();
  }
});
