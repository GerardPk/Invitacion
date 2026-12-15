// Carrusel de inspiración y visor Polaroid.
import { $, configurarDialogo } from "./ui.js";
import { INSPIRACION } from "./config.js";
export function iniciarGaleria() {
	configurarDialogo("modalInspiracion", "abrirInspiracion", "cerrarInspiracion");
	let i = 0;
	const render = () => {
		$("imagenInspiracion").src = INSPIRACION[i];
		$("indicadorInspiracion").textContent = `${i + 1} / ${INSPIRACION.length}`;
	};
	$("anteriorInspiracion").addEventListener("click", () => {
		i = (i + INSPIRACION.length - 1) % INSPIRACION.length;
		render();
	});
	$("siguienteInspiracion").addEventListener("click", () => {
		i = (i + 1) % INSPIRACION.length;
		render();
	});
	const dialog = $("modalFoto");
	document
		.querySelectorAll(
			".collage-editorial img,.galeria-extra img,.cierre-foto-marco img,.fotos-sobre img",
		)
		.forEach((img) =>
			img.addEventListener("click", (e) => {
				if (img.closest(".fotos-sobre") && !$("sobre").classList.contains("abierto"))
					return;
				e.stopPropagation();
				$("fotoAmpliada").src = img.src;
				$("fotoAmpliada").alt = img.alt;
				dialog.showModal();
			}),
		);
	$("cerrarFoto").addEventListener("click", () => dialog.close());
	dialog.addEventListener("click", (e) => {
		if (e.target === dialog) dialog.close();
	});
}
