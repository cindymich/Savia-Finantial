# Savia — Mis finanzas

App personal para cargar gastos día a día desde el celular, con categorización automática sugerida y control de presupuesto por categoría.

## Qué hace

- Login con tu usuario (email/contraseña) creado en Supabase.
- Cargás un gasto (fecha, descripción, monto) y la app sugiere la categoría según un diccionario de comercios; podés confirmarla o cambiarla.
- Ves el total gastado en el mes vs. tu sueldo, y una barra de progreso por categoría vs. su tope de presupuesto (verde = bien, amarillo = cerca del límite, rojo = superado).
- Podés navegar entre meses con las flechitas de arriba.
- Los datos son privados: sólo vos los ves, gracias a Row Level Security (RLS) en Supabase.

## Cómo publicarla (una sola vez)

1. Creá un repositorio nuevo en GitHub (público), por ejemplo `savia-finanzas`.
2. Subí estos 4 archivos tal cual están, sin modificar nada, a la raíz del repo:
   - `index.html`
   - `app.js`
   - `categorias.js`
   - `config.js`
3. En GitHub, andá a **Settings → Pages**.
4. En "Source", elegí **Deploy from a branch**, rama `main`, carpeta `/ (root)`. Guardar.
5. Esperá 1-2 minutos. GitHub te va a mostrar la URL pública, algo como:
   `https://tu-usuario.github.io/savia-finanzas/`
6. Entrá desde el celular a esa URL y agregala a la pantalla de inicio (en Chrome/Safari: menú → "Agregar a pantalla de inicio") para que se sienta como una app.

## Cómo la usás día a día

1. Abrís la app, entrás con tu email y contraseña.
2. Tocás el botón `+` de abajo.
3. Escribís la descripción del gasto (ej. "Coto", "Uber al centro") — la categoría se sugiere sola.
4. Confirmás o cambiás la categoría, ponés el monto, guardás.
5. Automáticamente se suma al total del mes y a la barra de esa categoría.

## Actualizar el diccionario de categorías o los topes de presupuesto

Todo está en `categorias.js`, al principio del archivo:
- `PRESUPUESTO`: cambiá los números o agregá/sacá categorías.
- `DICCIONARIO`: agregá una línea nueva `"palabra clave": "Categoría",` para que la app aprenda a sugerir un comercio nuevo automáticamente.

Después de editar, solo hace falta volver a subir ese archivo al repo (GitHub Pages se actualiza solo en 1-2 minutos).

## Seguridad

- La `config.js` contiene la URL de tu proyecto y la "publishable key" de Supabase. Esa clave está diseñada para ser pública — no da acceso a nada por sí sola.
- Lo que realmente protege tus datos son las políticas de RLS que configuraste en las tablas `gastos` y `presupuestos`, que sólo dejan ver/editar filas al usuario logueado dueño de esos datos.
- Nunca compartas tu contraseña de la app ni la contraseña de conexión directa a Postgres.
