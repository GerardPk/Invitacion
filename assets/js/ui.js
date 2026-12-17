// Utilidades de DOM, modales y aparición progresiva.
export const $ = (id) => document.getElementById(id);
export function configurarDialogo(modal, abrir, cerrar) {
	const d = $(modal);
	$(abrir)?.addEventListener("click", () => d?.showModal());
	$(cerrar)?.addEventListener("click", () => d?.close());
	d?.addEventListener("click", (e) => {
		if (e.target === d) d.close();
	});
}
export function iniciarReveals() {
	const o = new IntersectionObserver(
		(entries) =>
			entries.forEach((e) => {
				if (e.isIntersecting) {
					e.target.classList.add("visible");
					o.unobserve(e.target);
				}
			}),
		{ threshold: 0.08 },
	);
	document.querySelectorAll(".reveal").forEach((e) => o.observe(e));
}
export function iniciarCopiar() {
	$("copiarTarjeta")?.addEventListener("click", async () => {
		try {
			await navigator.clipboard.writeText($("copiarTarjeta").dataset.copy);
			$("mensajeCopia").textContent = "CLABE copiada";
		} catch {
			$("mensajeCopia").textContent = "No fue posible copiar la CLABE";
		}
	});
}
