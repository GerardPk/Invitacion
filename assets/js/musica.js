// Un solo elemento audio controla el vinilo grande y el flotante.
import { $ } from "./ui.js";
export function iniciarMusica() {
	const audio = $("audioBoda"),
		vinilo = $("vinilo"),
		btn = $("controlMusica"),
		flotante = $("musicaFlotante");
	if (!audio) return { play: async () => {} };
	const sync = () => {
		const on = !audio.paused;
		vinilo?.classList.toggle("reproduciendo", on);
		flotante?.classList.toggle("reproduciendo", on);
		vinilo?.setAttribute("aria-pressed", String(on));
		flotante?.setAttribute("aria-pressed", String(on));
		btn.textContent = on ? "❚❚ Pausar música" : "▶ Reproducir";
	};
	async function play() {
		try {
			$("errorMusica").textContent = "";
			audio.muted = false;
			await audio.play();
		} catch (e) {
			console.error(e);
			$("errorMusica").textContent = "No se pudo reproducir el audio.";
		}
	}
	function toggle() {
		if (audio.paused) play();
		else audio.pause();
	}
	[vinilo, btn, flotante].forEach((x) => x?.addEventListener("click", toggle));
	["play", "pause", "ended"].forEach((ev) => audio.addEventListener(ev, sync));
	audio.addEventListener("error", () => {
		$("errorMusica").textContent = "No se pudo cargar musica/cancion.mp3";
		sync();
	});
	return {
		play,
		toggle,
		mostrarFlotante: () => {
			flotante.hidden = false;
		},
	};
}
