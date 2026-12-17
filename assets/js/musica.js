// Control único del audio: sobre, vinilo, botón y control flotante.
import { $ } from "./ui.js";
export function iniciarMusica() {
	const audio = $("audioBoda"),
		flotante = $("musicaFlotante"),
		vinilo = $("vinilo");
	const actualizar = () => {
		const on = !audio.paused;
		vinilo?.classList.toggle("reproduciendo", on);
		flotante?.classList.toggle("reproduciendo", on);
		vinilo?.setAttribute("aria-pressed", String(on));
		flotante?.setAttribute("aria-pressed", String(on));
		if ($("controlMusica")) $("controlMusica").textContent = on ? "❚❚ Pausar" : "▶ Reproducir";
	};
	const play = async () => {
		try {
			await audio.play();
		} catch (e) {
			console.warn("Reproducción bloqueada:", e);
			if ($("errorMusica"))
				$("errorMusica").textContent = "Toca reproducir para escuchar nuestra canción.";
		}
		actualizar();
	};
	const alternar = () => (audio.paused ? play() : audio.pause());
	["vinilo", "controlMusica", "musicaFlotante"].forEach((id) =>
		$(id)?.addEventListener("click", alternar),
	);
	audio.addEventListener("play", actualizar);
	audio.addEventListener("pause", actualizar);
	return {
		play,
		mostrarFlotante: () => {
			flotante.hidden = false;
		},
	};
}
