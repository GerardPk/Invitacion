// Validación del token, lectura Google Sheets, RSVP y verificación posterior al POST.
import { API } from "./config.js";
import { $ } from "./ui.js";
export function iniciarInvitados() {
	const token = new URLSearchParams(location.search).get("token");
	let invitado = null,
		cantidad = 0,
		guardando = false,
		valores = [];
	const estado = $("estadoConfirmacion"),
		confirmar = $("confirmarBtn"),
		no = $("noAsistireBtn"),
		sumar = $("sumar"),
		restar = $("restar"),
		lista = $("listaInputsAlergias");
	function controles() {
		const ok = !!invitado && invitado.confirmacionAbierta && !guardando;
		confirmar.disabled = !ok;
		no.disabled = !ok;
		sumar.disabled = !ok || cantidad >= Number(invitado?.boletos || 0);
		restar.disabled = !ok || cantidad <= 0;
		lista.querySelectorAll("input").forEach((x) => (x.disabled = !ok));
	}
	function campos() {
		lista.querySelectorAll("input").forEach((x, i) => (valores[i] = x.value));
		lista.replaceChildren();
		$("bloqueAlergias").hidden = cantidad === 0;
		for (let i = 0; i < cantidad; i++) {
			const d = document.createElement("div"),
				label = document.createElement("label"),
				input = document.createElement("input");
			d.className = "item-alergia";
			label.htmlFor = `alergia-${i}`;
			label.textContent = i === 0 ? "Asistente 1 (Titular):" : `Asistente ${i + 1}:`;
			input.id = label.htmlFor;
			input.type = "text";
			input.maxLength = 250;
			input.placeholder = "Ej. Ninguna, vegetariano, alergia a nueces...";
			input.value = valores[i] || "";
			input.addEventListener("input", () => (valores[i] = input.value));
			d.append(label, input);
			lista.append(d);
		}
	}
	function cantidadUI() {
		$("cantidadAsistentes").textContent = String(cantidad);
		campos();
		controles();
	}
	function alergiasTexto(n) {
		if (!n) return "";
		return (
			Array.from(lista.querySelectorAll("input"))
				.slice(0, n)
				.map((x, i) => (x.value.trim() ? `Asistente ${i + 1}: ${x.value.trim()}` : null))
				.filter(Boolean)
				.join(" | ") || "Sin restricciones"
		);
	}
	function restaurar(s) {
		valores = [];
		if (!s || s === "Sin restricciones") return;
		for (const part of s.split(" | ")) {
			const m = part.match(/^Asistente (\d+): (.*)$/);
			if (m) valores[Number(m[1]) - 1] = m[2];
		}
	}
	async function consulta() {
		const url = new URL(API);
		url.searchParams.set("token", token);
		url.searchParams.set("_", Date.now());
		const r = await fetch(url, { cache: "no-store" });
		if (!r.ok) throw Error("No se pudo consultar Google Sheets");
		const d = await r.json();
		if (d.error) throw Error(d.error);
		return d;
	}
	function errorCarga(msg) {
		$("mensajeBloqueo").textContent = msg;
		$("pantallaBloqueo").hidden = false;
		$("contenidoInvitacion").hidden = true;
		document.body.classList.remove("bloqueado");
	}
	/* ===================================
   CARGAR Y VALIDAR INVITADO

   1. Validar token.
   2. Consultar Google Sheets.
   3. Validar respuesta.
   4. Actualizar interfaz.
   5. Mostrar invitación.
=================================== */

async function cargar() {

    // ===================================
    // 1. VALIDAR TOKEN
    // ===================================

    if (!token) {

        console.error(
            "No se recibió el token en la URL"
        );

        errorCarga(
            "El enlace no incluye un token válido."
        );

        return;
    }


    // ===================================
    // 2. CONSULTAR GOOGLE SHEETS
    // ===================================

    let d;

    try {

        console.log(
            "Consultando información del invitado..."
        );

        d = await consulta();

        console.log(
            "Respuesta de Google Sheets:",
            {
                nombre: d.nombre,
                boletos: d.boletos,
                confirmado: d.confirmado,
                asistentes: d.asistentes
            }
        );

    } catch (error) {

        console.error(
            "ERROR CONSULTANDO GOOGLE SHEETS:",
            error
        );

        errorCarga(
            "No pudimos consultar tu invitación. Intenta nuevamente."
        );

        return;
    }


    // ===================================
    // 3. VALIDAR INFORMACIÓN RECIBIDA
    // ===================================

    if (
        !d ||
        !d.nombre ||
        !Number.isInteger(Number(d.boletos)) ||
        Number(d.boletos) < 0
    ) {

        console.error(
            "Respuesta inválida de Google Sheets:",
            d
        );

        errorCarga(
            "La información de tu invitación está incompleta."
        );

        return;
    }


    // ===================================
    // 4. VALIDAR ELEMENTOS HTML
    // ===================================

    const elementosObligatorios = [

        "nombre",
        "boletos",
        "nombreConfirmacion",
        "lugaresDisponibles",
        "cantidadAsistentes",
        "estadoConfirmacion",
        "bloqueCalendario",
        "contenidoInvitacion",
        "pantallaBloqueo"

    ];

    const elementosFaltantes =
        elementosObligatorios.filter(
            id => !$(id)
        );

    if (elementosFaltantes.length > 0) {

        console.error(
            "ELEMENTOS HTML FALTANTES:",
            elementosFaltantes
        );

        errorCarga(
            "Ocurrió un problema al cargar la invitación."
        );

        return;
    }


    // ===================================
    // 5. PREPARAR INFORMACIÓN
    // ===================================

    invitado = d;

    cantidad = d.confirmado
        ? Number(d.asistentes)
        : Number(d.boletos);

    restaurar(d.alergias);


    // ===================================
    // 6. ACTUALIZAR INFORMACIÓN
    // ===================================

    try {

        $("nombre").textContent =
            d.nombre;

        $("boletos").textContent =
            `${d.boletos} lugar(es) reservado(s).`;

        $("nombreConfirmacion").textContent =
            d.nombre;

        $("lugaresDisponibles").textContent =
            `Lugares disponibles: ${d.boletos}`;


        // Estado de confirmación

        estado.textContent = d.confirmado

            ? cantidad === 0

                ? "Has indicado que no podrás asistir."

                : `Ya confirmaste ${cantidad} persona(s).`

            : "";


        if (!d.confirmacionAbierta) {

            estado.textContent =
                "El periodo de confirmación ha finalizado.";

        }


        // Calendario oculto hasta confirmar

        $("bloqueCalendario").hidden = true;


        // Actualizar asistentes y alergias

        cantidadUI();

    } catch (error) {

        console.error(
            "ERROR ACTUALIZANDO EL HTML:",
            error
        );

        errorCarga(
            "No pudimos mostrar correctamente tu invitación."
        );

        return;
    }


    // ===================================
    // 7. MOSTRAR INVITACIÓN
    // ===================================

    $("pantallaBloqueo").hidden = true;

    $("contenidoInvitacion").hidden = false;

    console.log(
        "INVITACIÓN VALIDADA CORRECTAMENTE"
    );

    requestAnimationFrame(() => {

        window.scrollTo(0, 0);

    });

}
	function enviar(n, alergias) {
		return new Promise((resolve, reject) => {
			const frame = document.createElement("iframe");
			frame.name = "rsvp_" + Date.now();
			frame.hidden = true;
			const form = document.createElement("form");
			form.method = "POST";
			form.action = API;
			form.target = frame.name;
			form.hidden = true;
			const input = document.createElement("input");
			input.name = "payload";
			input.value = JSON.stringify({ token, asistentes: n, alergias });
			form.append(input);
			document.body.append(frame, form);
			let done = false;
			const timer = setTimeout(() => fin(Error("Tiempo de espera agotado")), 15000);
			function fin(err) {
				if (done) return;
				done = true;
				clearTimeout(timer);
				form.remove();
				setTimeout(() => frame.remove(), 1000);
				err ? reject(err) : resolve();
			}
			frame.addEventListener("load", () => fin(), { once: true });
			form.submit();
		});
	}
	async function verificar(n, alergias) {
		const esperado = n === 0 ? "" : alergias || "Sin restricciones";
		for (let i = 0; i < 7; i++) {
			await new Promise((r) => setTimeout(r, 1100));
			const d = await consulta();
			if (
				d.confirmado &&
				Number(d.asistentes) === n &&
				String(d.alergias || "") === esperado
			) {
				invitado = d;
				return true;
			}
		}
		return false;
	}
	async function guardar(n) {
		if (!invitado || !invitado.confirmacionAbierta || guardando) return;
		const alergias = n > 0 ? alergiasTexto(n) : "";
		guardando = true;
		controles();
		estado.textContent = "Guardando tu respuesta...";
		confirmar.textContent = "Guardando...";
		try {
			await enviar(n, alergias);
			if (!(await verificar(n, alergias))) throw Error("No se pudo verificar el guardado");
			cantidad = n;
			restaurar(alergias);
			cantidadUI();
			$("bloqueCalendario").hidden = n <= 0;
			$("calendarioPopup").hidden = n <= 0;
			estado.textContent =
				n === 0 ? "Has indicado que no podrás asistir." : `Ya confirmaste ${n} persona(s).`;
			$("tituloConfirmacion").textContent =
				n === 0 ? "Gracias por avisarnos" : "¡Nos vemos en nuestra boda!";
			$("textoConfirmacion").textContent =
				n === 0
					? "Lamentaremos no contar con tu presencia. Gracias por responder."
					: `Tu asistencia ha quedado registrada: ${n} lugar(es) confirmado(s).`;
			$("modalConfirmacion").showModal();
		} catch (e) {
			console.error(e);
			estado.textContent =
				"No se pudo verificar tu respuesta. Recarga la página para comprobar el estado antes de intentar de nuevo.";
		} finally {
			guardando = false;
			confirmar.textContent = "♡ Actualizar confirmación";
			controles();
		}
	}
	sumar.addEventListener("click", () => {
		if (invitado && !guardando && cantidad < invitado.boletos) {
			cantidad++;
			cantidadUI();
		}
	});
	restar.addEventListener("click", () => {
		if (invitado && !guardando && cantidad > 0) {
			cantidad--;
			cantidadUI();
		}
	});
	confirmar.addEventListener("click", () => guardar(cantidad));
	no.addEventListener("click", () => {
		if (window.confirm("¿Confirmas que no podrás asistir?")) guardar(0);
	});
	$("cerrarConfirmacion").addEventListener("click", () => $("modalConfirmacion").close());
	$("aceptarConfirmacion").addEventListener("click", () => $("modalConfirmacion").close());
	cargar();
}
