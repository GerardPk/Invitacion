/* ===================================
   CONFIGURACIÓN
=================================== */

const params = new URLSearchParams(window.location.search);

const token = params.get("token");

const API =
	"https://script.google.com/macros/s/AKfycbw8CREdG0D2joBa_VEoVBoxUPiCAfDgCmpfTBfaGidG_2lAAAyxNzMr4w0SmklwPFIN/exec";

let invitado = null;

let cantidad = 0;

let guardando = false;

let restriccionesGuardadas = [];

/* ===================================
   ELEMENTOS HTML
=================================== */

const el = (id) => document.getElementById(id);

const nombreElemento = el("nombre");

const boletosElemento = el("boletos");

const nombreConfirmacion = el("nombreConfirmacion");

const lugaresDisponibles = el("lugaresDisponibles");

const cantidadElemento = el("cantidadAsistentes");

const estadoElemento = el("estadoConfirmacion");

const botonConfirmar = el("confirmarBtn");

const botonNoAsistire = el("noAsistireBtn");

const botonSumar = el("sumar");

const botonRestar = el("restar");

const bloqueAlergias = el("bloqueAlergias");

const listaInputsAlergias = el("listaInputsAlergias");

const bloqueCalendario = el("bloqueCalendario");

const btnGoogleCalendar = el("btnGoogleCalendar");

const btnAppleCalendar = el("btnAppleCalendar");

/* ===================================
   RESTRICCIONES ALIMENTARIAS
=================================== */

const cantidadAsistentesEl = document.getElementById("cantidadAsistentes");

// Conserva los textos aunque se reduzca
// temporalmente el número de asistentes.
let valoresAlergias = [];

function actualizarCamposAlergias() {
	if (!bloqueAlergias || !listaInputsAlergias || !cantidadAsistentesEl) {
		return;
	}

	const total = parseInt(cantidadAsistentesEl.textContent, 10) || 0;

	// Guardar los valores actuales.
	listaInputsAlergias.querySelectorAll("input").forEach((input, index) => {
		valoresAlergias[index] = input.value;
	});

	if (total <= 0) {
		bloqueAlergias.hidden = true;

		listaInputsAlergias.innerHTML = "";

		return;
	}

	bloqueAlergias.hidden = false;

	listaInputsAlergias.innerHTML = "";

	for (let i = 1; i <= total; i++) {
		const grupo = document.createElement("div");

		grupo.className = "item-alergia";

		const label = document.createElement("label");

		label.htmlFor = `alergia-asistente-${i}`;

		label.textContent = i === 1 ? "Asistente 1 (Titular):" : `Asistente ${i}:`;

		const input = document.createElement("input");

		input.type = "text";

		input.id = `alergia-asistente-${i}`;

		input.name = `alergia_${i}`;

		input.maxLength = 250;

		input.placeholder = "Ej. Ninguna, vegetariano, alergia a nueces...";

		input.value = valoresAlergias[i - 1] || "";

		input.addEventListener("input", () => {
			valoresAlergias[i - 1] = input.value;
		});

		grupo.appendChild(label);

		grupo.appendChild(input);

		listaInputsAlergias.appendChild(grupo);
	}
}

/* ===================================
   OBSERVAR CAMBIOS
=================================== */

if (cantidadAsistentesEl) {
	const obsAsistentes = new MutationObserver(actualizarCamposAlergias);

	obsAsistentes.observe(cantidadAsistentesEl, {
		childList: true,
		characterData: true,
		subtree: true,
	});

	actualizarCamposAlergias();
}

/* ===================================
   OBTENER RESTRICCIONES
=================================== */

function obtenerRestriccionesAlimentarias() {
	if (!listaInputsAlergias || cantidad <= 0) {
		return "";
	}

	const notas = [];

	listaInputsAlergias.querySelectorAll("input").forEach((input, index) => {
		const valor = input.value.trim();

		if (valor) {
			notas.push(`Asistente ${index + 1}: ${valor}`);
		}
	});

	return notas.length ? notas.join(" | ") : "Sin restricciones";
}

/* ===================================
   RECUPERAR RESTRICCIONES
=================================== */

function recuperarRestricciones(texto) {
	restriccionesGuardadas = [];

	if (!texto || texto === "Sin restricciones") {
		return;
	}

	const partes = texto.split(" | ");

	partes.forEach((parte) => {
		const resultado = parte.match(/^Asistente (\d+): (.*)$/);

		if (resultado) {
			const indice = Number(resultado[1]) - 1;

			restriccionesGuardadas[indice] = resultado[2];
		}
	});
}

/* ===================================
   CALENDARIO
=================================== */

