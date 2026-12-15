(() => {
  "use strict";

  // ===================================
  // INICIO - Siempre arriba de la página
  // ===================================
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.addEventListener("load", () => {
    if (!location.hash) window.scrollTo(0, 0);
  });

  document.addEventListener("DOMContentLoaded", () => {
    const $ = (id) => document.getElementById(id);

    // ===================================
// MÚSICA - Vinilo (Declarado primero para usarlo al abrir el sobre)
// ===================================
const audio = $("audioBoda");
const vinilo = $("vinilo");
const control = $("controlMusica");
const error = $("errorMusica");

const reproducirMusica = async () => {
  if (!audio || !audio.paused) return;
  try {
    if (error) error.textContent = "";
    audio.muted = false;
    audio.volume = 1;
    await audio.play();
  } catch (e) {
    if (error) error.textContent = "No se pudo reproducir. Revisa el archivo musica/cancion.mp3.";
    console.error("Audio:", e);
  }
};

if (audio && vinilo && control) {
  const sync = () => {
    const on = !audio.paused;
    vinilo.classList.toggle("reproduciendo", on);
    vinilo.setAttribute("aria-pressed", String(on));
    control.textContent = on ? "❚❚ Pausar música" : "▶ Reproducir";
  };

  const toggleAudio = () => {
    if (!audio.paused) {
      audio.pause();
    } else {
      reproducirMusica();
    }
  };

  vinilo.addEventListener("click", toggleAudio);
  control.addEventListener("click", toggleAudio);
  audio.addEventListener("play", sync);
  audio.addEventListener("pause", sync);
  audio.addEventListener("error", () => {
    if (error) error.textContent = "Canción no disponible. Comprueba la ruta y el formato MP3.";
    sync();
  });
}

// ===================================
// SOBRE ANIMADO + VUELO SECUENCIAL + SCROLL AL VINILO
// ===================================
const sobre = $("sobre");
const fotos = document.querySelectorAll(".fotos-sobre img");
const instruccionSobre = document.querySelector(".instruccion");
let secuenciaEjecutada = false;

// Bloquear scroll y gestos táctiles al inicio
const bloquearScroll = (e) => e.preventDefault();

if (sobre) {
  window.scrollTo(0, 0); // Asegura que inicie arriba en el sobre
  document.body.classList.add("bloqueado");
  window.addEventListener("wheel", bloquearScroll, { passive: false });
  window.addEventListener("touchmove", bloquearScroll, { passive: false });
}

const desbloquearScroll = () => {
  document.body.classList.remove("bloqueado");
  window.removeEventListener("wheel", bloquearScroll);
  window.removeEventListener("touchmove", bloquearScroll);
};

// Creamos dinámicamente el escenario donde vuelan las fotos al frente
const overlayVuelo = document.createElement("div");
overlayVuelo.className = "vuelo-fotos-overlay";
document.body.appendChild(overlayVuelo);

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const iniciarVueloSecuencial = async () => {
  if (!fotos.length) {
    desbloquearScroll();
    return;
  }

  // Espera a que el sobre se abra y asomen las fotos
  await esperar(550);
  overlayVuelo.classList.add("activo");

  for (let i = 0; i < fotos.length; i++) {
    const imgClon = document.createElement("img");
    imgClon.src = fotos[i].src;
    imgClon.alt = fotos[i].alt || `Recuerdo ${i + 1}`;
    imgClon.className = "foto-voladora";
    overlayVuelo.appendChild(imgClon);

    void imgClon.offsetWidth;
    imgClon.classList.add("al-frente");

    await esperar(1700);

    imgClon.classList.remove("al-frente");
    imgClon.classList.add("saliendo");

    await esperar(450);
    imgClon.remove();
  }

  // Termina la secuencia: oculta el fondo oscuro y desbloquea la pantalla
  overlayVuelo.classList.remove("activo");
  desbloquearScroll();

  if (instruccionSobre) {
    instruccionSobre.textContent = "Desliza hacia abajo para ver los detalles ↓";
  }

    // Pequeña pausa y baja suave directo hacia el reproductor del vinilo
  await esperar(450);
  const bloqueVinilo = document.querySelector(".reproductor") || vinilo;
  if (bloqueVinilo) {
    bloqueVinilo.scrollIntoView({ behavior: "smooth", block: "center" });
  }
};

if (sobre) {
  sobre.addEventListener("click", () => {
    const abierto = sobre.classList.toggle("abierto");
    sobre.setAttribute("aria-expanded", String(abierto));
    sobre.setAttribute("aria-label", abierto ? "Cerrar sobre" : "Abrir sobre");

    if (abierto && !secuenciaEjecutada) {
      secuenciaEjecutada = true;
      reproducirMusica();
      iniciarVueloSecuencial();
    }
  });
}


// ===================================
// VISOR MANUAL DE FOTOS DEL SOBRE (Por si desean volver a ver alguna)
// ===================================
const visor = $("visor-foto");
const fotoAmpliada = $("foto-ampliada");
const btnCerrar = $("cerrar-visor");

const cerrarVisor = () => {
  if (!visor) return;
  visor.classList.remove("activo");
  visor.setAttribute("aria-hidden", "true");
};

if (visor && fotoAmpliada && btnCerrar) {
  fotos.forEach((foto) => {
    foto.addEventListener("click", (e) => {
      if (!sobre || !sobre.classList.contains("abierto")) return;
      e.stopPropagation();
      fotoAmpliada.src = foto.src;
      fotoAmpliada.alt = foto.alt || "Foto ampliada";
      visor.classList.add("activo");
      visor.setAttribute("aria-hidden", "false");
    });
  });

  btnCerrar.addEventListener("click", cerrarVisor);
  visor.addEventListener("click", (e) => {
    if (e.target === visor) cerrarVisor();
  });
}


    // ===================================
    // SCROLL ANIMATIONS - Reveal
    // ===================================
    const reveals = document.querySelectorAll(".reveal");
    if (
      !("IntersectionObserver" in window) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      reveals.forEach((el) => el.classList.add("visible"));
    } else {
      const observer = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("visible");
              observer.unobserve(e.target);
            }
          }),
        { threshold: 0.08 }
      );
      reveals.forEach((el) => observer.observe(el));
    }

    // ===================================
    // COUNTDOWN - Boda 4 abril 2027, 3pm
    // ===================================
    const boda = new Date("2027-04-04T15:30:00-06:00").getTime();
    function cuenta() {
      const diff = Math.max(0, boda - Date.now());
      const values = [
        Math.floor(diff / 86400000),
        Math.floor((diff % 86400000) / 3600000),
        Math.floor((diff % 3600000) / 60000),
        Math.floor((diff % 60000) / 1000),
      ];
      ["dias", "horas", "minutos", "segundos"].forEach((id, i) => {
        const el = $(id);
        if (el) el.textContent = String(values[i]).padStart(2, "0");
      });
      if (!diff) clearInterval(timer);
    }
    const timer = setInterval(cuenta, 1000);
    cuenta();

    // ===================================
    // MODAL INSPIRACIÓN - Carrusel de vestimenta
    // ===================================
    const modal = $("modalInspiracion");
    const imgs = [
      "images/inspiracion1.jpg",
      "images/inspiracion2.jpg",
      "images/inspiracion3.jpg",
      "images/inspiracion4.jpg",
    ];
    let idx = 0;
    function renderSlide() {
      const imgEl = $("imagenInspiracion");
      const indEl = $("indicadorInspiracion");
      if (!imgEl || !indEl) return;
      imgEl.src = imgs[idx];
      imgEl.alt = `Inspiración de vestimenta ${idx + 1}`;
      indEl.textContent = `${idx + 1} / ${imgs.length}`;
    }
    const abrirInspiracion = $("abrirInspiracion");
    const cerrarInspiracion = $("cerrarInspiracion");
    const anteriorInspiracion = $("anteriorInspiracion");
    const siguienteInspiracion = $("siguienteInspiracion");

    if (modal && abrirInspiracion) {
      abrirInspiracion.addEventListener("click", () => {
        renderSlide();
        modal.showModal();
      });
    }
    if (modal && cerrarInspiracion) cerrarInspiracion.addEventListener("click", () => modal.close());
    if (anteriorInspiracion) {
      anteriorInspiracion.addEventListener("click", () => {
        idx = (idx - 1 + imgs.length) % imgs.length;
        renderSlide();
      });
    }
    if (siguienteInspiracion) {
      siguienteInspiracion.addEventListener("click", () => {
        idx = (idx + 1) % imgs.length;
        renderSlide();
      });
    }
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.close();
      });
    }

    // ===================================
    // MESA DE REGALOS - Copiar tarjeta
    // ===================================
    const numero = $("numeroTarjeta");
    const copiar = $("copiarTarjeta");
    if (numero && copiar) {
      const tarjeta = numero.textContent.trim();
      if (tarjeta !== "AGREGA_AQUI_TU_NUMERO" && tarjeta.length > 0) copiar.disabled = false;
      copiar.addEventListener("click", async () => {
        const mensaje = $("mensajeCopia");
        try {
          await navigator.clipboard.writeText(numero.textContent.trim());
          if (mensaje) mensaje.textContent = "Número copiado";
        } catch (e) {
          if (mensaje) mensaje.textContent = "Selecciona y copia el número manualmente.";
        }
      });
    }

    // Links de Liverpool / Amazon sin href real no deben saltar
    ["linkLiverpool", "linkAmazon"].forEach((id) => {
      const a = $(id);
      if (a && a.getAttribute("href") === "#") {
        a.addEventListener("click", (e) => e.preventDefault());
      }
    });

    // ===================================
    // MODAL HOSPEDAJE
    // ===================================
    const modalHospedaje = $("modalHospedaje");
    const abrirHospedaje = $("abrirHospedaje");
    const cerrarHospedaje = $("cerrarHospedaje");

    if (modalHospedaje && abrirHospedaje && cerrarHospedaje) {
      abrirHospedaje.addEventListener("click", () => modalHospedaje.showModal());
      cerrarHospedaje.addEventListener("click", () => modalHospedaje.close());
      // Cierra si tocan fuera de la tarjeta
      modalHospedaje.addEventListener("click", (e) => {
        if (e.target === modalHospedaje) modalHospedaje.close();
      });
    }

    // ===================================
    // AGENDAR EN CALENDARIO (1 SOLO EVENTO + 3 ALERTAS)
    // ===================================
    const bloqueCalendario = $("bloqueCalendario");
    const btnGoogleCalendar = $("btnGoogleCalendar");
    const btnAppleCalendar = $("btnAppleCalendar");
    const confirmarBtn = $("confirmarBtn");
    const noAsistireBtn = $("noAsistireBtn");
    const estadoConfirmacion = $("estadoConfirmacion");

    // Evento único: Domingo 4 de abril de 2027, 3:00 p. m. a 11:00 p. m. (Hora Centro México UTC-6)
    const eventoBoda = {
      titulo: "Boda de Sarai & Gerardo",
      inicioUTC: "20270404T210000Z",
      finUTC: "20270405T050000Z",
      lugar: "Quinta Real Garden, Cuernavaca, Morelos",
      descripcion:
        "¡Nos casamos! Te esperamos a las 3:00 p. m. en Quinta Real Garden.\n\nRecordatorios:\n- 1 mes antes: Mesa de regalos en Liverpool (Evento 60048985) y Amazon.\n- 1 semana antes: Prepara tu outfit formal (reservando blanco y azul petróleo/rey medio).\n\nUbicación: https://goo.gl",
    };

    // 1. Enlace directo para Google Calendar (Web / Android)
    if (btnGoogleCalendar) {
      const urlGoogle = new URL("https://google.com");
      urlGoogle.searchParams.set("action", "TEMPLATE");
      urlGoogle.searchParams.set("text", eventoBoda.titulo);
      urlGoogle.searchParams.set("dates", `${eventoBoda.inicioUTC}/${eventoBoda.finUTC}`);
      urlGoogle.searchParams.set("details", eventoBoda.descripcion.replace(/\\n/g, "\n"));
      urlGoogle.searchParams.set("location", eventoBoda.lugar);
      btnGoogleCalendar.href = urlGoogle.toString();
    }

    // 2. Archivo .ics (1 solo evento con 3 notificaciones programadas)
    if (btnAppleCalendar) {
      btnAppleCalendar.addEventListener("click", () => {
        const contenidoICS = [
          "BEGIN:VCALENDAR",
          "VERSION:2.0",
          "PRODID:-//Sarai y Gerardo//Invitacion Boda//ES",
          "CALSCALE:GREGORIAN",
          "BEGIN:VEVENT",
          "UID:boda-sarai-gerardo-2027@invitacion.mx",
          `DTSTAMP:${eventoBoda.inicioUTC}`,
          `DTSTART:${eventoBoda.inicioUTC}`,
          `DTEND:${eventoBoda.finUTC}`,
          `SUMMARY:${eventoBoda.titulo}`,
          `LOCATION:${eventoBoda.lugar}`,
          `DESCRIPTION:${eventoBoda.descripcion}`,
          // Alerta 1: 30 días (1 mes) antes -> Comprar regalo
          "BEGIN:VALARM",
          "TRIGGER:-P30D",
          "ACTION:DISPLAY",
          "DESCRIPTION:¡Falta 1 mes para la boda de Sarai & Gerardo! Es buen momento para ver su mesa de regalos.",
          "END:VALARM",
          // Alerta 2: 7 días (1 semana) antes -> Estar listos
          "BEGIN:VALARM",
          "TRIGGER:-P7D",
          "ACTION:DISPLAY",
          "DESCRIPTION:¡Falta solo 1 semana para la boda de Sarai & Gerardo! Prepara tu outfit y detalles.",
          "END:VALARM",
          // Alerta 3: 2 horas antes -> El gran día
          "BEGIN:VALARM",
          "TRIGGER:-PT2H",
          "ACTION:DISPLAY",
          "DESCRIPTION:¡Hoy es la boda de Sarai & Gerardo! Nos vemos a las 3:00 p. m. en Quinta Real Garden.",
          "END:VALARM",
          "END:VEVENT",
          "END:VCALENDAR",
        ].join("\r\n");

        const blob = new Blob([contenidoICS], { type: "text/calendar;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const enlace = document.createElement("a");
        enlace.href = url;
        enlace.download = "Boda-Sarai-y-Gerardo.ics";
        document.body.appendChild(enlace);
        enlace.click();
        document.body.removeChild(enlace);
        URL.revokeObjectURL(url);
      });
    }

    // 3. Mostrar botones al confirmar asistencia y ocultarlos si cancela
    if (confirmarBtn && bloqueCalendario) {
      confirmarBtn.addEventListener("click", () => {
        bloqueCalendario.hidden = false;
      });
    }
    if (noAsistireBtn && bloqueCalendario) {
      noAsistireBtn.addEventListener("click", () => {
        bloqueCalendario.hidden = true;
      });
    }

    // Detectar confirmación automática al recargar la página
    if (estadoConfirmacion && bloqueCalendario) {
      const observador = new MutationObserver(() => {
        const texto = estadoConfirmacion.textContent.toLowerCase();
        if (
          texto.includes("confirmad") ||
          texto.includes("gracias") ||
          texto.includes("esperamos")
        ) {
          if (!texto.includes("no podrás") && !texto.includes("lamento")) {
            bloqueCalendario.hidden = false;
          }
        }
      });
      observador.observe(estadoConfirmacion, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }

    // ===================================
    // RESTRICCIONES ALIMENTARIAS DINÁMICAS
    // ===================================
    const bloqueAlergias = $("bloqueAlergias");
    const listaInputsAlergias = $("listaInputsAlergias");
    const cantidadAsistentesEl = $("cantidadAsistentes");

    function actualizarCamposAlergias() {
      if (!bloqueAlergias || !listaInputsAlergias || !cantidadAsistentesEl) return;
      const total = parseInt(cantidadAsistentesEl.textContent, 10) || 0;
      if (total <= 0) {
        bloqueAlergias.hidden = true;
        listaInputsAlergias.innerHTML = "";
        return;
      }
      bloqueAlergias.hidden = false;
      // Guarda textos ya escritos para no perderlos al sumar/restar
      const valoresPrevios = Array.from(listaInputsAlergias.querySelectorAll("input")).map(
        (inp) => inp.value
      );
      listaInputsAlergias.innerHTML = "";
      for (let i = 1; i <= total; i++) {
        const grupo = document.createElement("div");
        grupo.className = "item-alergia";
        const label = document.createElement("label");
        label.setAttribute("for", `alergia-asistente-${i}`);
        label.textContent = i === 1 ? "Asistente 1 (Titular):" : `Asistente ${i}:`;
        const input = document.createElement("input");
        input.type = "text";
        input.id = `alergia-asistente-${i}`;
        input.name = `alergia_${i}`;
        input.placeholder = "Ej. Ninguna, vegetariano, alergia a nueces...";
        input.value = valoresPrevios[i - 1] || "";
        grupo.appendChild(label);
        grupo.appendChild(input);
        listaInputsAlergias.appendChild(grupo);
      }
    }

    // Observa cualquier cambio en el número de asistentes
    if (cantidadAsistentesEl) {
      const obsAsistentes = new MutationObserver(actualizarCamposAlergias);
      obsAsistentes.observe(cantidadAsistentesEl, {
        childList: true,
        characterData: true,
        subtree: true,
      });
      // Ejecuta una vez al iniciar - CORREGIDO, antes estaba partido
      actualizarCamposAlergias();
    }

    // Función auxiliar para leer las respuestas al guardar la confirmación en tu BD
    function obtenerRestriccionesAlimentarias() {
      if (!listaInputsAlergias) return "";
      const inputs = Array.from(listaInputsAlergias.querySelectorAll("input"));
      const notas = inputs
        .map((inp, idx) => {
          const val = inp.value.trim();
          return val ? `Asistente ${idx + 1}: ${val}` : null;
        })
        .filter(Boolean);
      return notas.length > 0 ? notas.join(" | ") : "Sin restricciones";
    }
    // Para que no marque la función como no usada si la usas desde otro archivo
    window.obtenerRestriccionesAlimentarias = obtenerRestriccionesAlimentarias;
  });
  
  
  // ===================================
// VISOR UNIVERSAL DE FOTOS (SOBRE + COLLAGE)
// ===================================
const visor = document.getElementById("visor-foto");
const fotoAmpliada = document.getElementById("foto-ampliada");
const btnCerrar = document.getElementById("cerrar-visor");
const sobreBtn = document.getElementById("sobre");

const abrirVisor = (src, alt) => {
  if (!visor || !fotoAmpliada) return;
  fotoAmpliada.src = src;
  fotoAmpliada.alt = alt || "Recuerdo ampliado";
  visor.classList.add("activo");
  visor.setAttribute("aria-hidden", "false");
};

const cerrarVisor = () => {
  if (!visor) return;
  visor.classList.remove("activo");
  visor.setAttribute("aria-hidden", "true");
};

if (visor && fotoAmpliada && btnCerrar) {
  // 1. Fotos dentro del sobre (solo abren si el sobre está abierto)
  document.querySelectorAll(".fotos-sobre img").forEach((foto) => {
    foto.addEventListener("click", (e) => {
      if (sobreBtn && !sobreBtn.classList.contains("abierto")) return;
      e.stopPropagation();
      abrirVisor(foto.src, foto.alt);
    });
  });

  // 2. Fotos del collage de recuerdos
  document.querySelectorAll(".collage-editorial img").forEach((foto) => {
    foto.addEventListener("click", (e) => {
      e.stopPropagation();
      abrirVisor(foto.src, foto.alt);
    });
  });

  // 3. Cerrar con botón tache (✕) o tocando el fondo oscuro
  btnCerrar.addEventListener("click", cerrarVisor);
  visor.addEventListener("click", (e) => {
    if (e.target === visor) cerrarVisor();
  });
}



  
  
})();