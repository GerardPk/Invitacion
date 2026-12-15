// Utilidades de interfaz: modales, scroll, animaciones y copiar CLABE.
export const $ = (id) => document.getElementById(id);
export function modal(id) {
	const d = $(id);
	return { abrir: () => d?.showModal(), cerrar: () => d?.close() };
}
export function iniciarReveals() {
	const els = document.querySelectorAll(".reveal");
	if (
		!("IntersectionObserver" in window) ||
		matchMedia("(prefers-reduced-motion: reduce)").matches
	) {
		els.forEach((x) => x.classList.add("visible"));
		return;
	}
	const obs = new IntersectionObserver(
		(entries) =>
			entries.forEach((e) => {
				if (e.isIntersecting) {
					e.target.classList.add("visible");
					obs.unobserve(e.target);
				}
			}),
		{ threshold: 0.08 },
	);
	els.forEach((x) => obs.observe(x));
}
export function configurarDialogo(id, abrir, cerrar) {
	const d = $(id);
	$(abrir)?.addEventListener("click", () => d.showModal());
	$(cerrar)?.addEventListener("click", () => d.close());
	d?.addEventListener("click", (e) => {
		if (e.target === d) d.close();
	});
}
export function iniciarCopiar() {
	const btn = $("copiarTarjeta");
	btn?.addEventListener("click", async () => {
		try {
			await navigator.clipboard.writeText(btn.dataset.copy);
			$("mensajeCopia").textContent = "CLABE copiada correctamente";
		} catch (e) {
			$("mensajeCopia").textContent =
				"No fue posible copiar; selecciona el número manualmente.";
		}
	});
}