const eventoBoda = {
	titulo: "Boda de Sarai & Gerardo",

	inicioUTC: "20270404T210000Z",

	finUTC: "20270405T050000Z",

	lugar: "Quinta Real Garden, Cuernavaca, Morelos",

	descripcion: "¡Nos casamos! Te esperamos a las 3:00 p. m. en Quinta Real Garden.",
};

/* ===================================
   GOOGLE CALENDAR
=================================== */

if (btnGoogleCalendar) {
	const urlGoogle = new URL("https://calendar.google.com/calendar/render");

	urlGoogle.searchParams.set("action", "TEMPLATE");

	urlGoogle.searchParams.set("text", eventoBoda.titulo);

	urlGoogle.searchParams.set("dates", `${eventoBoda.inicioUTC}/${eventoBoda.finUTC}`);

	urlGoogle.searchParams.set("details", eventoBoda.descripcion);

	urlGoogle.searchParams.set("location", eventoBoda.lugar);

	btnGoogleCalendar.href = urlGoogle.toString();
}

/* ===================================
   APPLE CALENDAR
=================================== */

if (btnAppleCalendar) {
	btnAppleCalendar.addEventListener("click", () => {
		const contenidoICS = [
			"BEGIN:VCALENDAR",
			"VERSION:2.0",

			"PRODID:-//Sarai y Gerardo//Boda//ES",

			"CALSCALE:GREGORIAN",

			"BEGIN:VEVENT",

			"UID:boda-sarai-gerardo-2027@invitacion.mx",

			`DTSTAMP:${new Date()
				.toISOString()
				.replace(/[-:]/g, "")
				.replace(/\.\d{3}/, "")}`,

			`DTSTART:${eventoBoda.inicioUTC}`,

			`DTEND:${eventoBoda.finUTC}`,

			`SUMMARY:${eventoBoda.titulo}`,

			`LOCATION:${eventoBoda.lugar}`,

			`DESCRIPTION:${eventoBoda.descripcion}`,

			"BEGIN:VALARM",
			"TRIGGER:-P30D",
			"ACTION:DISPLAY",
			"DESCRIPTION:Falta un mes para la boda",
			"END:VALARM",

			"BEGIN:VALARM",
			"TRIGGER:-P7D",
			"ACTION:DISPLAY",
			"DESCRIPTION:Falta una semana para la boda",
			"END:VALARM",

			"BEGIN:VALARM",
			"TRIGGER:-PT2H",
			"ACTION:DISPLAY",
			"DESCRIPTION:Hoy es la boda",
			"END:VALARM",

			"END:VEVENT",

			"END:VCALENDAR",
		].join("\r\n");

		const blob = new Blob([contenidoICS], {
			type: "text/calendar;charset=utf-8",
		});

		const url = URL.createObjectURL(blob);

		const enlace = document.createElement("a");

		enlace.href = url;

		enlace.download = "Boda-Sarai-Gerardo.ics";

		document.body.appendChild(enlace);

		enlace.click();

		enlace.remove();

		setTimeout(() => {
			URL.revokeObjectURL(url);
		}, 1000);
	});
}

/* ===================================
   CONSULTAR GOOGLE SHEETS
=================================== */

