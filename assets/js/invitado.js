// ================================================
// INVITADOS, GOOGLE SHEETS Y CONFIRMACIÓN
//
// Responsabilidades:
// 1. Validar token.
// 2. Consultar Google Sheets.
// 3. Mostrar información del invitado.
// 4. Controlar cantidad de asistentes.
// 5. Registrar restricciones alimentarias.
// 6. Guardar y verificar confirmación.
// 7. Mostrar popup de confirmación.
//
// REGLAS:
// - Confirmar requiere al menos 1 asistente.
// - El contador inicia en 0 si no ha confirmado.
// - Nunca superar los boletos asignados.
// - "No podré asistir" permite registrar 0.
// ================================================

import { API } from "./config.js";
import { $ } from "./ui.js";

export function iniciarInvitados() {

    // ===================================
    // 1. ESTADO GENERAL
    // ===================================

    const token = new URLSearchParams(
        location.search
    ).get("token");

    let invitado = null;
    let cantidad = 0;
    let guardando = false;
    let valores = [];

    const estado = $("estadoConfirmacion");
    const confirmar = $("confirmarBtn");
    const no = $("noAsistireBtn");
    const sumar = $("sumar");
    const restar = $("restar");
    const lista = $("listaInputsAlergias");

    // ===================================
    // 2. CONTROL DE BOTONES
    // ===================================

    function controles() {

        const ok =
            !!invitado &&
            invitado.confirmacionAbierta === true &&
            !guardando;

        const maximo = Number(
            invitado?.boletos || 0
        );

        // Confirmar solamente con 1 o más
        // personas, sin superar los boletos.

        confirmar.disabled =
            !ok ||
            cantidad < 1 ||
            cantidad > maximo;

        // No asistir no requiere seleccionar
        // personas en el contador.

        no.disabled = !ok;

        // Botón sumar

        sumar.disabled =
            !ok ||
            cantidad >= maximo;

        // Botón restar

        restar.disabled =
            !ok ||
            cantidad <= 0;

        // Deshabilitar alergias durante guardado

        lista.querySelectorAll("input").forEach(
            input => {
                input.disabled = !ok;
            }
        );

    }

    // ===================================
    // 3. CAMPOS DE ALERGIAS
    // ===================================

    function campos() {

        // Conservar los valores actuales.

        lista.querySelectorAll("input").forEach(
            (input, i) => {
                valores[i] = input.value;
            }
        );

        lista.replaceChildren();

        $("bloqueAlergias").hidden =
            cantidad === 0;

        for (let i = 0; i < cantidad; i++) {

            const contenedor =
                document.createElement("div");

            const label =
                document.createElement("label");

            const input =
                document.createElement("input");

            contenedor.className = "item-alergia";

            label.htmlFor = `alergia-${i}`;

            label.textContent =
                i === 0
                    ? "Asistente 1 (Titular):"
                    : `Asistente ${i + 1}:`;

            input.id = label.htmlFor;
            input.type = "text";
            input.maxLength = 250;

            input.placeholder =
                "Ej. Ninguna, vegetariano, alergia a nueces...";

            input.value = valores[i] || "";

            input.addEventListener("input", () => {
                valores[i] = input.value;
            });

            contenedor.append(label, input);
            lista.append(contenedor);

        }

    }

    // ===================================
    // 4. ACTUALIZAR CONTADOR
    // ===================================

    function cantidadUI() {

        $("cantidadAsistentes").textContent =
            String(cantidad);

        campos();
        controles();

    }

    // ===================================
    // 5. OBTENER ALERGIAS
    // ===================================

    function alergiasTexto(n) {

        if (!n) return "";

        return (
            Array.from(
                lista.querySelectorAll("input")
            )
                .slice(0, n)
                .map((input, i) => {

                    const valor = input.value.trim();

                    return valor
                        ? `Asistente ${i + 1}: ${valor}`
                        : null;

                })
                .filter(Boolean)
                .join(" | ") || "Sin restricciones"
        );

    }

    // ===================================
    // 6. RESTAURAR ALERGIAS
    // ===================================

    function restaurar(s) {

        valores = [];

        if (!s || s === "Sin restricciones") {
            return;
        }

        for (const parte of s.split(" | ")) {

            const coincidencia = parte.match(
                /^Asistente (\d+): (.*)$/
            );

            if (coincidencia) {

                valores[
                    Number(coincidencia[1]) - 1
                ] = coincidencia[2];

            }

        }

    }

    // ===================================
    // 7. CONSULTAR GOOGLE SHEETS
    // ===================================

    async function consulta() {

        const url = new URL(API);

        url.searchParams.set("token", token);
        url.searchParams.set("_", Date.now());

        const respuesta = await fetch(
            url,
            { cache: "no-store" }
        );

        if (!respuesta.ok) {

            throw Error(
                `No se pudo consultar Google Sheets. HTTP ${respuesta.status}`
            );

        }

        const datos = await respuesta.json();

        if (datos.error) {
            throw Error(datos.error);
        }

        return datos;

    }

    // ===================================
    // 8. MOSTRAR ERROR DE CARGA
    // ===================================

    function errorCarga(mensaje) {

        $("mensajeBloqueo").textContent =
            mensaje;

        $("pantallaBloqueo").hidden = false;
        $("contenidoInvitacion").hidden = true;

        document.body.classList.remove(
            "bloqueado"
        );

    }

    // ===================================
    // 9. CARGAR Y VALIDAR INVITADO
    // ===================================

    async function cargar() {

        // Validar token

        if (!token) {

            console.error(
                "No se recibió el token en la URL"
            );

            errorCarga("El enlace no incluye un token válido.");

            return;

        }

        // Consultar Google Sheets

        let datos;

        try {

            datos = await consulta();

        } catch (error) {

            console.error(
                "ERROR CONSULTANDO GOOGLE SHEETS:",
                error
            );

            errorCarga("No pudimos consultar tu invitación. Intenta nuevamente.");

            return;

        }

        // ===================================
        // 10. VALIDAR DATOS
        // ===================================

        if (
            !datos ||
            !datos.nombre ||
            !Number.isInteger(Number(datos.boletos)) ||
            Number(datos.boletos) < 0
        ) {

            console.error(
                "Respuesta inválida de Google Sheets:",
                datos
            );

            errorCarga(
                "La información de tu invitación está incompleta."
            );

            return;

        }

        // ===================================
        // 11. VALIDAR ELEMENTOS HTML
        // ===================================

        const elementosObligatorios = [

            "nombre",
            "boletos",
            "nombreConfirmacion",
            "lugaresDisponibles",
            "cantidadAsistentes",
            "estadoConfirmacion",
            "bloqueCalendario",
            "bloqueAlergias",
            "listaInputsAlergias",
            "contenidoInvitacion",
            "pantallaBloqueo"

        ];

        const faltantes =
            elementosObligatorios.filter(
                id => !$(id)
            );

        if (faltantes.length > 0) {

            console.error(
                "ELEMENTOS HTML FALTANTES:",
                faltantes
            );

            errorCarga(
                "Ocurrió un problema al cargar la invitación."
            );

            return;

        }

        // ===================================
        // 12. PREPARAR INFORMACIÓN
        // ===================================

        invitado = datos;

        // Si ya confirmó, recuperar su cantidad.
        // Si no ha confirmado, empezar en cero.

        cantidad = datos.confirmado
            ? Number(datos.asistentes)
            : 0;

        const maximo = Number(datos.boletos);

        cantidad = Number.isFinite(cantidad)
            ? Math.max(
                0,
                Math.min(cantidad, maximo)
            )
            : 0;

        restaurar(datos.alergias);

        // ===================================
        // 13. ACTUALIZAR HTML
        // ===================================

        try {

            $("nombre").textContent =
                datos.nombre;

            $("boletos").textContent =
                `${datos.boletos} lugar(es) reservado(s).`;

            $("nombreConfirmacion").textContent =
                datos.nombre;

            $("lugaresDisponibles").textContent =
                `Lugares disponibles: ${datos.boletos}`;

            // Mostrar estado de confirmación

            estado.textContent = datos.confirmado

                ? cantidad === 0

                    ? "Has indicado que no podrás asistir."

                    : `Ya confirmaste ${cantidad} persona(s).`

                : "";

            // Periodo cerrado

            if (!datos.confirmacionAbierta) {

                estado.textContent =
                    "El periodo de confirmación ha finalizado.";

            }

            // Calendario oculto inicialmente

            $("bloqueCalendario").hidden = true;

            if ($("calendarioPopup")) {
                $("calendarioPopup").hidden = true;
            }

            cantidadUI();

        } catch (error) {

            console.error(
                "ERROR ACTUALIZANDO EL HTML:",
                error
            );

            errorCarga(
                "No pudimos mostrar correctamente tu invitación."
            );

            return;

        }

        // ===================================
        // 14. MOSTRAR INVITACIÓN
        // ===================================

        $("pantallaBloqueo").hidden = true;
        $("contenidoInvitacion").hidden = false;

        console.log(
            "INVITACIÓN VALIDADA CORRECTAMENTE"
        );

        requestAnimationFrame(() => {
            window.scrollTo(0, 0);
        });

    }

    // ===================================
    // 15. ENVIAR CONFIRMACIÓN
    // ===================================

    function enviar(n, alergias) {

        return new Promise((resolve, reject) => {

            const frame =
                document.createElement("iframe");

            frame.name =
                "rsvp_" + Date.now();

            frame.hidden = true;

            const form =
                document.createElement("form");

            form.method = "POST";
            form.action = API;
            form.target = frame.name;
            form.hidden = true;

            const input =
                document.createElement("input");

            input.name = "payload";

            input.value = JSON.stringify({
                token,
                asistentes: n,
                alergias
            });

            form.append(input);

            document.body.append(frame, form);

            let terminado = false;

            const timer = setTimeout(
                () => finalizar(
                    Error("Tiempo de espera agotado")
                ),
                15000
            );

            function finalizar(error) {

                if (terminado) return;

                terminado = true;

                clearTimeout(timer);

                form.remove();

                setTimeout(() => {
                    frame.remove();
                }, 1000);

                error
                    ? reject(error)
                    : resolve();

            }

            frame.addEventListener(
                "load",
                () => finalizar(),
                { once: true }
            );

            form.submit();

        });

    }

    // ===================================
    // 16. VERIFICAR GUARDADO
    // ===================================

    async function verificar(n, alergias) {

        const esperado =
            n === 0
                ? ""
                : alergias || "Sin restricciones";

        for (let i = 0; i < 7; i++) {

            await new Promise(resolve =>
                setTimeout(resolve, 1100)
            );

            const datos = await consulta();

            if (
                datos.confirmado &&
                Number(datos.asistentes) === n &&
                String(datos.alergias || "") === esperado
            ) {

                invitado = datos;

                return true;

            }

        }

        return false;

    }

    // ===================================
    // 17. GUARDAR CONFIRMACIÓN
    // ===================================

    async function guardar(n) {

        if (
            !invitado ||
            invitado.confirmacionAbierta !== true ||
            guardando
        ) {
            return;
        }

        const maximo = Number(
            invitado.boletos
        );

        // Validar cantidad.
        // Cero está permitido para "No podré asistir".

        if (
            !Number.isInteger(n) ||
            n < 0 ||
            n > maximo
        ) {
            return;
        }

        const alergias =
            n > 0
                ? alergiasTexto(n)
                : "";

        guardando = true;

        controles();

        estado.textContent =
            "Guardando tu respuesta...";

        confirmar.textContent =
            "Guardando...";

        try {

            await enviar(n, alergias);

            const verificado =
                await verificar(n, alergias);

            if (!verificado) {

                throw Error(
                    "No se pudo verificar el guardado"
                );

            }

            cantidad = n;

            restaurar(alergias);

            cantidadUI();

            // Calendario únicamente si asistirá

            $("bloqueCalendario").hidden =
                n <= 0;

            $("calendarioPopup").hidden =
                n <= 0;

            // Mensaje de confirmación

            estado.textContent =
                n === 0

                    ? "Has indicado que no podrás asistir."

                    : `Ya confirmaste ${n} persona(s).`;

            $("tituloConfirmacion").textContent =
                n === 0

                    ? "Gracias por avisarnos"

                    : "¡Nos vemos en nuestra boda!";

            $("textoConfirmacion").textContent =
                n === 0

                    ? "Lamentaremos no contar con tu presencia. Gracias por responder."

                    : `Tu asistencia ha quedado registrada: ${n} lugar(es) confirmado(s).`;

            $("modalConfirmacion").showModal();

        } catch (error) {

            console.error(error);

            estado.textContent =
                "No se pudo verificar tu respuesta. Recarga la página para comprobar el estado antes de intentar de nuevo.";

        } finally {

            guardando = false;

            confirmar.textContent =
                "♡ Actualizar confirmación";

            controles();

        }

    }

    // ===================================
    // 18. BOTÓN SUMAR
    // ===================================

    sumar.addEventListener("click", () => {

        if (
            invitado &&
            !guardando &&
            invitado.confirmacionAbierta === true &&
            cantidad < Number(invitado.boletos)
        ) {

            cantidad++;

            cantidadUI();

        }

    });

    // ===================================
    // 19. BOTÓN RESTAR
    // ===================================

    restar.addEventListener("click", () => {

        if (
            invitado &&
            !guardando &&
            invitado.confirmacionAbierta === true &&
            cantidad > 0
        ) {

            cantidad--;

            cantidadUI();

        }

    });

    // ===================================
    // 20. CONFIRMAR ASISTENCIA
    // ===================================

    confirmar.addEventListener("click", () => {

        const maximo = Number(
            invitado?.boletos || 0
        );

        if (
            cantidad < 1 ||
            cantidad > maximo
        ) {
            return;
        }

        guardar(cantidad);

    });

    // ===================================
    // 21. NO PODRÉ ASISTIR
    // ===================================

    no.addEventListener("click", () => {

        if (
            !invitado ||
            invitado.confirmacionAbierta !== true ||
            guardando
        ) {
            return;
        }

        if (
            window.confirm(
                "¿Confirmas que no podrás asistir?"
            )
        ) {

            guardar(0);

        }

    });

    // ===================================
    // 22. CERRAR MODAL
    // ===================================

    $("cerrarConfirmacion").addEventListener(
        "click",
        () => {
            $("modalConfirmacion").close();
        }
    );

    $("aceptarConfirmacion").addEventListener(
        "click",
        () => {
            $("modalConfirmacion").close();
        }
    );

    // ===================================
    // 23. INICIALIZAR
    // ===================================

    cargar();

}