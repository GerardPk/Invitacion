// Conserva la API y la confirmacion mediante formulario que ya utilizabas.
const params = new URLSearchParams(window.location.search);
const token = params.get("token");
const API = "https://google.com";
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
	botonRestar = el("restar"),
	bloqueAlergias = el("bloqueAlergias"),
	listaInputsAlergias = el("listaInputsAlergias"),
	bloqueCalendario = el("bloqueCalendario"),
	btnGoogleCalendar = el("btnGoogleCalendar"),
	btnAppleCalendar = el("btnAppleCalendar");

// ===================================
// 1. RESTRICCIONES ALIMENTARIAS DINÁMICAS
// ===================================
function actualizarCamposAlergias() {
	if (!bloqueAlergias || !listaInputsAlergias) return;

	if (cantidad <= 0) {
		bloqueAlergias.hidden = true;
		listaInputsAlergias.innerHTML = "";
		return;
	}

	bloqueAlergias.hidden = false;

	const valoresPrevios = Array.from(listaInputsAlergias.querySelectorAll("input")).map(
		(inp) => inp.value,
	);

	listaInputsAlergias.innerHTML = "";

	for (let i = 1; i <= cantidad; i++) {
		const grupo = document.createElement("div");
		grupo.className = "item-alergia";

		const label = document.createElement("label");
		label.setAttribute("for", `alergia-asistente-${i}`);
		label.textContent = i === 1 ? "Asistente 1 (Titular):" : `Asistente ${i}:`;

		const input = document.createElement("input");
		input.type = "text";
		input.id = `alergia-asistente-${i}`;
		input.name = `alergia_${i}`;
		input.placeholder = "Ej. Ninguna, vegetariano, alergia a nueces...";
		input.value = valoresPrevios[i - 1] || "";

		grupo.appendChild(label);
		grupo.appendChild(input);
		listaInputsAlergias.appendChild(grupo);
	}
}

function obtenerRestriccionesAlimentarias() {
	if (!listaInputsAlergias || cantidad <= 0) return "";
	const inputs = Array.from(listaInputsAlergias.querySelectorAll("input"));
	const notas = inputs
		.map((inp, idx) => {
			const val = inp.value.trim();
			return val ? `Asistente ${idx + 1}: ${val}` : null;
		})
		.filter(Boolean);

	return notas.length > 0 ? notas.join(" | ") : "Sin restricciones";
}

// ===================================
// 2. CONFIGURACIÓN DEL CALENDARIO (1 EVENTO + 3 ALERTAS)
// ===================================
const eventoBoda = {
	titulo: "Boda de Sarai & Gerardo",
	inicioUTC: "20270404T210000Z",
	finUTC: "20270405T050000Z",
	lugar: "Quinta Real Garden, Cuernavaca, Morelos",
	descripcion:
		"¡Nos casamos! Te esperamos a las 3:00 p. m. en Quinta Real Garden.\\n\\nRecordatorios:\\n- 1 mes antes: Mesa de regalos en Liverpool (Evento 60048985) y Amazon.\\n- 1 semana antes: Prepara tu outfit formal (reservando blanco y azul petróleo/rey medio).\\n\\nUbicación: https://goo.gl",
};

if (btnGoogleCalendar) {
	const urlGoogle = new URL("https://google.com");
	urlGoogle.searchParams.set("action", "TEMPLATE");
	urlGoogle.searchParams.set("text", eventoBoda.titulo);
	urlGoogle.searchParams.set("dates", `${eventoBoda.inicioUTC}/${eventoBoda.finUTC}`);
	urlGoogle.searchParams.set("details", eventoBoda.descripcion.replace(/\\n/g, "\n"));
	urlGoogle.searchParams.set("location", eventoBoda.lugar);
	btnGoogleCalendar.href = urlGoogle.toString();
}

