// Google Calendar y descarga ICS con recordatorios.
import { CALENDARIO } from "./config.js";
import { $ } from "./ui.js";
export function iniciarCalendario() {
	const c = CALENDARIO;
	const url = new URL("https://calendar.google.com/calendar/render");
	for (const [k, v] of Object.entries({
		action: "TEMPLATE",
		text: c.titulo,
		dates: `${c.inicio}/${c.fin}`,
		details: c.descripcion,
		location: c.lugar,
	}))
		url.searchParams.set(k, v);
	$("btnGoogleCalendar").href = url.toString();
	$("btnAppleCalendar").addEventListener("click", () => {
		const escape = (s) =>
			s
				.replace(/\\/g, "\\\\")
				.replace(/\n/g, "\\n")
				.replace(/,/g, "\\,")
				.replace(/;/g, "\\;");
		const now = new Date()
			.toISOString()
			.replace(/[-:]/g, "")
			.replace(/\.\d{3}/, "");
		const lines = [
			"BEGIN:VCALENDAR",
			"VERSION:2.0",
			"PRODID:-//Sahian y Gerardo//Boda//ES",
			"BEGIN:VEVENT",
			"UID:boda-sahian-gerardo-2027@invitacion.local",
			`DTSTAMP:${now}`,
			`DTSTART:${c.inicio}`,
			`DTEND:${c.fin}`,
			`SUMMARY:${escape(c.titulo)}`,
			`LOCATION:${escape(c.lugar)}`,
			`DESCRIPTION:${escape(c.descripcion)}`,
		];
		for (const [trigger, text] of [
			["-P30D", "Falta un mes para la boda"],
			["-P7D", "Falta una semana para la boda"],
			["-PT2H", "Hoy es la boda"],
		])
			lines.push(
				"BEGIN:VALARM",
				`TRIGGER:${trigger}`,
				"ACTION:DISPLAY",
				`DESCRIPTION:${text}`,
				"END:VALARM",
			);
		lines.push("END:VEVENT", "END:VCALENDAR");
		const blobUrl = URL.createObjectURL(
			new Blob([lines.join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" }),
		);
		const a = document.createElement("a");
		a.href = blobUrl;
		a.download = "Boda-Sahian-Gerardo.ics";
		a.click();
		setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
	});
}
