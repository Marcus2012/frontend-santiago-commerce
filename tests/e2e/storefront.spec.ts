import { test, expect } from "@playwright/test";

test("home: idioma, navegación y estado de catálogo", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-PE");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Artículos Católicos");
  await page.getByRole("region", { name: /Artículos Católicos/ }).getByRole("link", { name: "Ver catálogo" }).click();
  await expect(page).toHaveURL(/\/catalogo$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nuestro catálogo");
});

test("búsqueda: conserva el término y presenta respuesta", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox", { name: "Buscar en el catálogo" }).fill("consulta sin resultados 98765");
  await page.getByRole("button", { name: "Buscar productos", exact: true }).click();
  await expect(page).toHaveURL(/\/buscar\?q=/);
  await expect(page.locator("#catalog-search")).toHaveValue("consulta sin resultados 98765");
  await expect(page.getByRole("heading", { name: "No encontramos artículos por ahora" })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("menú móvil: foco y navegación; filtros accesibles", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Interacción específica de móvil");
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Abrir menú" });
  await trigger.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.getByRole("navigation", { name: "Navegación móvil" }).getByRole("link", { name: "Catálogo", exact: true }).click();
  await expect(page).toHaveURL(/\/catalogo$/);
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.getByRole("button", { name: "Filtrar", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("Filtrar artículos");
  await page.getByRole("button", { name: "Cerrar panel" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
});

test("layout sin desbordamiento horizontal a 320 y 1440 px", async ({ page }) => {
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/catalogo", "/contacto"]) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    }
  }
});

test("página fuera de rango devuelve 404 y no expone configuración", async ({ page }) => {
  const response = await page.goto("/catalogo?page=9999");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Este camino no está disponible." })).toBeVisible();
  const html = await page.content();
  expect(html).not.toContain("MEDUSA_PUBLISHABLE_KEY");
  expect(html).not.toContain("x-publishable-api-key");
});

test("catálogo: chip de orden activo removible y producto inexistente 404", async ({ page }) => {
  await page.goto("/catalogo?orden=antiguos");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const removeOrderChip = page.getByRole("link", { name: "Quitar filtro: Orden: Menos recientes" });
  await expect(removeOrderChip).toBeVisible();
  await removeOrderChip.click();
  await expect(page).toHaveURL(/\/catalogo$/);

  const missingProduct = await page.goto("/productos/articulo-inexistente-98765");
  expect(missingProduct?.status()).toBe(404);
});

test("carrito lateral derecho y redirección de cuenta privada", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Abrir carrito" }).click();
  const drawer = page.getByRole("dialog", { name: /Tu carrito/ });
  await expect(drawer).toBeVisible();
  const box = await drawer.boundingBox();
  const viewportWidth = await page.evaluate(() => window.innerWidth);
  expect(Math.round((box?.x ?? 0) + (box?.width ?? 0))).toBe(viewportWidth);
  await page.keyboard.press("Escape");
  await expect(drawer).not.toBeVisible();

  await page.goto("/mi-cuenta");
  await expect(page).toHaveURL(/\/ingresar/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Iniciar sesión");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
