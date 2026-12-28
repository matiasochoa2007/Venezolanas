const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);
const WHATSAPP = "https://wa.me/5214431562324";

$$("[data-year]").forEach((node) => { node.textContent = new Date().getFullYear(); });

/* Menú móvil */
const menuToggle = $("[data-menu-toggle]");
const siteMenu = $("[data-site-menu]");
const setMenu = (open) => {
  siteMenu.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.textContent = open ? "Cerrar" : "Menú";
};
menuToggle.addEventListener("click", () => setMenu(!siteMenu.classList.contains("is-open")));
siteMenu.addEventListener("click", (event) => { if (event.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && siteMenu.classList.contains("is-open")) {
    setMenu(false);
    menuToggle.focus();
  }
});

/* Consentimiento de cookies: se guarda 6 meses en este navegador */
const CLAVE = "lv_cookies";
const SEIS_MESES = 182 * 24 * 60 * 60 * 1000;
let consentimiento = null;
try {
  const guardado = JSON.parse(localStorage.getItem(CLAVE));
  if (guardado && Date.now() - guardado.fecha < SEIS_MESES) consentimiento = guardado;
} catch { /* sin almacenamiento disponible: se vuelve a preguntar */ }

const aviso = $("[data-cookies-aviso]");
const ajustes = $("#ajustes-cookies");
const permisoMapas = $("[data-permiso-mapas]");
aviso.hidden = Boolean(consentimiento);

const guardarConsentimiento = (mapas) => {
  consentimiento = { mapas, fecha: Date.now() };
  try { localStorage.setItem(CLAVE, JSON.stringify(consentimiento)); } catch { /* vale solo para esta visita */ }
  aviso.hidden = true;
  pintarMapa();
};

$$("[data-cookies]").forEach((boton) => {
  boton.addEventListener("click", () => guardarConsentimiento(boton.dataset.cookies === "aceptar"));
});
$$("[data-cookies-abrir]").forEach((boton) => {
  boton.addEventListener("click", () => {
    permisoMapas.checked = Boolean(consentimiento?.mapas);
    ajustes.showModal();
  });
});
ajustes.addEventListener("close", () => {
  if (ajustes.returnValue === "guardar") guardarConsentimiento(permisoMapas.checked);
  ajustes.returnValue = "";
});

/* Mapa: Google no recibe ninguna petición hasta que hay permiso */
const panelMapa = $("[data-mapa-panel]");
let lugar = { consulta: "19.6937951,-101.1662998", nombre: "Bernal" };

function pintarMapa() {
  if (!panelMapa) return;
  panelMapa.hidden = false;
  const permitido = Boolean(consentimiento?.mapas);
  $("[data-mapa-aviso]").hidden = permitido;
  panelMapa.querySelector("iframe")?.remove();
  if (!permitido) return;
  const marco = document.createElement("iframe");
  marco.title = `Mapa de la sucursal ${lugar.nombre}`;
  marco.src = `https://www.google.com/maps?q=${encodeURIComponent(lugar.consulta)}&z=16&hl=es-419&output=embed`;
  panelMapa.append(marco);
}
pintarMapa();

$("[data-mapa-activar]")?.addEventListener("click", () => guardarConsentimiento(true));
$$("[data-mapa]").forEach((boton) => {
  boton.addEventListener("click", () => {
    lugar = { consulta: boton.dataset.mapa, nombre: boton.dataset.nombre };
    pintarMapa();
    panelMapa.scrollIntoView({ block: "start" });
  });
});

/* Cotización de eventos: arma el mensaje y abre WhatsApp, sin guardar datos */
const formulario = $("[data-cotizar]");
if (formulario) {
  const hoy = new Date();
  formulario.elements.fecha.min = new Date(hoy - hoy.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  formulario.addEventListener("submit", (event) => {
    event.preventDefault();
    const datos = new FormData(formulario);
    const fecha = datos.get("fecha").split("-").reverse().join("/");
    const mensaje = [
      "Hola, quiero cotizar un evento con Las Venezolanas.",
      "Datos:",
      `Nombre: ${datos.get("nombre")}`,
      `Fecha: ${fecha}`,
      `Horario: ${datos.get("horario")}`,
      `Lugar: ${datos.get("lugar")}`,
      `Número de personas: ${datos.get("personas")}`,
      `Productos de interés: ${datos.getAll("productos").join(", ") || "Por definir"}`,
      `Comentarios: ${datos.get("comentarios") || "Ninguno"}`
    ].join("\n");
    window.open(`${WHATSAPP}?text=${encodeURIComponent(mensaje)}`, "_blank", "noopener");
  });
}