async function consultarInvitado() {
	const url = new URL(API);

	url.searchParams.set("token", token);

	url.searchParams.set("_", Date.now());

	const response = await fetch(url.toString(), {
		cache: "no-store",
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
   ACTUALIZAR CONTROLES
=================================== */

function actualizarControles() {
	const habilitado = !!invitado && invitado.confirmacionAbierta && !guardando;

	botonRestar.disabled = !habilitado || cantidad <= 0;

	botonSumar.disabled = !habilitado || cantidad >= (invitado?.boletos ?? 0);

	botonConfirmar.disabled = !habilitado;

	botonNoAsistire.disabled = !habilitado;

	if (listaInputsAlergias) {
		listaInputsAlergias.querySelectorAll("input").forEach((input) => {
			input.disabled = !habilitado;
		});
	}
}

/* ===================================
   ACTUALIZAR CANTIDAD
=================================== */

function actualizarCantidad() {
	cantidadElemento.textContent = cantidad;

	actualizarCamposAlergias();

	actualizarControles();
}

/* ===================================
   MOSTRAR ERROR
=================================== */

function mostrarError(mensaje) {
	nombreElemento.textContent = mensaje;

	boletosElemento.textContent = "";

	nombreConfirmacion.textContent = mensaje;

	lugaresDisponibles.textContent = "";

	botonConfirmar.disabled = true;

	botonNoAsistire.disabled = true;

	botonSumar.disabled = true;

	botonRestar.disabled = true;

	const contenido = document.getElementById("contenidoInvitacion");
	const bloqueo = document.getElementById("pantallaBloqueo");
	const textoBloqueo = document.getElementById("mensajeBloqueo");

	if (contenido) contenido.remove();
	if (bloqueo) bloqueo.hidden = false;
	if (textoBloqueo) textoBloqueo.textContent = mensaje;
}

/* ===================================
   CARGAR INVITADO
=================================== */

async function cargarInvitado() {
	if (!token) {
		//mostrarError("Enlace de invitación inválido");

		return;
	}

	try {
		const data = await consultarInvitado();

		invitado = data;

		const contenido = document.getElementById("contenidoInvitacion");
		const bloqueo = document.getElementById("pantallaBloqueo");
		if (bloqueo) bloqueo.remove();
		if (contenido) contenido.hidden = false;

		nombreElemento.textContent = data.nombre;

		boletosElemento.textContent = `Hemos reservado ${data.boletos} lugares para ti.`;

		nombreConfirmacion.textContent = data.nombre;

		lugaresDisponibles.textContent = `Lugares disponibles: ${data.boletos}`;

		cantidad = data.confirmado ? data.asistentes : data.boletos;

		recuperarRestricciones(data.alergias);

		actualizarCantidad();

		if (data.confirmado) {
			estadoElemento.textContent =
				data.asistentes === 0
					? "Has indicado que no podrás asistir."
					: `Ya confirmaste ${data.asistentes} persona(s).`;
		}

		if (!data.confirmacionAbierta) {
			estadoElemento.textContent = "El periodo de confirmación ha finalizado.";
		}

		if (bloqueCalendario) {
			bloqueCalendario.hidden = !data.confirmado || data.asistentes <= 0;
		}

		actualizarControles();
	} catch (error) {
		console.error(error);

		//mostrarError("No pudimos cargar tu invitación. Intenta nuevamente.");
	}
}

/* ===================================
   BOTONES DE ASISTENTES
=================================== */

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

/* ===================================
   ENVIAR CONFIRMACIÓN
=================================== */

function enviarConfirmacion(asistentes, alergias) {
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

		input.value = JSON.stringify({
			token,
			asistentes,
			alergias,
		});

		form.appendChild(input);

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

			setTimeout(() => {
				iframe.remove();
			}, 1000);

			if (error) {
				reject(error);
			} else {
				resolve();
			}
		}

		iframe.addEventListener("load", () => finalizar(), { once: true });

		form.submit();
	});
}

/* ===================================
   VERIFICAR CONFIRMACIÓN
=================================== */

async function verificarConfirmacion(asistentes, alergias) {
	for (let intento = 0; intento < 6; intento++) {
		await new Promise((resolve) => {
			setTimeout(resolve, 1000);
		});

		const data = await consultarInvitado();

		const alergiasEsperadas = asistentes === 0 ? "" : alergias || "Sin restricciones";

		if (
			data.confirmado &&
			Number(data.asistentes) === asistentes &&
			String(data.alergias || "") === alergiasEsperadas
		) {
			invitado = data;

			return true;
		}
	}

	return false;
}

/* ===================================
   GUARDAR CONFIRMACIÓN
=================================== */

async function guardar(asistentes) {
	if (!invitado || !invitado.confirmacionAbierta || guardando) {
		return;
	}

	const alergias = asistentes > 0 ? obtenerRestriccionesAlimentarias() : "";

	guardando = true;

	actualizarControles();

	estadoElemento.textContent = "Estamos registrando tu respuesta...";

	botonConfirmar.textContent = "Guardando...";

	try {
		await enviarConfirmacion(asistentes, alergias);

		const guardado = await verificarConfirmacion(asistentes, alergias);

		if (!guardado) {
			throw new Error("No fue posible verificar el guardado");
		}

		cantidad = asistentes;

		estadoElemento.textContent =
			asistentes === 0
				? "Gracias por avisarnos. Lamentaremos no contar con tu presencia. ♡"
				: `¡Gracias! Confirmaste ${asistentes} persona(s).`;

		botonConfirmar.textContent = "♡ Actualizar confirmación";

		if (bloqueCalendario) {
			bloqueCalendario.hidden = asistentes <= 0;
		}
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

/* ===================================
   CONFIRMAR ASISTENCIA
=================================== */

botonConfirmar.addEventListener("click", () => guardar(cantidad));

/* ===================================
   NO ASISTIRÉ
=================================== */

botonNoAsistire.addEventListener("click", () => {
	const respuesta = window.confirm("¿Confirmas que no podrás asistir a nuestra boda?");

	if (respuesta) {
		guardar(0);
	}
});

/* ===================================
   INICIAR
=================================== */

cargarInvitado();
