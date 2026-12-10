// Conserva la API y la confirmacion mediante formulario que ya utilizabas.
const params = new URLSearchParams(window.location.search);
const token = params.get("token");
const API =
  "https://script.google.com/macros/s/AKfycbw8CREdG0D2joBa_VEoVBoxUPiCAfDgCmpfTBfaGidG_2lAAAyxNzMr4w0SmklwPFIN/exec";
let invitado = null,
  cantidad = 0,
  guardando = false;
const el = (id) => document.getElementById(id);
const nombreElemento = el("nombre"),
  boletosElemento = el("boletos"),
  nombreConfirmacion = el("nombreConfirmacion"),
  lugaresDisponibles = el("lugaresDisponibles"),
  cantidadElemento = el("cantidadAsistentes"),
  estadoElemento = el("estadoConfirmacion"),
  botonConfirmar = el("confirmarBtn"),
  botonNoAsistire = el("noAsistireBtn"),
  botonSumar = el("sumar"),
  botonRestar = el("restar");
async function consultarInvitado() {
  const url = new URL(API);
  url.searchParams.set("token", token);
  url.searchParams.set("_", Date.now());
  const response = await fetch(url.toString(), { cache: "no-store" });
  if (!response.ok) throw Error("Error consultando invitado");
  const data = await response.json();
  if (data.error) throw Error(data.error);
  return data;
}
function actualizarControles() {
  const ok = !!invitado && invitado.confirmacionAbierta && !guardando;
  botonRestar.disabled = !ok || cantidad <= 0;
  botonSumar.disabled = !ok || cantidad >= invitado.boletos;
  botonConfirmar.disabled = !ok;
  botonNoAsistire.disabled = !ok;
}
function actualizarCantidad() {
  cantidadElemento.textContent = cantidad;
  actualizarControles();
}
function mostrarError(mensaje) {
  nombreElemento.textContent = mensaje;
  boletosElemento.textContent = "";
  nombreConfirmacion.textContent = mensaje;
  lugaresDisponibles.textContent = "";
  [botonConfirmar, botonNoAsistire, botonSumar, botonRestar].forEach(
    (b) => (b.disabled = true),
  );
}
async function cargarInvitado() {
  if (!token) {
    mostrarError("Enlace de invitación inválido");
    return;
  }
  try {
    const data = await consultarInvitado();
    invitado = data;
    nombreElemento.textContent = data.nombre;
    boletosElemento.textContent = `Hemos reservado ${data.boletos} lugar(es) para ti.`;
    nombreConfirmacion.textContent = data.nombre;
    lugaresDisponibles.textContent = `Lugares disponibles: ${data.boletos}`;
    cantidad = data.confirmado ? data.asistentes : data.boletos;
    actualizarCantidad();
    if (data.confirmado)
      estadoElemento.textContent =
        data.asistentes === 0
          ? "Has indicado que no podrás asistir."
          : `Ya confirmaste ${data.asistentes} persona(s).`;
    if (!data.confirmacionAbierta)
      estadoElemento.textContent = "El periodo de confirmación ha finalizado.";
    actualizarControles();
  } catch (error) {
    console.error(error);
    mostrarError("No pudimos cargar tu invitación. Intenta nuevamente.");
  }
}
botonSumar.addEventListener("click", () => {
  if (invitado && !guardando && cantidad < invitado.boletos) {
    cantidad++;
    actualizarCantidad();
  }
});
botonRestar.addEventListener("click", () => {
  if (invitado && !guardando && cantidad > 0) {
    cantidad--;
    actualizarCantidad();
  }
});
function enviarConfirmacion(asistentes) {
  return new Promise((resolve, reject) => {
    const iframe = document.createElement("iframe");
    iframe.name = "confirmacion_" + Date.now();
    iframe.style.display = "none";
    const form = document.createElement("form");
    form.method = "POST";
    form.action = API;
    form.target = iframe.name;
    form.style.display = "none";
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = "payload";
    input.value = JSON.stringify({ token, asistentes });
    form.append(input);
    document.body.append(iframe, form);
    let done = false;
    const timeout = setTimeout(
      () => finish(Error("Tiempo de espera agotado")),
      15000,
    );
    function finish(err) {
      if (done) return;
      done = true;
      clearTimeout(timeout);
      form.remove();
      setTimeout(() => iframe.remove(), 1000);
      err ? reject(err) : resolve();
    }
    iframe.addEventListener("load", () => finish(), { once: true });
    form.submit();
  });
}
async function verificarConfirmacion(asistentes) {
  for (let i = 0; i < 5; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    const data = await consultarInvitado();
    if (data.confirmado && data.asistentes === asistentes) {
      invitado = data;
      return true;
    }
  }
  return false;
}
async function guardar(asistentes) {
  if (!invitado || !invitado.confirmacionAbierta || guardando) return;
  guardando = true;
  actualizarControles();
  estadoElemento.textContent = "Estamos registrando tu respuesta...";
  botonConfirmar.textContent = "Guardando...";
  try {
    await enviarConfirmacion(asistentes);
    if (!(await verificarConfirmacion(asistentes)))
      throw Error("No se pudo verificar el guardado");
    cantidad = asistentes;
    actualizarCantidad();
    estadoElemento.textContent =
      asistentes === 0
        ? "Gracias por avisarnos. Lamentaremos no contar con tu presencia. ♡"
        : `¡Gracias! Confirmaste ${asistentes} persona(s).`;
    botonConfirmar.textContent = "♡ Actualizar confirmación";
  } catch (error) {
    console.error(error);
    estadoElemento.textContent =
      "No pudimos verificar tu respuesta. Recarga la página para comprobar si se guardó antes de reintentar.";
    botonConfirmar.textContent = "Intentar nuevamente";
  } finally {
    guardando = false;
    actualizarControles();
  }
}
botonConfirmar.addEventListener("click", () => guardar(cantidad));
botonNoAsistire.addEventListener("click", () => {
  if (window.confirm("¿Confirmas que no podrás asistir a nuestra boda?"))
    guardar(0);
});
cargarInvitado();
