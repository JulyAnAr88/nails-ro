/* =========================================================================
   VELVET — Cargar galería
   Sube trabajos al repo vía la API de GitHub (sin backend).
   ========================================================================= */

"use strict";

/* Contraseña de acceso visual — cambiá este valor si querés. */
const CLAVE_ADMIN = "velvet";

const LS = {
  token: "velvet_gh_token",
  owner: "velvet_gh_owner",
  repo: "velvet_gh_repo",
  sesion: "velvet_admin_sesion"
};

const $ = (sel) => document.querySelector(sel);

/* ========================= Puerta de contraseña ========================= */
function iniciarGate() {
  if (sessionStorage.getItem(LS.sesion)) {
    mostrarPanel();
    return;
  }

  $("#form-clave").addEventListener("submit", (e) => {
    e.preventDefault();
    if ($("#clave").value === CLAVE_ADMIN) {
      sessionStorage.setItem(LS.sesion, "1");
      $("#gate-error").hidden = true;
      mostrarPanel();
    } else {
      $("#gate-error").hidden = false;
    }
  });
}

function mostrarPanel() {
  $("#gate").hidden = true;
  $("#panel").hidden = false;
  precargarConfig();
}

/* ============================ Conexión ================================ */
function precargarConfig() {
  $("#token").value = localStorage.getItem(LS.token) || "";
  $("#owner").value = localStorage.getItem(LS.owner) || detectarOwner();
  $("#repo").value = localStorage.getItem(LS.repo) || detectarRepo();
}

function detectarOwner() {
  const host = location.hostname;
  return host.endsWith(".github.io") ? host.split(".")[0] : "";
}

function detectarRepo() {
  const host = location.hostname;
  if (!host.endsWith(".github.io")) return "";
  const partes = location.pathname.split("/").filter(Boolean);
  const owner = host.split(".")[0];
  if (partes.length && !partes[0].endsWith(".html")) return partes[0];
  return `${owner}.github.io`;
}

function leerConfig() {
  return {
    token: $("#token").value.trim(),
    owner: $("#owner").value.trim(),
    repo: $("#repo").value.trim()
  };
}

function initConfig() {
  $("#btn-guardar").addEventListener("click", async () => {
    const msg = $("#config-msg");
    const { token, owner, repo } = leerConfig();

    if (!token || !owner || !repo) {
      mostrarMsg(msg, "error", "Completá token, usuario y repositorio.");
      return;
    }

    try {
      const { content } = await ghGet(owner, repo, "data/galeria.json", token);
      const data = JSON.parse(decodificarB64(content));
      localStorage.setItem(LS.token, token);
      localStorage.setItem(LS.owner, owner);
      localStorage.setItem(LS.repo, repo);
      cargarCategorias(data.categorias);
      mostrarMsg(msg, "exito", `Conexión OK con ${owner}/${repo}.`);
    } catch (err) {
      mostrarMsg(msg, "error", `No se pudo conectar: ${err.message}`);
    }
  });
}

function cargarCategorias(categorias) {
  const dl = $("#cats");
  dl.innerHTML = "";
  (categorias || []).forEach((c) => {
    const o = document.createElement("option");
    o.value = c;
    dl.appendChild(o);
  });
}

/* ============================ Vista previa ============================= */
function initPreview() {
  $("#imagen").addEventListener("change", (e) => {
    const file = e.target.files[0];
    const prev = $("#preview");
    if (!file) {
      prev.style.display = "none";
      return;
    }
    prev.src = URL.createObjectURL(file);
    prev.style.display = "block";
  });
}

