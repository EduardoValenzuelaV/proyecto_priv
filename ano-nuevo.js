/*
  ARCHIVO JAVASCRIPT - COMPORTAMIENTO DEL DISEÑO DE AÑO NUEVO

  Aquí se editan:
  - El año que aparece en el banderín.
  - Las fechas de activación.
  - Cantidad de fuegos.
  - Cuenta regresiva.
  - Mensajes de celebración.

  Este archivo no necesita librerías externas.
*/

/* -------------------- CONFIGURACIÓN EDITABLE -------------------- */
const CONFIG_ANIO_NUEVO = {
  // Fecha de inicio: 29 de diciembre (mes 12, día 29).
  desde: { mes: 12, dia: 29 },

  // Fecha de cierre: 15 de enero (mes 1, día 15).
  hasta: { mes: 1, dia: 15 },

  // Cantidad de fuegos en escritorio y celular.
  fuegosEscritorio: 6,
  fuegosCelular: 3,

  // Tiempo inicial del contador.
  segundos: 3
};

/* -------------------- UTILIDADES -------------------- */
const $ = selector => document.querySelector(selector);

// Convierte una fecha real en el formato mes-día para comparar rangos.
function mesDia(fecha) {
  return (fecha.getMonth() + 1) * 100 + fecha.getDate();
}

// Comprueba si una fecha está entre el 29 de diciembre y el 15 de enero.
function estaActivoAnoNuevo(fecha = new Date()) {
  const actual = mesDia(fecha);
  const inicio = CONFIG_ANIO_NUEVO.desde.mes * 100 + CONFIG_ANIO_NUEVO.desde.dia;
  const fin = CONFIG_ANIO_NUEVO.hasta.mes * 100 + CONFIG_ANIO_NUEVO.hasta.dia;

  // El rango cruza Año Nuevo, por eso se comparan dos partes.
  return actual >= inicio || actual <= fin;
}

/* -------------------- Banderín con el año -------------------- */
function crearBanderin() {
  const contenedor = $("#banderin");
  const fecha = new Date();

  // Si estamos en diciembre, el banderín muestra el año siguiente.
  const anio = fecha.getMonth() === 11
    ? fecha.getFullYear() + 1
    : fecha.getFullYear();

  const texto = `¡FELIZ ${anio}!`;

  [...texto].forEach((letra, indice) => {
    const elemento = document.createElement("i");

    if (letra === " ") {
      elemento.className = "espacio";
    } else {
      elemento.textContent = letra;
    }

    contenedor.append(elemento);
  });

  // También cambia el título y el texto final.
  $("#titulo-anio").innerHTML = `Feliz Año Nuevo,<br><em>${anio}</em>`;
  $("#anio-cierre").textContent = `Feliz ${anio}`;
}

/* -------------------- Fuegos artificiales -------------------- */
function crearFuegos() {
  const contenedor = $("#fuegos-fondo");
  const esCelular = window.matchMedia("(max-width: 600px)").matches;
  const cantidad = esCelular
    ? CONFIG_ANIO_NUEVO.fuegosCelular
    : CONFIG_ANIO_NUEVO.fuegosEscritorio;

  for (let indice = 0; indice < cantidad; indice++) {
    const fuego = document.createElement("i");
    fuego.className = "fuego";

    // Posición y retraso aleatorios. Puedes ajustar los límites.
    fuego.style.setProperty("--x", `${8 + Math.random() * 84}%`);
    fuego.style.setProperty("--y", `${6 + Math.random() * 50}%`);
    fuego.style.setProperty("--retraso", `${indice * 0.7 + Math.random() * 1.2}s`);

    contenedor.append(fuego);
  }
}

/* -------------------- Las 12 uvas -------------------- */
function crearUvas() {
  const contenedor = $("#uvas");

  // Se crean 12 elementos: una uva por cada mes del año.
  for (let indice = 1; indice <= 12; indice++) {
    const uva = document.createElement("span");
    uva.className = "uva";
    uva.title = `Uva ${indice} de 12`;
    uva.setAttribute("aria-label", `Uva ${indice} de 12`);
    contenedor.append(uva);
  }
}

/* -------------------- Cuenta regresiva -------------------- */
function iniciarCuentaRegresiva() {
  const numero = $("#contador-numero");
  const texto = $("#contador-texto");
  let segundos = CONFIG_ANIO_NUEVO.segundos;

  numero.textContent = segundos;

  const reloj = setInterval(() => {
    segundos -= 1;

    if (segundos > 0) {
      numero.textContent = segundos;
      return;
    }

    clearInterval(reloj);
    numero.textContent = "¡YA!";
    texto.textContent = "Feliz Año Nuevo";
  }, 1000);
}

/* -------------------- Botón de brindar -------------------- */
function activarBotonBrindar() {
  const boton = $("#boton-brindar");

  boton.addEventListener("click", () => {
    // Cambia el texto temporalmente y vuelve al original.
    const textoOriginal = boton.textContent;
    boton.textContent = "¡Por nosotros! 🥂";

    setTimeout(() => {
      boton.textContent = textoOriginal;
    }, 1800);
  });
}

/* -------------------- Inicio del diseño -------------------- */
function iniciarDiseno() {
  crearBanderin();
  crearFuegos();
  crearUvas();
  iniciarCuentaRegresiva();
  activarBotonBrindar();

  // Esta línea permite comprobar desde consola si la fecha actual está activa.
  console.info(
    "Año Nuevo activo:",
    estaActivoAnoNuevo(),
    "(rango: 29 diciembre - 15 enero)"
  );
}

// Espera a que todo el HTML esté cargado antes de ejecutar el diseño.
document.addEventListener("DOMContentLoaded", iniciarDiseno);
