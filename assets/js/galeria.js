// ===================================
// GALERÍA DE FOTOGRAFÍAS
//
// Responsabilidades:
//
// 1. Carrusel de inspiración para mujeres.
// 2. Carrusel de inspiración para hombres.
// 3. Visor de fotografías Polaroid.
// 4. Fotografías de la galería adicional.
// 5. Fotografías del sobre abierto.
// 6. Fotografía de cierre.
//
// Conserva los IDs existentes del HTML.
// ===================================

import { $ } from "./ui.js";

export function iniciarGaleria() {

	// ===================================
	// 1. ELEMENTOS DEL MODAL DE INSPIRACIÓN
	// ===================================

	const modalInspiracion =
		$("modalInspiracion");

	const imagenInspiracion =
		$("imagenInspiracion");

	const indicadorInspiracion =
		$("indicadorInspiracion");

	const anteriorInspiracion =
		$("anteriorInspiracion");

	const siguienteInspiracion =
		$("siguienteInspiracion");

	const cerrarInspiracion =
		$("cerrarInspiracion");

	const tituloInspiracion =
		modalInspiracion?.querySelector(
			".subtitulo-seccion"
		);


	// ===================================
	// 2. COLECCIONES DE INSPIRACIÓN
	//
	// Puedes agregar o quitar fotografías.
	// Cada categoría es independiente.
	// ===================================

	const colecciones = {

		mujeres: [

			"images/mujer1.jpg",
			"images/mujer2.jpg",
			"images/mujer3.jpg",
			"images/mujer4.jpg"

		],

		hombres: [

			"images/hombre1.jpg",
			"images/hombre2.jpg",
			"images/hombre3.jpg",
			"images/hombre4.jpg"

		]

	};


	// ===================================
	// 3. ESTADO DEL CARRUSEL
	// ===================================

	let categoriaActual = "mujeres";

	let indiceActual = 0;


	// ===================================
	// 4. MOSTRAR FOTOGRAFÍA ACTUAL
	// ===================================

	function mostrarInspiracion() {

		if (
			!imagenInspiracion ||
			!indicadorInspiracion
		) {
			return;
		}

		const imagenes =
			colecciones[categoriaActual];

		if (!imagenes || imagenes.length === 0) {
			return;
		}

		imagenInspiracion.src =
			imagenes[indiceActual];

		imagenInspiracion.alt =
			`Inspiración para ${categoriaActual}, imagen ${indiceActual + 1}`;

		indicadorInspiracion.textContent =
			`${indiceActual + 1} / ${imagenes.length}`;

	}


	// ===================================
	// 5. ABRIR MODAL DE INSPIRACIÓN
	// ===================================

	function abrirModalInspiracion(categoria) {

		if (!modalInspiracion) {
			return;
		}

		if (!colecciones[categoria]) {
			console.warn(
				"Categoría de inspiración no encontrada:",
				categoria
			);

			return;
		}

		categoriaActual = categoria;

		indiceActual = 0;


		// Cambiar título según la categoría

		if (tituloInspiracion) {

			tituloInspiracion.textContent =
				categoria === "mujeres"
					? "Inspiración para mujeres"
					: "Inspiración para hombres";

		}


		// Mostrar primera fotografía

		mostrarInspiracion();


		// Abrir el modal

		if (!modalInspiracion.open) {

			modalInspiracion.showModal();

		}

	}


	// ===================================
	// 6. BOTONES DE INSPIRACIÓN
	//
	// HTML esperado:
	//
	// data-inspiracion="mujeres"
	// data-inspiracion="hombres"
	// ===================================

	document
		.querySelectorAll("[data-inspiracion]")
		.forEach(boton => {

			boton.addEventListener("click", () => {

				const categoria =
					boton.dataset.inspiracion;

				abrirModalInspiracion(categoria);

			});

		});


	// ===================================
	// 7. FOTOGRAFÍA ANTERIOR
	// ===================================

	if (anteriorInspiracion) {

		anteriorInspiracion.addEventListener(
			"click",
			() => {

				const imagenes =
					colecciones[categoriaActual];

				indiceActual =
					(
						indiceActual -
						1 +
						imagenes.length
					) % imagenes.length;

				mostrarInspiracion();

			}
		);

	}


	// ===================================
	// 8. FOTOGRAFÍA SIGUIENTE
	// ===================================

	if (siguienteInspiracion) {

		siguienteInspiracion.addEventListener(
			"click",
			() => {

				const imagenes =
					colecciones[categoriaActual];

				indiceActual =
					(indiceActual + 1) %
					imagenes.length;

				mostrarInspiracion();

			}
		);

	}


	// ===================================
	// 9. CERRAR MODAL DE INSPIRACIÓN
	// ===================================

	if (cerrarInspiracion) {

		cerrarInspiracion.addEventListener(
			"click",
			() => {

				modalInspiracion?.close();

			}
		);

	}


	// ===================================
	// 10. CERRAR TOCANDO FUERA DEL MODAL
	// ===================================

	if (modalInspiracion) {

		modalInspiracion.addEventListener(
			"click",
			evento => {

				if (
					evento.target ===
					modalInspiracion
				) {

					modalInspiracion.close();

				}

			}
		);

	}


	// ===================================
	// 11. VISOR UNIVERSAL DE FOTOGRAFÍAS
	//
	// Funciona con:
	//
	// - Collage Polaroid.
	// - Galería adicional.
	// - Fotografía de cierre.
	// - Fotografías del sobre.
	// ===================================

	const modalFoto =
		$("modalFoto");

	const fotoAmpliada =
		$("fotoAmpliada");

	const cerrarFoto =
		$("cerrarFoto");

	const sobre =
		$("sobre");


	// ===================================
	// 12. ABRIR FOTOGRAFÍA AMPLIADA
	// ===================================

	function abrirFotografia(imagen) {

		if (
			!modalFoto ||
			!fotoAmpliada
		) {
			return;
		}


		// Actualizar fotografía

		fotoAmpliada.src =
			imagen.currentSrc || imagen.src;

		fotoAmpliada.alt =
			imagen.alt || "Fotografía ampliada";


		// Abrir visor

		if (!modalFoto.open) {

			modalFoto.showModal();

		}

	}


	// ===================================
	// 13. REGISTRAR FOTOGRAFÍAS
	//
	// Importante:
	// Las fotografías del sobre solamente
	// pueden abrirse cuando está abierto.
	// ===================================

	const selectorFotografias = [

		".collage-editorial img",

		".galeria-extra img",

		".cierre-foto-marco img",

		".fotos-sobre img"

	].join(", ");


	document
		.querySelectorAll(selectorFotografias)
		.forEach(imagen => {

			imagen.addEventListener(
				"click",
				evento => {

					// ===================================
					// VALIDACIÓN DEL SOBRE
					// ===================================

					const esFotoSobre =
						imagen.closest(".fotos-sobre");

					if (esFotoSobre) {

						const sobreAbierto =
							sobre?.classList.contains(
								"abierto"
							);

						if (!sobreAbierto) {
							return;
						}

					}


					// Evitar propagación del clic

					evento.stopPropagation();


					// Mostrar fotografía

					abrirFotografia(imagen);

				}
			);

		});


	// ===================================
	// 14. CERRAR VISOR DE FOTOGRAFÍAS
	// ===================================

	if (cerrarFoto) {

		cerrarFoto.addEventListener(
			"click",
			() => {

				modalFoto?.close();

			}
		);

	}


	// ===================================
	// 15. CERRAR VISOR TOCANDO EL FONDO
	// ===================================

	if (modalFoto) {

		modalFoto.addEventListener(
			"click",
			evento => {

				if (evento.target === modalFoto) {

					modalFoto.close();

				}

			}
		);

	}


	// ===================================
	// 16. LIMPIAR FOTOGRAFÍA AL CERRAR
	//
	// Evita conservar la fotografía
	// anterior al abrir nuevamente.
	// ===================================

	if (modalFoto && fotoAmpliada) {

		modalFoto.addEventListener(
			"close",
			() => {

				fotoAmpliada.removeAttribute("src");

			}
		);

	}

}