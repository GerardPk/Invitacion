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
})();
