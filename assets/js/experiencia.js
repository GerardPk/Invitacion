/* ===================================
   EXPERIENCIA DE INVITACIÓN

   Responsabilidad:
   Desbloquear los detalles después
   de que el invitado toque la bandeja.

   No modifica:
   - Sobre
   - Música
   - Google Sheets
   - Confirmaciones
=================================== */

export function iniciarExperiencia() {

    const boton =
        document.getElementById(
            "descubrirDetalles"
        );

    const detalles =
        document.getElementById(
            "detallesBoda"
        );

    if (!boton || !detalles) {
        return;
    }

    let desbloqueado = false;

    boton.addEventListener("click", () => {

        if (desbloqueado) {
            return;
        }

        desbloqueado = true;

        /* Mostrar secciones */

        detalles.hidden = false;

        boton.setAttribute(
            "aria-expanded",
            "true"
        );

        boton.textContent =
            "♡ Nuestra historia continúa";

        /* Esperar a que el navegador
           incorpore las nuevas secciones */

        requestAnimationFrame(() => {

            requestAnimationFrame(() => {

                const primeraSeccion =
                    document.getElementById(
                        "invitado-personalizado"
                    );

                if (primeraSeccion) {

                    detalles.querySelectorAll(".reveal").forEach(elemento => {
                        elemento.classList.add("visible");
                    });

                    primeraSeccion.scrollIntoView({

                        behavior: "smooth",

                        block: "start"

                    });

                }

            });

        });

    });

}