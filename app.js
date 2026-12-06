const displayExpresion = document.getElementById("expresion");
const displayResultado = document.getElementById("resultado");
const panelHistorial = document.getElementById("panel-historial");
const listaHistorial = document.getElementById("lista-historial");
const sciPanel = document.getElementById("sci-panel");
const btnSci = document.getElementById("btn-sci");
const btnTheme = document.getElementById("btn-theme");
const toast = document.getElementById("toast");

let expresionActual = "";
let expresionVisual = "";
let historial = JSON.parse(localStorage.getItem("calc_historial")) || [];

// Cargar tema guardado
if (localStorage.getItem("calc_theme") === "light") {
  document.body.classList.add("light-theme");
  document.getElementById("meta-theme").setAttribute("content", "#f8f9fa");
}

function vibrar() {
  if (navigator.vibrate) navigator.vibrate(25);
}

function mostrarToast(mensaje) {
  toast.textContent = mensaje;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 1500);
}

function actualizarPantalla() {
  displayExpresion.textContent = expresionVisual;
  displayResultado.textContent = expresionVisual === "" ? "0" : expresionVisual;
}

function formatearNumero(num) {
  if (!isFinite(num) || isNaN(num)) return "Error";
  return String(Number(num.toFixed(8)));
}

function calcular() {
  if (expresionActual === "") return;
  try {
    const exprEval = expresionActual.replace(/%/g, "/100");
    const evalResultado = Function('"use strict";return (' + exprEval + ')')();
    const resFormateado = formatearNumero(evalResultado);

    if (resFormateado !== "Error") {
      historial.unshift({ op: expresionVisual, res: resFormateado });
      if (historial.length > 20) historial.pop();
      localStorage.setItem("calc_historial", JSON.stringify(historial));
    }

    displayExpresion.textContent = expresionVisual + " =";
    displayResultado.textContent = resFormateado;
    expresionActual = resFormateado === "Error" ? "" : resFormateado;
    expresionVisual = expresionActual;
  } catch {
    displayResultado.textContent = "Error";
    expresionActual = "";
    expresionVisual = "";
  }
}

function aplicarCientifica(tipo) {
  vibrar();
  const baseVal = expresionActual === "" ? 0 : Number(Function('"use strict";return (' + expresionActual + ')')());
  let res = 0;
  let etiqueta = "";

  switch (tipo) {
    case "sin":
      res = Math.sin((baseVal * Math.PI) / 180);
      etiqueta = `sin(${baseVal}°)`;
      break;
    case "cos":
      res = Math.cos((baseVal * Math.PI) / 180);
      etiqueta = `cos(${baseVal}°)`;
      break;
    case "tan":
      res = Math.tan((baseVal * Math.PI) / 180);
      etiqueta = `tan(${baseVal}°)`;
      break;
    case "sqrt":
      res = Math.sqrt(baseVal);
      etiqueta = `√(${baseVal})`;
      break;
    case "pow2":
      res = Math.pow(baseVal, 2);
      etiqueta = `(${baseVal})²`;
      break;
    case "log":
      res = Math.log10(baseVal);
      etiqueta = `log(${baseVal})`;
      break;
    case "ln":
      res = Math.log(baseVal);
      etiqueta = `ln(${baseVal})`;
      break;
  }

  const resFormateado = formatearNumero(res);
  displayExpresion.textContent = etiqueta + " =";
  displayResultado.textContent = resFormateado;

  if (resFormateado !== "Error") {
    historial.unshift({ op: etiqueta, res: resFormateado });
    localStorage.setItem("calc_historial", JSON.stringify(historial));
    expresionActual = resFormateado;
    expresionVisual = resFormateado;
  } else {
    expresionActual = "";
    expresionVisual = "";
  }
}

document.querySelectorAll(".btn").forEach((boton) => {
  boton.addEventListener("click", () => {
    const sci = boton.dataset.sci;
    if (sci) {
      aplicarCientifica(sci);
      return;
    }

    vibrar();
    const valor = boton.dataset.valor;
    const label = boton.dataset.label || boton.textContent;
    const accion = boton.dataset.accion;

    if (valor !== undefined) {
      expresionActual += valor;
      expresionVisual += valor === "Math.PI" ? "π" : label;
      actualizarPantalla();
    } else if (accion === "limpiar") {
      expresionActual = "";
      expresionVisual = "";
      actualizarPantalla();
    } else if (accion === "borrar") {
      expresionActual = expresionActual.slice(0, -1);
      expresionVisual = expresionVisual.slice(0, -1);
      actualizarPantalla();
    } else if (accion === "calcular") {
      calcular();
    }
  });
});

btnSci.addEventListener("click", () => {
  vibrar();
  sciPanel.classList.toggle("oculto");
  btnSci.classList.toggle("active");
});

btnTheme.addEventListener("click", () => {
  vibrar();
  const isLight = document.body.classList.toggle("light-theme");
  localStorage.setItem("calc_theme", isLight ? "light" : "dark");
  document.getElementById("meta-theme").setAttribute("content", isLight ? "#f8f9fa" : "#121215");
});

// Tocar el número del resultado lo copia al portapapeles
displayResultado.addEventListener("click", () => {
  vibrar();
  const texto = displayResultado.textContent;
  navigator.clipboard.writeText(texto).then(() => {
    mostrarToast("Resultado copiado: " + texto);
  });
});

function renderizarHistorial() {
  listaHistorial.innerHTML = "";
  if (historial.length === 0) {
    listaHistorial.innerHTML = "<li style='color:var(--text-muted); cursor:default;'>Sin operaciones registradas</li>";
    return;
  }
  historial.forEach((item) => {
    const li = document.createElement("li");
    li.innerHTML = `<span class="hist-op">${item.op}</span><span class="hist-res">${item.res}</span>`;
    li.addEventListener("click", () => {
      vibrar();
      expresionActual = item.res;
      expresionVisual = item.res;
      actualizarPantalla();
      panelHistorial.classList.add("oculto");
    });
    listaHistorial.appendChild(li);
  });
}

document.getElementById("btn-historial").addEventListener("click", () => {
  renderizarHistorial();
  panelHistorial.classList.remove("oculto");
});

document.getElementById("btn-cerrar-hist").addEventListener("click", () => {
  panelHistorial.classList.add("oculto");
});

document.getElementById("btn-borrar-hist").addEventListener("click", () => {
  historial = [];
  localStorage.removeItem("calc_historial");
  renderizarHistorial();
  mostrarToast("Historial eliminado");
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}