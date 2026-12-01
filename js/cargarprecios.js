/* =========================================================================
   VELVET — Gestión de precios
   Edita data/precios.json vía la API de GitHub (sin backend).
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

/* Estructura de cada grupo: campos a editar en cada fila. */
const GRUPOS = {
  tecnicas: {
    cont: "#lista-tecnicas",
    campos: [
      { campo: "nombre", ph: "Nombre" },
      { campo: "descripcion", ph: "Descripción" },
      { campo: "precio", ph: "Precio $", clase: "campo-precio", numerico: true }
    ]
  },
  decoraciones: {
    cont: "#lista-decoraciones",
    campos: [
      { campo: "nombre", ph: "Nombre" },
      { campo: "precioPorUna", ph: "$ por uña", clase: "campo-precio", numerico: true }
    ]
  },
  retiros: {
    cont: "#lista-retiros",
    campos: [
      { campo: "nombre", ph: "Nombre" },
      { campo: "precio", ph: "Precio $", clase: "campo-precio", numerico: true }
    ]
  }
};

let datos = null;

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

  const t = localStorage.getItem(LS.token);
  const o = localStorage.getItem(LS.owner);
  const r = localStorage.getItem(LS.repo);
  if (t && o && r) cargarPrecios();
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
    const { token, owner, repo } = leerConfig();
    if (!token || !owner || !repo) {
      mostrarMsg($("#config-msg"), "error", "Completá token, usuario y repositorio.");
      return;
    }
    localStorage.setItem(LS.token, token);
    localStorage.setItem(LS.owner, owner);
    localStorage.setItem(LS.repo, repo);
    await cargarPrecios();
  });
}

async function cargarPrecios() {
  const { token, owner, repo } = leerConfig();
  if (!token || !owner || !repo) return;
  const msg = $("#config-msg");

  mostrarMsg(msg, "info", "Cargando precios…");
  try {
    const { content } = await ghGet(owner, repo, "data/precios.json", token);
    datos = JSON.parse(decodificarB64(content));
    datos.tecnicas = datos.tecnicas || [];
    datos.decoraciones = datos.decoraciones || [];
    datos.retiros = datos.retiros || [];
    renderizarTodo();
    $("#editor").hidden = false;
    mostrarMsg(msg, "exito", "Precios cargados. Editá y guardá.");
  } catch (err) {
    mostrarMsg(msg, "error", `No se pudieron cargar los precios: ${err.message}`);
  }
}

/* ============================= Render ================================= */
function renderizarTodo() {
  $("#maxUnas").value = datos.maxUnas ?? 10;
  Object.keys(GRUPOS).forEach(renderizarGrupo);
}

function renderizarGrupo(grupo) {
  const cfg = GRUPOS[grupo];
  const cont = $(cfg.cont);
  cont.innerHTML = "";

  (datos[grupo] || []).forEach((item, i) => {
    const fila = document.createElement("div");
    fila.className = "fila";

    cfg.campos.forEach((c) => {
      const input = document.createElement("input");
      input.type = "text";
      input.placeholder = c.ph;
      if (c.clase) input.className = c.clase;
      input.value = item[c.campo] ?? "";
      input.dataset.grupo = grupo;
      input.dataset.i = i;
      input.dataset.campo = c.campo;
      if (c.numerico) {
        input.dataset.numerico = "1";
        input.inputMode = "numeric";
      }
      input.addEventListener("input", () => onInput(input, !!c.numerico));
      fila.appendChild(input);
    });

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-borrar";
    btn.dataset.borrar = grupo;
    btn.dataset.i = i;
    btn.textContent = "✕";
    btn.setAttribute("aria-label", "Quitar");
    fila.appendChild(btn);

    cont.appendChild(fila);
  });
}

function onInput(input, numerico) {
  const grupo = input.dataset.grupo;
  const i = Number(input.dataset.i);
  const campo = input.dataset.campo;

  if (numerico) {
    const digitos = input.value.replace(/\D/g, "");
    input.value = digitos;
    datos[grupo][i][campo] = Number(digitos) || 0;
  } else {
    datos[grupo][i][campo] = input.value;
  }
}

function nuevoItem(grupo) {
  const id = "x" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  if (grupo === "tecnicas") return { id, nombre: "", descripcion: "", precio: 0 };
  if (grupo === "decoraciones") return { id, nombre: "", precioPorUna: 0 };
  return { id, nombre: "", precio: 0 };
}

function initBotones() {
  document.addEventListener("click", (e) => {
    if (!datos) return;

    const borrar = e.target.closest("[data-borrar]");
    if (borrar) {
      datos[borrar.dataset.borrar].splice(Number(borrar.dataset.i), 1);
      renderizarTodo();
      return;
    }

    const agregar = e.target.closest("[data-agregar]");
    if (agregar) {
      datos[agregar.dataset.agregar].push(nuevoItem(agregar.dataset.agregar));
      renderizarTodo();
    }
  });

  $("#maxUnas").addEventListener("input", (e) => {
    const digitos = e.target.value.replace(/\D/g, "");
    e.target.value = digitos;
    if (datos) datos.maxUnas = Number(digitos) || 10;
  });
}

/* ============================== Guardar =============================== */
function initGuardado() {
  $("#form-precios").addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("#guardado-msg");
    const btn = e.submitter;

    const { token, owner, repo } = leerConfig();
    if (!token || !owner || !repo) {
      mostrarMsg($("#config-msg"), "error", "Primero guardá la conexión con GitHub.");
      return;
    }
    if (!datos) return;

    datos.maxUnas = Number($("#maxUnas").value.replace(/\D/g, "")) || 10;
    if (btn) btn.disabled = true;

    try {
      const { sha } = await ghGet(owner, repo, "data/precios.json", token);
      const contenido = codificarB64(JSON.stringify(datos, null, 2));
      await ghPut(owner, repo, "data/precios.json", contenido, "actualiza precios", token, sha);
      mostrarMsg(msg, "exito", "Precios guardados. Se publicará en 1-2 min.");
    } catch (err) {
      mostrarMsg(msg, "error", `Error: ${err.message}`);
    } finally {
      if (btn) btn.disabled = false;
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

/* ================================ Init ================================ */
document.addEventListener("DOMContentLoaded", () => {
  iniciarGate();
  initConfig();
  initBotones();
  initGuardado();
});