if (btnAppleCalendar) {
	btnAppleCalendar.addEventListener("click", () => {
		const contenidoICS = [
			"BEGIN:VCALENDAR",
			"VERSION:2.0",
			"PRODID:-//Sarai y Gerardo//Invitacion Boda//ES",
			"CALSCALE:GREGORIAN",
			"BEGIN:VEVENT",
			"UID:boda-sarai-gerardo-2027@invitacion.mx",
			`DTSTAMP:${eventoBoda.inicioUTC}`,
			`DTSTART:${eventoBoda.inicioUTC}`,
			`DTEND:${eventoBoda.finUTC}`,
			`SUMMARY:${eventoBoda.titulo}`,
			`LOCATION:${eventoBoda.lugar}`,
			`DESCRIPTION:${eventoBoda.descripcion}`,
			"BEGIN:VALARM",
			"TRIGGER:-P30D",
			"ACTION:DISPLAY",
			"DESCRIPTION:¡Falta 1 mes para la boda de Sarai & Gerardo! Es buen momento para ver su mesa de regalos.",
			"END:VALARM",
			"BEGIN:VALARM",
			"TRIGGER:-P7D",
			"ACTION:DISPLAY",
			"DESCRIPTION:¡Falta solo 1 semana para la boda de Sarai & Gerardo! Prepara tu outfit y detalles.",
			"END:VALARM",
			"BEGIN:VALARM",
			"TRIGGER:-PT2H",
			"ACTION:DISPLAY",
			"DESCRIPTION:¡Hoy es la boda de Sarai & Gerardo! Nos vemos a las 3:00 p. m. en Quinta Real Garden.",
			"END:VALARM",
			"END:VEVENT",
			"END:VCALENDAR",
		].join("\r\n");

		const blob = new Blob([contenidoICS], { type: "text/calendar;charset=utf-8" });
		const url = URL.createObjectURL(blob);
		const enlace = document.createElement("a");
		enlace.href = url;
		enlace.download = "Boda-Sarai-y-Gerardo.ics";
		document.body.appendChild(enlace);
		enlace.click();
		document.body.removeChild(enlace);
		URL.revokeObjectURL(url);
	});
}

// ===================================
// 3. CONSULTA Y GUARDADO EN GOOGLE SHEETS
// ===================================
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
	if (listaInputsAlergias) {
		listaInputsAlergias.querySelectorAll("input").forEach((inp) => {
			inp.disabled = !ok;
		});
	}
}

function actualizarCantidad() {
	cantidadElemento.textContent = cantidad;
	actualizarCamposAlergias();
	actualizarControles();
}

function mostrarError(mensaje) {
	nombreElemento.textContent = mensaje;
	boletosElemento.textContent = "";
	nombreConfirmacion.textContent = mensaje;
	lugaresDisponibles.textContent = "";
	[botonConfirmar, botonNoAsistire, botonSumar, botonRestar].forEach((b) => (b.disabled = true));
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

		if (data.confirmado) {
			estadoElemento.textContent =
				data.asistentes === 0
					? "Has indicado que no podrás asistir."
					: `Ya confirmaste ${data.asistentes} persona(s).`;
			if (bloqueCalendario) bloqueCalendario.hidden = data.asistentes <= 0;
		}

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
		input.value = JSON.stringify({ token, asistentes, alergias });
		form.append(input);
		document.body.append(iframe, form);
		let done = false;
		const timeout = setTimeout(() => finish(Error("Tiempo de espera agotado")), 15000);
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
	const alergias = asistentes > 0 ? obtenerRestriccionesAlimentarias() : "";

	guardando = true;
	actualizarControles();
	estadoElemento.textContent = "Estamos registrando tu respuesta...";
	botonConfirmar.textContent = "Guardando...";

	try {
		await enviarConfirmacion(asistentes, alergias);
		if (!(await verificarConfirmacion(asistentes)))
			throw Error("No se pudo verificar el guardado");
		cantidad = asistentes;
		actualizarCantidad();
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
botonConfirmar.addEventListener("click", () => guardar(cantidad));
botonNoAsistire.addEventListener("click", () => {
	if (window.confirm("¿Confirmas que no podrás asistir a nuestra boda?")) guardar(0);
});
cargarInvitado();