/* ============================== Subida ================================ */
function initSubida() {
  $("#form-subir").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("#btn-subir");
    const msg = $("#subida-msg");
    const { token, owner, repo } = leerConfig();

    if (!token || !owner || !repo) {
      mostrarMsg(msg, "error", "Primero guardá la conexión con GitHub.");
      return;
    }

    const file = $("#imagen").files[0];
    const titulo = $("#titulo").value.trim();
    const descripcion = $("#descripcion").value.trim();
    const categoria = $("#categoria").value.trim();

    if (!file || !titulo || !categoria) {
      mostrarMsg(msg, "error", "Foto, nombre y categoría son obligatorios.");
      return;
    }

    btn.disabled = true;

    try {
      mostrarMsg(msg, "info", "Optimizando imagen…");
      const blob = await optimizarImagen(file);
      const b64 = await blobABase64(blob);

      const nombre = `${slugificar(titulo)}-${Date.now()}.jpg`;
      const rutaImagen = `static/img/galeria/${nombre}`;

      mostrarMsg(msg, "info", "Subiendo imagen…");
      await ghPut(owner, repo, rutaImagen, b64, `galería: agrega ${nombre}`, token);

      mostrarMsg(msg, "info", "Actualizando galeria.json…");
      const { content, sha } = await ghGet(owner, repo, "data/galeria.json", token);
      const data = JSON.parse(decodificarB64(content));

      data.items = data.items || [];
      data.items.push({ titulo, descripcion, categoria, imagen: rutaImagen });
      data.categorias = data.categorias || [];
      if (!data.categorias.includes(categoria)) data.categorias.push(categoria);

      await ghPut(
        owner,
        repo,
        "data/galeria.json",
        codificarB64(JSON.stringify(data, null, 2)),
        `galería: agrega "${titulo}"`,
        token,
        sha
      );

      mostrarMsg(
        msg,
        "exito",
        `¡Listo! "${titulo}" subido. Se publicará cuando GitHub Pages lo actualice (1-2 min).`
      );
      $("#form-subir").reset();
      $("#preview").style.display = "none";
      cargarCategorias(data.categorias);
    } catch (err) {
      mostrarMsg(msg, "error", `Error: ${err.message}`);
    } finally {
      btn.disabled = false;
    }
  });
}

/* ============================ GitHub API ============================== */
function cabeceras(token) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28"
  };
}

async function ghGet(owner, repo, ruta, token) {
  const r = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${ruta}`, {
    headers: cabeceras(token)
  });
  if (!r.ok) throw new Error(`no se pudo leer ${ruta} (${r.status})`);
  return r.json();
}

async function ghPut(owner, repo, ruta, content, message, token, sha) {
  const cuerpo = { message, content };
  if (sha) cuerpo.sha = sha;
  const r = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${ruta}`, {
    method: "PUT",
    headers: { ...cabeceras(token), "Content-Type": "application/json" },
    body: JSON.stringify(cuerpo)
  });
  if (!r.ok) {
    const err = await r.json().catch(() => ({}));
    throw new Error(err.message || `error ${r.status} al guardar ${ruta}`);
  }
  return r.json();
}

/* ============================== Utilidades ============================= */
function mostrarMsg(el, tipo, texto) {
  el.hidden = false;
  el.className = `msg ${tipo}`;
  el.textContent = texto;
}

function slugificar(texto) {
  return (
    texto
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50) || "trabajo"
  );
}

function decodificarB64(b64) {
  const binario = atob(b64.replace(/\n/g, ""));
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function codificarB64(texto) {
  const bytes = new TextEncoder().encode(texto);
  let binario = "";
  for (let i = 0; i < bytes.length; i++) binario += String.fromCharCode(bytes[i]);
  return btoa(binario);
}

function blobABase64(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result.split(",")[1]);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

async function optimizarImagen(file, maxLado = 1400, calidad = 0.82) {
  const bitmap = await createImageBitmap(file);
  const escala = Math.min(1, maxLado / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * escala);
  const h = Math.round(bitmap.height * escala);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d").drawImage(bitmap, 0, 0, w, h);
  if (bitmap.close) bitmap.close();
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", calidad));
}

/* ================================ Init ================================ */
document.addEventListener("DOMContentLoaded", () => {
  iniciarGate();
  initConfig();
  initPreview();
  initSubida();
});
