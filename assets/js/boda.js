(() => {
	"use strict";
	if ("scrollRestoration" in history) history.scrollRestoration = "manual";
	window.addEventListener("load", () => {
		if (!location.hash) window.scrollTo(0, 0);
	});
	document.addEventListener("DOMContentLoaded", () => {
		const $ = (id) => document.getElementById(id);
		const sobre = $("sobre");
		sobre.addEventListener("click", () => {
			const abierto = sobre.classList.toggle("abierto");
			sobre.setAttribute("aria-expanded", String(abierto));
			sobre.setAttribute("aria-label", abierto ? "Cerrar sobre" : "Abrir sobre");
		});
		const audio = $("audioBoda"),
			vinilo = $("vinilo"),
			control = $("controlMusica"),
			error = $("errorMusica");
		const sync = () => {
			const on = !audio.paused;
			vinilo.classList.toggle("reproduciendo", on);
			vinilo.setAttribute("aria-pressed", String(on));
			control.textContent = on ? "❚❚ Pausar música" : "▶ Reproducir";
		};
		async function toggleAudio() {
			if (!audio.paused) {
				audio.pause();
				return;
			}
			try {
				error.textContent = "";
				audio.muted = false;
				audio.volume = 1;
				await audio.play();
			} catch (e) {
				error.textContent = "No se pudo reproducir. Revisa el archivo musica/cancion.mp3.";
				console.error("Audio:", e);
			}
		}
		vinilo.addEventListener("click", toggleAudio);
		control.addEventListener("click", toggleAudio);
		audio.addEventListener("play", sync);
		audio.addEventListener("pause", sync);
		audio.addEventListener("error", () => {
			error.textContent = "Canción no disponible. Comprueba la ruta y el formato MP3.";
			sync();
		});
		const reveals = document.querySelectorAll(".reveal");
		if (
			!("IntersectionObserver" in window) ||
			matchMedia("(prefers-reduced-motion: reduce)").matches
		)
			reveals.forEach((el) => el.classList.add("visible"));
		else {
			const observer = new IntersectionObserver(
				(entries) =>
					entries.forEach((e) => {
						if (e.isIntersecting) {
							e.target.classList.add("visible");
							observer.unobserve(e.target);
						}
					}),
				{ threshold: 0.08 },
			);
			reveals.forEach((el) => observer.observe(el));
		}
		const boda = new Date("2027-04-04T15:00:00-06:00").getTime();
		function cuenta() {
			const diff = Math.max(0, boda - Date.now());
			const values = [
				Math.floor(diff / 86400000),
				Math.floor((diff % 86400000) / 3600000),
				Math.floor((diff % 3600000) / 60000),
				Math.floor((diff % 60000) / 1000),
			];
			["dias", "horas", "minutos", "segundos"].forEach(
				(id, i) => ($(id).textContent = String(values[i]).padStart(2, "0")),
			);
			if (!diff) clearInterval(timer);
		}
		const timer = setInterval(cuenta, 1000);
		cuenta();
		const modal = $("modalInspiracion"),
			imgs = [
				"images/inspiracion1.jpg",
				"images/inspiracion2.jpg",
				"images/inspiracion3.jpg",
				"images/inspiracion4.jpg",
			];
		let idx = 0;
		function renderSlide() {
			$("imagenInspiracion").src = imgs[idx];
			$("imagenInspiracion").alt = `Inspiración de vestimenta ${idx + 1}`;
			$("indicadorInspiracion").textContent = `${idx + 1} / ${imgs.length}`;
		}
		$("abrirInspiracion").addEventListener("click", () => {
			renderSlide();
			modal.showModal();
		});
		$("cerrarInspiracion").addEventListener("click", () => modal.close());
		$("anteriorInspiracion").addEventListener("click", () => {
			idx = (idx - 1 + imgs.length) % imgs.length;
			renderSlide();
		});
		$("siguienteInspiracion").addEventListener("click", () => {
			idx = (idx + 1) % imgs.length;
			renderSlide();
		});
		modal.addEventListener("click", (e) => {
			if (e.target === modal) modal.close();
		});
		const numero = $("numeroTarjeta"),
			copiar = $("copiarTarjeta");
		const tarjeta = numero.textContent.trim();
		if (tarjeta !== "AGREGA_AQUI_TU_NUMERO" && tarjeta.length > 0) copiar.disabled = false;
		copiar.addEventListener("click", async () => {
			try {
				await navigator.clipboard.writeText(numero.textContent.trim());
				$("mensajeCopia").textContent = "Número copiado";
			} catch (e) {
				$("mensajeCopia").textContent = "Selecciona y copia el número manualmente.";
			}
		});
		["linkLiverpool", "linkAmazon"].forEach((id) => {
			const a = $(id);
			if (a.getAttribute("href") === "#")
				a.addEventListener("click", (e) => e.preventDefault());
		});
	});

	const modalHospedaje = document.getElementById("modalHospedaje");
	const abrirHospedaje = document.getElementById("abrirHospedaje");
	const cerrarHospedaje = document.getElementById("cerrarHospedaje");

	if (modalHospedaje && abrirHospedaje && cerrarHospedaje) {
		abrirHospedaje.addEventListener("click", () => {
			modalHospedaje.showModal();
		});

		cerrarHospedaje.addEventListener("click", () => {
			modalHospedaje.close();
		});

		// Cierra el modal si tocan fuera de la tarjeta
		modalHospedaje.addEventListener("click", (e) => {
			if (e.target === modalHospedaje) {
				modalHospedaje.close();
			}
		});
	}

	// ===================================
	// AGENDAR EN CALENDARIO + RECORDATORIOS
	// ===================================
	const bloqueCalendario = document.getElementById("bloqueCalendario");
	const btnGoogleCalendar = document.getElementById("btnGoogleCalendar");
	const btnGoogleRegalo = document.getElementById("btnGoogleRegalo");
	const btnGoogleSemana = document.getElementById("btnGoogleSemana");
	const btnAppleCalendar = document.getElementById("btnAppleCalendar");

	const confirmarBtn = document.getElementById("confirmarBtn");
	const noAsistireBtn = document.getElementById("noAsistireBtn");
	const estadoConfirmacion = document.getElementById("estadoConfirmacion");

	// 1. Evento principal: 4 de abril de 2027, 15:00 a 23:00 (Hora Centro México UTC-6)
	const eventoBoda = {
		titulo: "Boda de Sarai & Gerardo",
		inicioUTC: "20270404T210000Z",
		finUTC: "20270405T050000Z",
		lugar: "Quinta Real Garden, Cuernavaca, Morelos",
		descripcion:
			"¡Nos casamos! Te esperamos a las 3:00 p. m. en Quinta Real Garden. Ubicación: https://goo.gl",
	};

	// 2. Recordatorio 1 mes antes: 4 de marzo de 2027, 10:00 a 11:00 a. m.
	const eventoRegalo = {
		titulo: "Recordatorio: Regalo boda Sarai & Gerardo",
		inicioUTC: "20270304T160000Z",
		finUTC: "20270304T170000Z",
		lugar: "Mesa de regalos Liverpool / Amazon",
		descripcion:
			"Falta 1 mes para la boda de Sarai & Gerardo (4 de abril). Revisa su mesa de regalos en Liverpool (Evento 60048985) o Amazon.",
	};

	// 3. Recordatorio 1 semana antes: 28 de marzo de 2027, 10:00 a 11:00 a. m.
	const eventoSemana = {
		titulo: "¡Falta 1 semana! Boda de Sarai & Gerardo",
		inicioUTC: "20270328T160000Z",
		finUTC: "20270328T170000Z",
		lugar: "Quinta Real Garden, Cuernavaca, Morelos",
		descripcion:
			"¡Falta solo 1 semana para celebrar juntos! Recuerda tener listo tu outfit formal (reservando blanco y azul petróleo/rey medio).",
	};

	// Función auxiliar para armar links de Google Calendar
	function crearUrlGoogle(ev) {
		const url = new URL("https://google.com");
		url.searchParams.set("action", "TEMPLATE");
		url.searchParams.set("text", ev.titulo);
		url.searchParams.set("dates", `${ev.inicioUTC}/${ev.finUTC}`);
		url.searchParams.set("details", ev.descripcion);
		url.searchParams.set("location", ev.lugar);
		return url.toString();
	}

	if (btnGoogleCalendar) btnGoogleCalendar.href = crearUrlGoogle(eventoBoda);
	if (btnGoogleRegalo) btnGoogleRegalo.href = crearUrlGoogle(eventoRegalo);
	if (btnGoogleSemana) btnGoogleSemana.href = crearUrlGoogle(eventoSemana);

	// Generar archivo .ics para iOS / Apple Calendar con los 3 eventos + alarmas incluidas
	if (btnAppleCalendar) {
		btnAppleCalendar.addEventListener("click", () => {
			const contenidoICS = [
				"BEGIN:VCALENDAR",
				"VERSION:2.0",
				"PRODID:-//Sarai y Gerardo//Invitacion Boda//ES",
				"CALSCALE:GREGORIAN",

				// Evento 1: La Boda (con alerta 1 día antes y 2 horas antes)
				"BEGIN:VEVENT",
				"UID:boda-sarai-gerardo-2027@invitacion.mx",
				`DTSTAMP:${eventoBoda.inicioUTC}`,
				`DTSTART:${eventoBoda.inicioUTC}`,
				`DTEND:${eventoBoda.finUTC}`,
				`SUMMARY:${eventoBoda.titulo}`,
				`LOCATION:${eventoBoda.lugar}`,
				`DESCRIPTION:${eventoBoda.descripcion}`,
				"BEGIN:VALARM",
				"TRIGGER:-P1D",
				"ACTION:DISPLAY",
				"DESCRIPTION:Mañana es la boda de Sarai & Gerardo",
				"END:VALARM",
				"END:VEVENT",

				// Evento 2: Recordatorio regalo (1 mes antes - 4 marzo 2027)
				"BEGIN:VEVENT",
				"UID:regalo-sarai-gerardo-2027@invitacion.mx",
				`DTSTAMP:${eventoRegalo.inicioUTC}`,
				`DTSTART:${eventoRegalo.inicioUTC}`,
				`DTEND:${eventoRegalo.finUTC}`,
				`SUMMARY:${eventoRegalo.titulo}`,
				`LOCATION:${eventoRegalo.lugar}`,
				`DESCRIPTION:${eventoRegalo.descripcion}`,
				"BEGIN:VALARM",
				"TRIGGER:-PT0M",
				"ACTION:DISPLAY",
				`DESCRIPTION:${eventoRegalo.titulo}`,
				"END:VALARM",
				"END:VEVENT",

				// Evento 3: Recordatorio preparativos (1 semana antes - 28 marzo 2027)
				"BEGIN:VEVENT",
				"UID:semana-sarai-gerardo-2027@invitacion.mx",
				`DTSTAMP:${eventoSemana.inicioUTC}`,
				`DTSTART:${eventoSemana.inicioUTC}`,
				`DTEND:${eventoSemana.finUTC}`,
				`SUMMARY:${eventoSemana.titulo}`,
				`LOCATION:${eventoSemana.lugar}`,
				`DESCRIPTION:${eventoSemana.descripcion}`,
				"BEGIN:VALARM",
				"TRIGGER:-PT0M",
				"ACTION:DISPLAY",
				`DESCRIPTION:${eventoSemana.titulo}`,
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

	// Mostrar bloque al confirmar y ocultarlo si cancela
	if (confirmarBtn && bloqueCalendario) {
		confirmarBtn.addEventListener("click", () => {
			bloqueCalendario.hidden = false;
		});
	}

	if (noAsistireBtn && bloqueCalendario) {
		noAsistireBtn.addEventListener("click", () => {
			bloqueCalendario.hidden = true;
		});
	}

	// Detectar confirmación automática al cargar desde base de datos
	if (estadoConfirmacion && bloqueCalendario) {
		const observador = new MutationObserver(() => {
			const texto = estadoConfirmacion.textContent.toLowerCase();
			if (
				texto.includes("confirmad") ||
				texto.includes("gracias") ||
				texto.includes("esperamos")
			) {
				if (!texto.includes("no podrás") && !texto.includes("lamento")) {
					bloqueCalendario.hidden = false;
				}
			}
		});
		observador.observe(estadoConfirmacion, {
			childList: true,
			characterData: true,
			subtree: true,
		});
	}
})();
