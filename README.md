# EspiritualIA

Laboratorio de práctica del Acompañamiento Espiritual. Aplicación web de un solo fichero para la asignatura Acompañamiento Espiritual (Acción Pastoral, PUCE TEC).

**Usar la app:** https://fborrasumh.github.io/espiritualia/

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25609965.svg)](https://doi.org/10.5281/zenodo.25609965)

**Idiomas:** español (por defecto), inglés, portugués y euskera; selector en la barra superior (o `?lang=en`, `?lang=pt`, `?lang=eu` en la URL).

## Qué hace

- **Glosario**: 20 términos. El estudiante escribe su definición antes de ver la de la fuente, comprueba qué ideas le faltan y la mejora. Puede añadir términos propios con su referencia. Exporta a Word y CSV.
- **Mapa de conceptos**: une los términos terminados con relaciones escritas por el estudiante. Se mueve con el ratón, el dedo o el teclado.
- **Discernir**: 16 relatos para reconocer consolación, desolación o consuelo aparente y elegir la regla que ayuda; 6 líneas del pensamiento para encontrar el punto en que se tuercen; 16 situaciones para distinguir práctica sana, señal de alerta y necesidad de ayuda profesional.
- **Entrevistas**: 8 personas ficticias que hablan en voz alta, con decisiones que cambian la conversación (se responde diciendo la respuesta o pulsándola) y cuatro indicadores (confianza, libertad, hondura y cuidado). Al final se revisa el recorrido con una alternativa y su fuente.
- **Conversación libre por voz con IA** (opcional, clave propia): se pulsa el micrófono, se habla y, al callar, la persona contesta en voz alta. Hay transcripción y opción de escribir. La IA interpreta a la persona ficticia y después propone una revisión sin nota.
- **Diseño** de la experiencia de acompañamiento, con autoevaluación según la rúbrica del sílabo.
- **Práctica adaptativa**: 18 preguntas, 6 por resultado de aprendizaje, con modelo de Elo, olvido por tiempo, repaso de errores y confianza declarada.
- **Profesorado**: hoja de validación de todos los contenidos, exportación a Moodle XML y GIFT, y analítica de preguntas a partir de ficheros que entrega el alumnado.

## De dónde salen los contenidos

Solo de la bibliografía del sílabo que se pudo consultar en línea. La sección «Fuentes» de la app enumera esas obras y las que no se pudieron consultar, que no se usan. Los textos son una síntesis redactada con IA, con la obra y la página o el párrafo indicados. **El profesorado de la asignatura debe validarlos, incluidas las páginas citadas**: para eso está la hoja de validación.

Los relatos, los casos y las personas son ficticios.

## Qué hace la IA y qué comprueba el código

Todo funciona sin IA salvo la conversación libre. En ella, el código descarta los comentarios cuya cita no aparece en lo que escribió el estudiante, los que llevan nota o porcentaje y los que se apoyan en un principio que no está en la lista. La IA no pone nota.

## Privacidad

El trabajo se guarda en el navegador. En la conversación libre salen hacia el proveedor elegido (OpenAI, Google Gemini o Anthropic Claude) el personaje ficticio y lo que se escribe. Antes se enmascaran correos, teléfonos y documentos de identidad españoles, y se muestra un aviso. No se detectan los nombres: no deben escribirse datos ni confidencias de personas reales. El progreso se exporta con un seudónimo, sin textos.

## Voz

Mismo sistema que [FamilIA](https://github.com/fborrasumh/familia): reconocimiento de voz del navegador (Chrome, Edge o Safari) y voces del sistema. La app no guarda el audio, solo el texto. En Chrome y Edge el audio puede pasar por servidores de Google o Microsoft. Transcribir necesita conexión. Si el dispositivo no tiene voz en el idioma elegido (frecuente en euskera), se muestra la transcripción.

## Límites

- No acompaña a nadie de verdad ni sustituye la práctica guiada ni la ayuda profesional.
- Los indicadores y el dominio son orientativos. No se ha medido su efecto en el aprendizaje.
- El glosario reconoce ideas por palabras: puede equivocarse, y el estudiante corrige.
- La versión en euskera debe revisarla una persona hablante nativa.
- Investigar con datos de estudiantes requiere consentimiento y comité de ética.

## Adaptarla a otra asignatura

Los contenidos son datos: `src/fuentes.js`, `glosario.js`, `discernir.js`, `casos.js` y `banco.js`. Cámbialos y ejecuta `python3 build.py`.

## Autoría

Dolores Margarita Alvarez Solano (Pontificia Universidad Católica del Ecuador - PUCE) y Fernando Borrás Rocher (Universidad Miguel Hernández de Elche).

A partir de la idea y la [versión 1.0 de EspiritualIA](https://github.com/dalvarez-loly/espiritualIA), de Dolores Margarita Alvarez Solano, publicada con licencia MIT.

ORCID: Dolores Margarita Alvarez Solano [0009-0007-5145-0887](https://orcid.org/0009-0007-5145-0887) · Fernando Borrás Rocher [0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)

## Cómo citar

Alvarez Solano, D. M. y Borrás Rocher, F. (2026). *EspiritualIA* (v2.2.0) [Software]. DOI: [10.5281/zenodo.25609965](https://doi.org/10.5281/zenodo.25609965)

## Licencia

MIT. Véase [LICENSE](LICENSE).
