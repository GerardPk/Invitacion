// ===================================
// SOBRE Y SECUENCIA DE FOTOGRAFÍAS
// ===================================

import { $ } from "./ui.js";

export function iniciarSobre(musica) {

    const sobre = $("sobre");
    const cerrar = $("cerrarAnimacionSobre");

    if (!sobre) return;

    let abierto = false;
    let cancelar = false;
    let ejecutando = false;

    const overlay = document.createElement("div");
    overlay.className = "vuelo-fotos-overlay";

    document.body.appendChild(overlay);

    const esperar = ms =>
        new Promise(resolve => setTimeout(resolve, ms));



    // ===================================
    // FINALIZAR SECUENCIA
    // ===================================
    
    let finalizado = false;
    function finalizar() {
        if (finalizado) return;
        
        finalizado = true;
        
        overlay.classList.remove("activo");
        overlay.replaceChildren();

        if (cerrar) {
            cerrar.hidden = true;
        }

        document.body.classList.remove("bloqueado");

        musica.mostrarFlotante();

        $("instruccionSobre")?.remove();

        ejecutando = false;

        document.querySelector(".reproductor")
            ?.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

    }


    // ===================================
    // ANIMACIÓN DE FOTOGRAFÍAS
    // ===================================

    async function secuencia() {

        if (ejecutando) return;

        ejecutando = true;
        cancelar = false;

        overlay.classList.add("activo");

        if (cerrar) {
            cerrar.hidden = false;
        }

        const fotos =
            document.querySelectorAll(".fotos-sobre img");

        for (const foto of fotos) {

            if (cancelar) break;

            const clon = foto.cloneNode();

            clon.className = "foto-voladora";

            overlay.appendChild(clon);

            if (cancelar) break;

            clon.classList.add("al-frente");

            await esperar(1150);

            if (cancelar) break;

            clon.classList.add("saliendo");

            await esperar(450);

            clon.remove();

        }

        finalizar();

    }


    // ===================================
    // ABRIR SOBRE
    // ===================================

    sobre.addEventListener("click", () => {

        if (abierto) return;

        abierto = true;

        sobre.classList.add("abierto");

        sobre.setAttribute(
            "aria-expanded",
            "true"
        );

        musica.play();

        setTimeout(secuencia, 350);

    });


    // ===================================
    // CERRAR ANIMACIÓN
    // ===================================

    cerrar?.addEventListener("click", () => {

        cancelar = true;

        finalizar();

    });

}
