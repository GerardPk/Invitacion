// Carruseles independientes y visor único de fotos. La invitación tiene su propia animación.
import { $ } from "./ui.js";
export function iniciarGaleria() {
	const colecciones = {
		mujeres: [1, 2, 3, 4].map((n) => `images/mujer${n}.jpg`),
		hombres: [1, 2, 3, 4].map((n) => `images/hombre${n}.jpg`),
	};
	let categoria = "mujeres",
		indice = 0;
	const modal = $("modalInspiracion");
	function render() {
		const fotos = colecciones[categoria];
		$("imagenInspiracion").src = fotos[indice];
		$("imagenInspiracion").alt = `Inspiración ${categoria} ${indice + 1}`;
		$("indicadorInspiracion").textContent = `${indice + 1} / ${fotos.length}`;
	}
	document.querySelectorAll("[data-inspiracion]").forEach((b) =>
		b.addEventListener("click", () => {
			categoria = b.dataset.inspiracion;
			indice = 0;
			modal.querySelector("h2").textContent = `Inspiración para ${categoria}`;
			render();
			modal.showModal();
		}),
	);
	$("anteriorInspiracion").addEventListener("click", () => {
		indice = (indice + colecciones[categoria].length - 1) % colecciones[categoria].length;
		render();
	});
	$("siguienteInspiracion").addEventListener("click", () => {
		indice = (indice + 1) % colecciones[categoria].length;
		render();
	});
	$("cerrarInspiracion").addEventListener("click", () => modal.close());
	modal.addEventListener("click", (e) => {
		if (e.target === modal) modal.close();
	});
	const visor = $("modalFoto");
	document
		.querySelectorAll(
			".collage-editorial img,.galeria-extra img,.cierre-foto-marco img,.fotos-sobre img,.bandeja-foto,.bandeja-flor,.bandeja-hojas",
		)
		.forEach((img) =>
			img.addEventListener("click", (e) => {
				if (img.closest(".fotos-sobre") && !$("sobre").classList.contains("abierto"))
					return;
				e.stopPropagation();
				$("fotoAmpliada").src = img.currentSrc || img.src;
				$("fotoAmpliada").alt = img.alt;
				visor.showModal();
			}),
		);
	$("cerrarFoto").addEventListener("click", () => visor.close());
	visor.addEventListener("click", (e) => {
		if (e.target === visor) visor.close();
	});
}
