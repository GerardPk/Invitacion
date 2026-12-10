/* ===================================
   CONFIGURACION
=================================== */

const params = new URLSearchParams(
  window.location.search
);

const token = params.get("token");

const API =
  "https://script.google.com/macros/s/AKfycbw8CREdG0D2joBa_VEoVBoxUPiCAfDgCmpfTBfaGidG_2lAAAyxNzMr4w0SmklwPFIN/exec";

let invitado = null;
let cantidad = 0;
let guardando = false;


/* ===================================
   ELEMENTOS
=================================== */

const nombreElemento =
  document.getElementById("nombre");

const boletosElemento =
  document.getElementById("boletos");

const nombreConfirmacion =
  document.getElementById("nombreConfirmacion");

const lugaresDisponibles =
  document.getElementById("lugaresDisponibles");

const cantidadElemento =
  document.getElementById("cantidadAsistentes");

const estadoElemento =
  document.getElementById("estadoConfirmacion");

const botonConfirmar =
  document.getElementById("confirmarBtn");

const botonNoAsistire =
  document.getElementById("noAsistireBtn");

const botonSumar =
  document.getElementById("sumar");

const botonRestar =
  document.getElementById("restar");


/* ===================================
   CONSULTAR API
=================================== */

async function consultarInvitado() {

  const url = new URL(API);

  url.searchParams.set("token", token);
  url.searchParams.set("_", Date.now());

  const response = await fetch(url.toString(), {
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error("Error consultando invitado");
  }

  const data = await response.json();

  if (data.error) {
    throw new Error(data.error);
  }

  return data;

}


/* ===================================
   CARGAR INVITADO
=================================== */

async function cargarInvitado() {

  if (!token) {

    mostrarError("Enlace de invitación inválido");
    return;

  }

  try {

    const data = await consultarInvitado();

    invitado = data;

    nombreElemento.textContent =
      `¡Hola, ${data.nombre}!`;

    boletosElemento.textContent =
      `Hemos reservado ${data.boletos} lugares para ti.`;

    nombreConfirmacion.textContent =
      data.nombre;

    lugaresDisponibles.textContent =
      `Lugares disponibles: ${data.boletos}`;

    cantidad = data.confirmado
      ? data.asistentes
      : data.boletos;

    actualizarCantidad();

    if (data.confirmado) {

      estadoElemento.textContent =
        data.asistentes === 0
          ? "Has indicado que no podrás asistir."
          : `Ya confirmaste ${data.asistentes} persona(s).`;

    }

    if (!data.confirmacionAbierta) {

      estadoElemento.textContent =
        "El periodo de confirmación ha finalizado.";

    }

    actualizarControles();

  } catch (error) {

    console.error(error);

    mostrarError(
      "No pudimos cargar tu invitación. Intenta nuevamente."
    );

  }

}


/* ===================================
   ACTUALIZAR CONTADOR
=================================== */

function actualizarCantidad() {

  cantidadElemento.textContent = cantidad;

  actualizarControles();

}


function actualizarControles() {

  if (!invitado) return;

  const habilitado =
    invitado.confirmacionAbierta && !guardando;

  botonRestar.disabled =
    !habilitado || cantidad <= 0;

  botonSumar.disabled =
    !habilitado || cantidad >= invitado.boletos;

  botonConfirmar.disabled = !habilitado;

  botonNoAsistire.disabled = !habilitado;

}


/* ===================================
   BOTONES + Y -
=================================== */

botonSumar.addEventListener("click", () => {

  if (!invitado || guardando) return;

  if (cantidad < invitado.boletos) {

    cantidad++;
    actualizarCantidad();

  }

});


botonRestar.addEventListener("click", () => {

  if (!invitado || guardando) return;

  if (cantidad > 0) {

    cantidad--;
    actualizarCantidad();

  }

});


/* ===================================
   ENVIAR CONFIRMACION
=================================== */

function enviarConfirmacion(asistentes) {

  return new Promise((resolve, reject) => {

    const iframe = document.createElement("iframe");

    const nombreFrame =
      "confirmacion_" + Date.now();

    iframe.name = nombreFrame;
    iframe.style.display = "none";

    const form = document.createElement("form");

    form.method = "POST";
    form.action = API;
    form.target = nombreFrame;
    form.style.display = "none";

    const payload = document.createElement("input");

    payload.type = "hidden";
    payload.name = "payload";
    payload.value = JSON.stringify({
      token,
      asistentes
    });

    form.appendChild(payload);

    document.body.appendChild(iframe);
    document.body.appendChild(form);

    let terminado = false;

    const timeout = setTimeout(() => {
      finalizar(new Error("Tiempo de espera agotado"));
    }, 15000);

    function finalizar(error) {

      if (terminado) return;

      terminado = true;
      clearTimeout(timeout);

      form.remove();

      setTimeout(() => iframe.remove(), 1000);

      if (error) reject(error);
      else resolve();

    }

    // No podemos leer la respuesta del iframe
    // porque pertenece a otro origen.
    // Solo detectamos que la navegación terminó.
    iframe.addEventListener("load", () => {

      if (!terminado) {
        finalizar();
      }

    }, { once: true });

    form.submit();

  });

}


/* ===================================
   COMPROBAR GUARDADO
=================================== */

async function verificarConfirmacion(asistentes) {

  for (let intento = 0; intento < 5; intento++) {

    await new Promise(resolve =>
      setTimeout(resolve, 1000)
    );

    const data = await consultarInvitado();

    if (
      data.confirmado &&
      data.asistentes === asistentes
    ) {

      invitado = data;
      return true;

    }

  }

  return false;

}


/* ===================================
   CONFIRMAR
=================================== */

botonConfirmar.addEventListener("click", async () => {

  if (
    !invitado ||
    !invitado.confirmacionAbierta ||
    guardando
  ) return;

  guardando = true;
  actualizarControles();

  botonConfirmar.textContent =
    "Guardando confirmación...";

  estadoElemento.textContent =
    "Estamos registrando tu respuesta.";

  try {

    await enviarConfirmacion(cantidad);

    const guardado =
      await verificarConfirmacion(cantidad);

    if (!guardado) {

      throw new Error(
        "No fue posible verificar la confirmación"
      );

    }

    estadoElemento.textContent =
      cantidad === 0
        ? "Gracias por avisarnos. Lamentaremos no verte."
        : `¡Gracias! Confirmaste ${cantidad} persona(s).`;

    botonConfirmar.textContent =
      "♡ Actualizar confirmación";

  } catch (error) {

    console.error(error);

    estadoElemento.textContent =
      "No pudimos verificar tu respuesta. Recarga la página para comprobar si se guardó antes de intentarlo nuevamente.";

    botonConfirmar.textContent =
      "Intentar nuevamente";

  } finally {

    guardando = false;
    actualizarControles();

  }

});


/* ===================================
   ERRORES
=================================== */

function mostrarError(mensaje) {

  if (nombreElemento) {
    nombreElemento.textContent = mensaje;
  }

  if (boletosElemento) {
    boletosElemento.textContent = "";
  }

  if (nombreConfirmacion) {
    nombreConfirmacion.textContent = mensaje;
  }

  if (lugaresDisponibles) {
    lugaresDisponibles.textContent = "";
  }

  botonConfirmar.disabled = true;
  botonNoAsistire.disabled = true;
  botonSumar.disabled = true;
  botonRestar.disabled = true;

}

/* ===================================
   NO ASISTIRE
=================================== */

botonNoAsistire.addEventListener(
  "click",
  async () => {

    if (
      !invitado ||
      !invitado.confirmacionAbierta ||
      guardando
    ) {
      return;
    }

    const respuesta = window.confirm(
      "¿Confirmas que no podrás asistir a nuestra boda?"
    );

    if (!respuesta) {
      return;
    }

    guardando = true;
    actualizarControles();

    botonNoAsistire.textContent =
      "Guardando respuesta...";

    estadoElemento.textContent =
      "Estamos registrando tu respuesta.";

    try {

      await enviarConfirmacion(0);

      const guardado =
        await verificarConfirmacion(0);

      if (!guardado) {
        throw new Error(
          "No fue posible verificar la respuesta"
        );
      }

      cantidad = 0;
      actualizarCantidad();

      estadoElemento.textContent =
        "Gracias por avisarnos. Lamentaremos no contar con tu presencia. ♡";

    } catch (error) {

      console.error(error);

      estadoElemento.textContent =
        "No pudimos verificar tu respuesta. Recarga la página para comprobar si se guardó.";

    } finally {

      guardando = false;

      botonNoAsistire.textContent =
        "No podré asistir";

      actualizarControles();

    }

  }
);

/* ===================================
   INICIAR
=================================== */

cargarInvitado();