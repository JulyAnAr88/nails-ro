# VELVET — Nail Studio

Sitio web estático para **VELVET**, una marca de cuidado, diseño y embellecimiento de uñas. Incluye una **calculadora de precios**, una **galería** y dos **herramientas de administración** para cargar contenido sin tocar código.

---

## Estructura del proyecto

```
ro-nails/
├── index.html              → Página principal (una sola página, todas las secciones)
├── cargargaleria.html      → 🔒 Herramienta: subir fotos a la galería
├── cargarprecios.html      → 🔒 Herramienta: gestionar precios
├── favicon.svg / favicon.png → Favicon (estrella rosa)
├── CNAME                   → Dominio propio (velvetnails.com.ar)
├── servir.bat / servir.ps1 → Servidor local para probar en la red
├── css/
│   └── styles.css          → Estilos (identidad VELVET)
├── js/
│   ├── main.js             → Lógica del sitio (servicios, calculadora, galería, nav)
│   ├── cargargaleria.js    → Lógica de la carga de fotos
│   └── cargarprecios.js    → Lógica de la gestión de precios
├── data/
│   ├── precios.json        → Técnicas, decoraciones y retiros ⭐
│   ├── config.json         → Marca y contacto
│   └── galeria.json        → Categorías y fotos de la galería
└── static/
    ├── logo.png            → Logo de marca (recortado al contenido)
    ├── logo_hero.png       → Logo para el hero
    └── img/
        ├── icons/          → Íconos de la sección Servicios
        └── galeria/        → Fotos de la galería
```

---

## Cómo verlo localmente

Los datos se cargan con `fetch()`, por lo que **no alcanza con abrir `index.html` doble clic** (el navegador bloquea la carga de archivos locales). Usá un servidor local:

```bash
# Opción A — con Python
python -m http.server 8000

# Opción B — con Node/npx
npx serve .
```

Luego abrí `http://localhost:8000`.

## Verlo desde el móvil (misma red Wi-Fi)

1. **Servidor escuchando en todas las interfaces** (no solo `localhost`):

   ```bash
   python -m http.server 8000 --bind 0.0.0.0
   ```

   O, más fácil, hacé doble clic en **`servir.bat`**: arranca el servidor y te muestra la URL exacta para el móvil.

2. **Permitir la conexión en el firewall de Windows** (una sola vez). PowerShell **como administrador**:

   ```powershell
   New-NetFirewallRule -DisplayName "Velvet HTTP 8000" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 8000 -Profile Private,Public
   ```

Después, en el móvil (en el **mismo Wi-Fi**), abrí `http://<IP-de-la-PC>:8000` (la muestra `servir.bat`).

> Si la red tiene "aislamiento de clientes/AP isolation" (común en redes de invitados), los dispositivos no se ven entre sí. Probá desde la red principal.

---

## Despliegue en GitHub Pages

1. Subí este contenido a un repositorio en GitHub.
2. En el repositorio: **Settings → Pages**.
3. En *Source*, elegí la rama (por ejemplo `main`) y la carpeta raíz `/`.
4. Guardá. En unos minutos el sitio estará en `https://TU_USUARIO.github.io/TU_REPO`.

No necesita build ni backend: son archivos estáticos.

## Dominio propio (velvetnails.com.ar)

Ya está configurado. Resumen por si hay que repetirlo:

1. **GitHub → Settings → Pages → Custom domain**: `velvetnails.com.ar` (y el archivo `CNAME` con ese valor).
2. **DNS** (en la zona de `velvetnails.com.ar`, p. ej. Cloudflare o nic.ar):

   | Tipo | Nombre | Valor | Nube |
   |------|--------|-------|------|
   | A | `@` | `185.199.108.153` | ⬜ Solo DNS |
   | A | `@` | `185.199.109.153` | ⬜ Solo DNS |
   | A | `@` | `185.199.110.153` | ⬜ Solo DNS |
   | A | `@` | `185.199.111.153` | ⬜ Solo DNS |
   | CNAME | `www` | `julyanar88.github.io` | ⬜ Solo DNS |

   > Los registros deben ir en **gris (DNS only)**, no naranja. Si están en naranja, GitHub no puede emitir el certificado y "Enforce HTTPS" queda bloqueado.

3. Esperá a que GitHub verifique y activá **Enforce HTTPS**.

---

## 🔒 Herramientas de administración

Dos páginas para cargar contenido **desde el navegador (celular o PC)** sin editar archivos a mano. Ambas usan la **misma contraseña** y la **misma conexión con GitHub**, y guardan directamente en el repo (GitHub Pages los publica en 1-2 min).

| Página | Qué hace |
|--------|----------|
| **`/cargargaleria`** | Sube una foto con nombre, descripción y categoría a la galería. |
| **`/cargarprecios`** | Edita, agrega y quita técnicas, decoraciones y retiros. |

