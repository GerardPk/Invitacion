document.addEventListener("DOMContentLoaded", () => {

    /* ============================
       SOBRE
    ============================ */

    const sobre = document.getElementById("sobre");

    sobre.addEventListener("click", () => {

        sobre.classList.toggle("abierto");

        const abierto =
            sobre.classList.contains("abierto");

        sobre.setAttribute(
            "aria-label",
            abierto
                ? "Cerrar invitación"
                : "Abrir invitación"
        );

    });


    /* ============================
       VINILO Y MUSICA
    ============================ */

    const vinilo =
        document.getElementById("vinilo");

    const audio =
        document.getElementById("audioBoda");

    const control =
        document.getElementById("controlMusica");


    function actualizarMusica() {

        const reproduciendo = !audio.paused;

        vinilo.classList.toggle(
            "reproduciendo",
            reproduciendo
        );

        vinilo.setAttribute(
            "aria-pressed",
            String(reproduciendo)
        );

        control.textContent = reproduciendo
            ? "❚❚ Pausar"
            : "▶ Reproducir";

    }


    async function cambiarMusica() {

        if (audio.paused) {

            try {
                await audio.play();
            } catch (error) {
                console.error(
                    "No se pudo reproducir la canción:",
                    error
                );
                control.textContent =
                    "No se pudo reproducir";
            }

        } else {

            audio.pause();

        }

    }


    vinilo.addEventListener(
        "click",
        cambiarMusica
    );

    control.addEventListener(
        "click",
        cambiarMusica
    );

    audio.addEventListener(
        "play",
        actualizarMusica
    );

    audio.addEventListener(
        "pause",
        actualizarMusica
    );

    audio.addEventListener(
        "ended",
        actualizarMusica
    );


    /* ============================
       ANIMACIONES SCROLL
    ============================ */

    const elementos =
        document.querySelectorAll(".reveal");

    if (!("IntersectionObserver" in window)) {

        elementos.forEach(elemento => {
            elemento.classList.add("visible");
        });

    } else {

        const observer =
            new IntersectionObserver(

                (entries) => {

                    entries.forEach(entry => {

                        if (entry.isIntersecting) {

                            entry.target.classList.add(
                                "visible"
                            );

                            observer.unobserve(
                                entry.target
                            );

                        }

                    });

                },

                {
                    threshold: 0.1
                }

            );

        elementos.forEach(elemento => {
            observer.observe(elemento);
        });

    }


    /* ============================
       CUENTA REGRESIVA
    ============================ */

    const fechaBoda =
        new Date("2027-04-04T15:00:00-06:00")
            .getTime();

    const campos = {
        dias: document.getElementById("dias"),
        horas: document.getElementById("horas"),
        minutos: document.getElementById("minutos"),
        segundos: document.getElementById("segundos")
    };


    function actualizarContador() {

        const ahora = Date.now();

        const diferencia =
            Math.max(0, fechaBoda - ahora);

        const dias = Math.floor(
            diferencia / 86400000
        );

        const horas = Math.floor(
            (diferencia % 86400000) / 3600000
        );

        const minutos = Math.floor(
            (diferencia % 3600000) / 60000
        );

        const segundos = Math.floor(
            (diferencia % 60000) / 1000
        );

        campos.dias.textContent =
            String(dias).padStart(2, "0");

        campos.horas.textContent =
            String(horas).padStart(2, "0");

        campos.minutos.textContent =
            String(minutos).padStart(2, "0");

        campos.segundos.textContent =
            String(segundos).padStart(2, "0");

        if (diferencia === 0) {
            clearInterval(intervaloContador);
        }

    }

    const intervaloContador =
        setInterval(actualizarContador, 1000);

    actualizarContador();

});