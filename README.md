# VELVET — Nail Studio

Sitio web estático para **VELVET**, una marca de cuidado, diseño y embellecimiento de uñas. Incluye una **calculadora de precios** y una **herramienta de administración** para gestionarlos sin tocar código.

La **galería de trabajos vive en Instagram** y se muestra embebida en el sitio.

---

## Estructura del proyecto

```
ro-nails/
├── index.html              → Página principal (todas las secciones)
├── cargarprecios.html      → 🔒 Herramienta: gestionar precios
├── favicon.svg / favicon.png → Favicon (estrella rosa)
├── CNAME                   → Dominio propio (velvetnails.com.ar)
├── servir.bat / servir.ps1 → Servidor local para probar en la red
├── css/
│   └── styles.css          → Estilos (identidad VELVET)
├── js/
│   ├── main.js             → Lógica del sitio (servicios, calculadora, navegación)
│   └── cargarprecios.js    → Lógica de la gestión de precios
├── data/
│   ├── precios.json        → Técnicas, decoraciones y retiros ⭐
│   └── config.json         → Marca y contacto
└── static/
    ├── logo.png            → Logo de marca (recortado al contenido)
    ├── logo_hero.png       → Logo para el hero
    └── img/icons/          → Íconos de la sección Servicios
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

## Galería en Instagram

La galería de trabajos se gestiona desde **Instagram** y se muestra embebida en la sección *"Seguinos en Instagram"* del sitio.

### Cómo embeber el feed

1. Elegí un servicio de widgets de Instagram: **SnapWidget**, **EmbedSocial** o **Elfsight** (tienen planes gratis).
2. Creá la cuenta y **vinculá tu perfil** de Instagram.
3. Generá el código de embed (iframe o script).
4. Pegá ese código en **`index.html`**, dentro de:

   ```html
   <div class="instagram-feed" id="instagram-feed">
     <!-- pegá acá el código de embed -->
   </div>
   ```

   Reemplazá el bloque `.instagram-cta` de ejemplo por ese código (o dejalo como respaldo).

> **Mientras no pegues el código**, se muestra un botón *"Ver trabajos en Instagram"* que lleva a tu perfil: el sitio funciona igual.

---

## 🔒 Herramienta de administración

**`/cargarprecios`** para gestionar los precios **desde el navegador (celular o PC)** sin editar archivos a mano. Usa la API de GitHub para guardar directamente en el repo (GitHub Pages lo publica en 1-2 min).

### Contraseña

- **`velvet`**
- Para cambiarla: editá `CLAVE_ADMIN` en `js/cargarprecios.js`.

> La contraseña es un filtro visual. La seguridad real la da el **token de GitHub**, que se guarda solo en tu navegador.

### Token de GitHub (se crea una vez)

1. GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens** → **Generate new token**.
2. En *Repository access*: **Only select repositories** → elegí este repo.
3. En *Permissions → Repository permissions*: **Contents** → **Read and write**.
4. **Generate** y **copialo** (solo se muestra una vez).

También funciona un token **Classic** con el scope **`repo`**.

> El token con permiso de escritura permite modificar el repo. No lo compartas.

### Usar `/cargarprecios`

1. Entrá con la contraseña.
2. Pegá el **token**, el **usuario** (`julyanar88`) y el **repo**.
3. Tocá **"Probar y cargar precios"**. Si dice *Conexión OK*, los precios se cargan.
4. Editá lo que necesites en **Técnicas**, **Decoraciones** o **Retiros**.
5. Botones **"+ Agregar"** y **"✕ Quitar"** en cada grupo.
6. **Guardar precios** → reescribe `data/precios.json` completo.

> Los campos de precio solo aceptan números (sin puntos ni comas): escribí `12000`, no `12.000`.
>
> En el dominio propio no se detecta el usuario/repo automáticamente; se cargan una vez y quedan guardados en ese navegador.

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

---

## Secciones pendientes

- **Feed de Instagram**: pegar el código de embed (ver *Galería en Instagram*).
- **Promociones**: muestra un mensaje de "próximamente".