### Contraseña

- **`velvet`**
- Para cambiarla: editá `CLAVE_ADMIN` en `js/cargargaleria.js` y en `js/cargarprecios.js` (deben coincidir).

> La contraseña es un filtro visual. La seguridad real la da el **token de GitHub**, que se guarda solo en tu navegador.

### Token de GitHub (se crea una vez)

1. GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens** → **Generate new token**.
2. En *Repository access*: **Only select repositories** → elegí este repo.
3. En *Permissions → Repository permissions*: **Contents** → **Read and write**.
4. **Generate** y **copialo** (solo se muestra una vez).

También funciona un token **Classic** con el scope **`repo`**.

> El token con permiso de escritura permite modificar el repo. No lo compartas.

### Primera configuración (en cualquiera de las dos páginas)

1. Entrá con la contraseña.
2. Pegá el **token**, el **usuario** (`julyanar88`) y el **repo**.
3. Tocá **"Probar y guardar conexión"**. Si dice *Conexión OK*, quedó guardado en ese navegador.
4. A partir de ahí, la otra página ya queda configurada (comparten la misma conexión).

> En el dominio propio no se detecta el usuario/repo automáticamente; se cargan una vez y quedan guardados.

### Cargar una foto (`/cargargaleria`)

1. **Foto** (se optimiza sola a máx. 1400px), **nombre**, **descripción** y **categoría**.
2. **Subir a la galería**.
3. La imagen se guarda en `static/img/galeria/` y se agrega el ítem a `data/galeria.json` (si la categoría es nueva, se crea sola).

### Gestionar precios (`/cargarprecios`)

1. Entrá (si ya configuraste la conexión, los precios se cargan solos).
2. Editá lo que necesites en **Técnicas**, **Decoraciones** o **Retiros**.
3. Botones **"+ Agregar"** y **"✕ Quitar"** en cada grupo.
4. **Guardar precios** → reescribe `data/precios.json` completo.

> Los campos de precio solo aceptan números (sin puntos ni comas): escribí `12000`, no `12.000`.

---

## Editar precios a mano (alternativa)

Si preferís no usar la herramienta, todo se edita en **`data/precios.json`**:

- **`tecnicas`**: `id`, `nombre`, `descripcion`, `precio` (número entero, sin separador).
- **`decoraciones`**: `id`, `nombre`, `precioPorUna`.
- **`retiros`**: `id`, `nombre`, `precio`.
- **`maxUnas`**: máximo de uñas del stepper (por defecto 10).

```json
{
  "tecnicas": [
    { "id": "semipermanente", "nombre": "Esmaltado semipermanente", "descripcion": "…", "precio": 12000 }
  ],
  "decoraciones": [
    { "id": "strass", "nombre": "Strass", "precioPorUna": 250 }
  ],
  "retiros": [
    { "id": "mio", "nombre": "Retiro de mi trabajo", "precio": 10000 }
  ],
  "maxUnas": 10
}
```

> Los precios se muestran con formato argentino (`$12.000`), pero en el archivo se escriben **sin** separador (`12000`).

> Si agregás una **técnica nueva**, en la sección Servicios va a aparecer con el ícono genérico **✦**. Los íconos se mapean en `js/main.js` (constante `iconos`) y sus PNG están en `static/img/icons/`.

## Editar datos de contacto

En **`data/config.json`**:

- `whatsapp`: número internacional **sin** `+` ni espacios (ej. `5491123456789`).
- `instagram`: URL completa del perfil.
- `instagramUsuario`: texto visible (ej. `@velvet.nails`).
- `horarios`: texto libre.
- `mensajeReserva`: mensaje pre-cargado que se abre en WhatsApp.

## Agregar fotos a la mano (alternativa)

1. Copiá las fotos a **`static/img/galeria/`**.
2. Agregá los ítems en **`data/galeria.json`**:

```json
{
  "categorias": ["Soft Gel", "Capping", "Esmaltado", "Francesitas", "Nail Art", "Diseños especiales"],
  "items": [
    {
      "titulo": "Diseño french babyboomer",
      "descripcion": "Detalle del trabajo",
      "categoria": "Francesitas",
      "imagen": "static/img/galeria/foto1.jpg"
    }
  ]
}
```

- `categoria` debe coincidir con una de la lista `categorias`.
- `descripcion` es opcional (se muestra debajo del título y sirve como texto alternativo).

---

## Secciones pendientes de completar

- **Promociones**: muestra un mensaje de "próximamente".
- **Políticas**: ya cargadas (editar en `index.html`, dentro de `#politicas`).
- **Fotos del hero**: se usa `logo_hero.png`; falta una foto real de trabajo si se desea.
