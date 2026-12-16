// Sobre y secuencia de fotos: sin duplicar listeners.
import { $ } from "./ui.js";
export function iniciarSobre(musica) {
	const sobre = $("sobre");
	if (!sobre) return;
	window.scrollTo(0, 0);
	let abierto = false;
	const overlay = document.createElement("div");
	overlay.className = "vuelo-fotos-overlay";
	document.body.append(overlay);
	const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
	const secuencia = async () => {
		overlay.classList.add("activo");
		for (const foto of document.querySelectorAll(".fotos-sobre img")) {
			const clon = foto.cloneNode();
			clon.className = "foto-voladora";
			overlay.append(clon);
			await esperar(80);
			clon.classList.add("al-frente");
			await esperar(1150);
			clon.classList.add("saliendo");
			await esperar(450);
			clon.remove();
		}
		overlay.classList.remove("activo");
		document.body.classList.remove("bloqueado");
		musica.mostrarFlotante();
		document.querySelector(".instruccion").textContent =
			"Desliza para descubrir todos los detalles ↓";
		await esperar(350);
		document
			.querySelector(".reproductor")
			?.scrollIntoView({ behavior: "smooth", block: "center" });
	};
	$("descubrirInvitacion")?.addEventListener("click", (e) => {
		if (!abierto) e.preventDefault();
	});
	sobre.addEventListener("click", () => {
		if (abierto) return;
		abierto = true;
		sobre.classList.add("abierto");
		sobre.setAttribute("aria-expanded", "true");
		musica.play();
		setTimeout(secuencia, 600);
	});
}

/*const sobreBtn = document.getElementById("sobre");
const fotosSobre = document.querySelectorAll(".fotos-sobre img");
const modalFoto = document.getElementById("modalFoto");
const fotoAmpliada = document.getElementById("fotoAmpliada");
const cerrarFoto = document.getElementById("cerrarFoto");

// Al tocar una foto dentro del sobre abierto
fotosSobre.forEach((foto) => {
	foto.addEventListener("click", (e) => {
		// Solo abrir si el sobre ya está abierto
		if (!sobreBtn.classList.contains("abierto")) return;

		// Evita que el clic cierre o dispare el evento del botón #sobre
		e.stopPropagation();

		fotoAmpliada.src = foto.src;
		fotoAmpliada.alt = foto.alt;
		modalFoto.showModal();
	});
});

// Cerrar con el botón ×
cerrarFoto.addEventListener("click", () => {
	modalFoto.close();
});

// Cerrar si el usuario toca fuera de la imagen (en el fondo oscuro del dialog)
modalFoto.addEventListener("click", (e) => {
	if (e.target === modalFoto) {
		modalFoto.close();
	}
});*/


