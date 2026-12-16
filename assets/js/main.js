// Orquestador: cada modulo posee una responsabilidad.
import { iniciarReveals, iniciarCopiar, configurarDialogo, $ } from "./ui.js";
import { iniciarMusica } from "./musica.js";
import { iniciarSobre } from "./sobre.js";
import { iniciarGaleria } from "./galeria.js";
import { iniciarCalendario } from "./calendario.js";
import { iniciarInvitados } from "./invitado.js";
import { FECHA_BODA } from "./config.js";
import { iniciarExperiencia } from "./experiencia.js";
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
// El token se valida antes de mostrar el contenido.
iniciarInvitados();
iniciarReveals();
const musica = iniciarMusica();
iniciarSobre(musica);
iniciarGaleria();
iniciarCalendario();
iniciarCopiar();
configurarDialogo("modalHospedaje", "abrirHospedaje", "cerrarHospedaje");
iniciarExperiencia();
const fecha = new Date(FECHA_BODA).getTime();
const cuenta = () => {
	const d = Math.max(0, fecha - Date.now());
	[
		Math.floor(d / 86400000),
		Math.floor((d % 86400000) / 3600000),
		Math.floor((d % 3600000) / 60000),
		Math.floor((d % 60000) / 1000),
	].forEach(
		(n, i) =>
		($(["dias", "horas", "minutos", "segundos"][i]).textContent = String(n).padStart(
			2,
			"0",
		)),
	);
};
cuenta();
setInterval(cuenta, 1000);
