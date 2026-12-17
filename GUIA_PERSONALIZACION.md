# Guía de personalización: Sahian y Gerardo

## Responsabilidades CSS
- `01-variables.css`: colores y controles centrales de dimensiones y velocidad.
- `02-base.css`: estructura, bloqueo y revelado.
- `03-tipografia.css`: fuentes y estilos tipográficos generales.
- `04-layout.css`: marcos de encaje y botones comunes.
- `05-sobre.css`: sobre, tres fotos y vuelo inicial.
- `06-componentes.css`: reproductor y vinilo.
- `07-modales.css`: ventanas, carrusel y hoteles.
- `09-premium.css`: reglas **agrupadas por sección**, identificadas por `#bienvenida`, `#hospedaje`, etc.
- `08-responsive.css`: reglas móviles. Se carga al final para prevalecer sobre las demás.

## Ajustes rápidos
| Elemento | Dónde modificar | Valor actual |
|---|---|---|
| Sobre más arriba/abajo | `01-variables.css` `--altura-sobre` y `08-responsive.css` `.escena-sobre` | 125px escritorio / 105px móvil; reducir para subir |
| Corazón bienvenida | `09-premium.css` `.adorno-corazon` | hasta 430px |
| Separación bienvenida | `09-premium.css` `#bienvenida` y `.versiculo-bienvenida` | 70px y 20px |
| Invitación en bandeja | `09-premium.css` `.bandeja-invitacion` | left 53%, top 37%, width 29% |
| Velocidad de hoja | `01-variables.css` `--velocidad-hoja` **y** `experiencia.js` `duracion` | 850ms |
| Flores ceremonia | `09-premium.css` `.titulo-con-flores` y variables de tamaño | 320 × 185px |
| Corazón del calendario | `09-premium.css` `.dia-boda::before` | carácter ♡ |
| Decoraciones recuerdos | `09-premium.css` `.recuerdos-flor`, `.recuerdos-mono`, `.recuerdos-perlas` | posiciones absolutas |
| Hexágono | `09-premium.css` `#hospedaje .marco-hexagonal` | 640px, color `--vintage-brown` |
| Cierre | `09-premium.css` `#cierre .cierre-mensaje` | 17–21px |

## Animaciones alternativas (dejar solo una activa)
En `09-premium.css`, busca `@keyframes hojaAparece`.

**Actual: hoja que sale desde abajo**
```css
@keyframes hojaAparece {
  from { opacity:0; transform:translateY(38vh) rotate(-14deg) scale(.3); }
  to { opacity:1; transform:translateY(0) rotate(0) scale(1); }
}
```

**Alternativa A: zoom directo (descomentarlo y comentar el actual)**
```css
/*
@keyframes hojaAparece {
  from { opacity:0; transform:scale(.5); }
  to { opacity:1; transform:scale(1); }
}
*/
```

**Alternativa B: giro de página**
```css
/*
@keyframes hojaAparece {
  from { opacity:0; transform:perspective(800px) rotateY(80deg); }
  to { opacity:1; transform:perspective(800px) rotateY(0); }
}
*/
```

**Alternativa C: sin animación**
```css
/* .hoja-overlay img { animation:none; } */
```

## Recursos que debes conservar/agregar
Este paquete contiene código, **no** tus fotos, fuentes ni audio originales. Mantén las carpetas `images/`, `fonts/`, `musica/`, `videos/` de tu repositorio.

Nuevos archivos esperados:
- `images/invitacion.png`: tarjeta de invitación **con marco integrado** (se muestra sin borde CSS).
- `images/mono.png`: moño decorativo preferiblemente con transparencia.
- `images/hojas-salvia.png`: debe ser **PNG RGBA con transparencia real**. `mix-blend-mode:multiply` no elimina un fondo blanco de verdad.
- `images/mujer1.jpg` ... `mujer4.jpg` y `images/hombre1.jpg` ... `hombre4.jpg`.

## Flujo funcional
1. Google Apps Script valida el token antes de mostrar la invitación.
2. Se abre el sobre y aparecen las tres fotos.
3. `Continua ↓` lleva a `#bienvenida`.
4. Al tocar `images/invitacion.png` se amplía como hoja y se revela `#detallesBoda`.
5. Se desplaza a `#invitado-personalizado`.
6. RSVP conserva el POST a Apps Script y verificación posterior por GET.

## Pruebas recomendadas
- Ejecuta con un servidor local (`npx serve .` o Vite), no con `file://`.
- Verifica con un token de prueba válido; sin token la página se bloquea a propósito.
- Prueba el flujo en 375px, 600px y escritorio.
- Prueba confirmar, declinar, guardar calendario, abrir fotos, reproducir audio y abrir hoteles.
- Si una imagen no aparece, revisa su nombre y mayúsculas exactas en Vercel.

**Nota:** El contorno del hexágono es un borde doble vintage. Para un encaje hexagonal texturizado real sería necesario un recurso específico (PNG/SVG) que siga los seis lados; los archivos de encaje horizontal/vertical actuales no se adaptan automáticamente a diagonales.
