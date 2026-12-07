"use strict";
// Country Explorer · Taller Debug Squad (DOM, código asíncrono y Fetch API)
// Los datos están en data/paises.json y se piden con fetch + async/await.
// (La API pública REST Countries ahora exige una llave, por eso se usa un JSON propio.)

const URL_DATOS = "data/paises.json";
const BANDERA = (codigo, ancho = 320) => `https://flagcdn.com/w${ancho}/${codigo}.png`;
const REGIONES = ["Todas", "América", "Europa", "Asia", "África", "Oceanía"];

// Referencias al DOM
const form = document.querySelector("#form-busqueda");
const input = document.querySelector("#pais");
const pista = document.querySelector("#pista");
const resultado = document.querySelector("#resultado");
const grilla = document.querySelector("#grilla");
const filtros = document.querySelector("#filtros");
const datalist = document.querySelector("#lista-paises");
const cajaRecientes = document.querySelector("#recientes");
const listaRecientes = document.querySelector("#lista-recientes");
const btnTema = document.querySelector("#btn-tema");

let paises = [];          // se llena cuando llega el JSON
let regionActual = "Todas";

// ---------- Utilidades ----------
const sinTildes = (texto) => texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
const formato = (numero) => numero.toLocaleString("es-CO");

// Crea un elemento con texto (textContent evita inyectar HTML)
function crear(etiqueta, clase, texto) {
  const nodo = document.createElement(etiqueta);
  if (clase) nodo.className = clase;
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
}

// ---------- 1. Pedir los datos (asíncrono) ----------
async function cargarPaises() {
  const respuesta = await fetch(URL_DATOS);
  // fetch no lanza error con 404, por eso revisamos res.ok
  if (!respuesta.ok) throw new Error("Estado " + respuesta.status);
  return await respuesta.json();
}

// ---------- 2. Mostrar un país ----------
function mostrarPais(pais) {
  const ficha = crear("article", "ficha");

  const zonaBandera = crear("div", "ficha-bandera");
  const img = crear("img");
  img.src = BANDERA(pais.codigo, 640);
  img.alt = `Bandera de ${pais.nombre}`;
  zonaBandera.append(img);

  const info = crear("div", "ficha-info");
  info.append(crear("span", "etiqueta", pais.region), crear("h2", "", pais.nombre));

  const datos = crear("dl", "datos");
  [
    ["Capital", pais.capital],
    ["Población", formato(pais.poblacion)],
    ["Área", `${formato(pais.area)} km²`],
    ["Moneda", `${pais.moneda} (${pais.codigoMoneda})`],
    ["Idiomas", pais.idiomas],
    ["Densidad", `${formato(Math.round(pais.poblacion / pais.area))} hab/km²`],
  ].forEach(([titulo, valor]) => {
    const caja = crear("div");
    caja.append(crear("dt", "", titulo), crear("dd", "", valor));
    datos.append(caja);
  });

  info.append(datos, crear("p", "dato-curioso", `💡 ${pais.dato}`));
  ficha.append(zonaBandera, info);
  resultado.replaceChildren(ficha);
}

function mostrarMensaje(texto, esError = false) {
  resultado.replaceChildren(crear("div", "mensaje" + (esError ? " error" : ""), texto));
}

// ---------- 3. Buscar ----------
function buscar(nombre, esInicio = false) {
  const consulta = sinTildes(nombre);
  // Primero coincidencia exacta; si no, la primera que contenga el texto
  const pais =
    paises.find((p) => sinTildes(p.nombre) === consulta) ||
    paises.find((p) => sinTildes(p.nombre).includes(consulta));

  if (!pais) {
    mostrarMensaje(`No encontré "${nombre}". Prueba con otro país o elige uno de la lista.`, true);
    return;
  }
  mostrarPais(pais);
  if (esInicio) return; // al abrir la página solo mostramos un país de ejemplo
  guardarReciente(pais.nombre);
  resultado.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// Validación en tiempo real mientras se escribe
input.addEventListener("input", () => {
  const valido = input.value.trim().length >= 3;
  pista.textContent = valido ? "✓ Listo, presiona Buscar." : "Escribe al menos 3 letras.";
  pista.classList.toggle("bien", valido);
});

form.addEventListener("submit", (evento) => {
  evento.preventDefault(); // evita que la página se recargue
  const nombre = input.value.trim();
  if (nombre.length < 3) { input.focus(); return; }
  buscar(nombre);
});

// ---------- 4. Grilla filtrable por región ----------
function pintarFiltros() {
  filtros.replaceChildren();
  REGIONES.forEach((region) => {
    const boton = crear("button", "", region);
    boton.type = "button";
    boton.setAttribute("aria-pressed", String(region === regionActual));
    boton.addEventListener("click", () => { regionActual = region; pintarFiltros(); pintarGrilla(); });
    filtros.append(boton);
  });
}

function pintarGrilla() {
  const lista = paises
    .filter((p) => regionActual === "Todas" || p.region === regionActual)
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

  grilla.replaceChildren(
    ...lista.map((pais) => {
      const tarjeta = crear("button", "mini");
      tarjeta.type = "button";
      const img = crear("img");
      img.src = BANDERA(pais.codigo);
      img.alt = "";
      img.loading = "lazy";
      tarjeta.append(img, crear("span", "", pais.nombre), crear("small", "", pais.capital));
      tarjeta.addEventListener("click", () => { input.value = pais.nombre; input.dispatchEvent(new Event("input")); buscar(pais.nombre); });
      return tarjeta;
    })
  );
}

// ---------- 5. Búsquedas recientes (localStorage) ----------
function leerRecientes() {
  try { return JSON.parse(localStorage.getItem("ce-recientes")) || []; } catch { return []; }
}
function guardarReciente(nombre) {
  const lista = [nombre, ...leerRecientes().filter((n) => n !== nombre)].slice(0, 5);
  try { localStorage.setItem("ce-recientes", JSON.stringify(lista)); } catch {}
  pintarRecientes();
}
function pintarRecientes() {
  const lista = leerRecientes();
  cajaRecientes.hidden = lista.length === 0;
  listaRecientes.replaceChildren(
    ...lista.map((nombre) => {
      const b = crear("button", "", nombre);
      b.type = "button";
      b.addEventListener("click", () => { input.value = nombre; buscar(nombre); });
      return b;
    })
  );
}

// ---------- 6. Modo oscuro ----------
function aplicarTema(tema) {
  document.documentElement.dataset.tema = tema;
  btnTema.textContent = tema === "oscuro" ? "☀️" : "🌙";
  btnTema.setAttribute("aria-label", tema === "oscuro" ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
  try { localStorage.setItem("ce-tema", tema); } catch {}
}
btnTema.addEventListener("click", () => aplicarTema(document.documentElement.dataset.tema === "oscuro" ? "claro" : "oscuro"));

// ---------- Inicio ----------
async function iniciar() {
  let temaGuardado = null;
  try { temaGuardado = localStorage.getItem("ce-tema"); } catch {}
  aplicarTema(temaGuardado || (matchMedia("(prefers-color-scheme: dark)").matches ? "oscuro" : "claro"));
  pintarRecientes();
  mostrarMensaje("Cargando países…");

  try {
    paises = await cargarPaises();
    datalist.replaceChildren(...paises.map((p) => { const o = crear("option"); o.value = p.nombre; return o; }));
    pintarFiltros();
    pintarGrilla();
    buscar(leerRecientes()[0] || "Colombia", true);
  } catch (error) {
    console.error(error);
    mostrarMensaje("No se pudieron cargar los datos. Revisa tu conexión e intenta de nuevo.", true);
  }
}

iniciar();
