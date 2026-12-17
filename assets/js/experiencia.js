// Desbloqueo de detalles al tomar la invitación de la bandeja.
import { $ } from "./ui.js";
export function iniciarExperiencia() {
	const boton = $("tomarInvitacion"),
		detalles = $("detallesBoda");
	if (!boton || !detalles) return;
	let ocupado = false;
	boton.addEventListener("click", async () => {
		if (ocupado) return;
		ocupado = true;
		const overlay = document.createElement("div");
		overlay.className = "hoja-overlay";
		overlay.setAttribute("role", "dialog");
		overlay.setAttribute("aria-label", "Invitación ampliada");
		const imagen = boton.querySelector("img").cloneNode();
		overlay.append(imagen);
		document.body.append(overlay);
		const duracion = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 850;
		await new Promise((r) => setTimeout(r, duracion + 550));
		detalles.hidden = false;
		$("tomarInvitacion").setAttribute("aria-expanded", "true");
		overlay.remove();
		requestAnimationFrame(() => {
			$("invitado-personalizado").scrollIntoView({ behavior: "smooth", block: "start" });
			ocupado = false;
		});
	});
}
