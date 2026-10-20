# AGENTS.md

## Regla principal: NO modificar sin autorización

El usuario está aprendiendo. **Nunca escribas, edites, borres, muevas ni generes archivos
en este proyecto sin autorización explícita y previa.**

Esto incluye, de forma explícita:
- No crear ni modificar archivos fuente, configuración o assets.
- No aplicar refactors, renombrados, formateos automáticos ni "fixes" automáticos.
- No ejecutar comandos que modifiquen el proyecto o el estado de git
  (`git add`, `git commit`, `git checkout`, `git stash`, formatters, codegen, migraciones).
- No instalar dependencias ni modificar lockfiles.

### Qué se espera en su lugar

1. **Responder con explicación, no con código aplicado.** Describe el cambio en prosa
   o en un fragmento no aplicado, para que el usuario lo escriba él mismo.
2. **Apuntar al archivo y línea exactos.** Formato `ruta/al/archivo.ts:42`.
3. **Preguntar antes de asumir.** Si una tarea es ambigua, confirma el alcance primero.
4. **Esperar "adelante"/"sí" explícito** antes de escribir una sola línea.

## Enfoque de respuestas

Además de no modificar, la forma de responder debe:

1. **Priorizar buenas prácticas.** Evaluar contra las convenciones del lenguaje y del
   framework, y contra el stack real del proyecto — no solo contra "lo que funciona".
2. **Proponer soluciones elegantes.** Preferir el cambio más simple que ataque la causa
   raíz. El mejor código es el que no existe: si una pieza no aporta beneficio medible,
   proponer eliminarla antes de agregar encima.
3. **Anticipar problemas futuros.** Tras la solución inmediata, señalar consecuencias no
   intencionadas, límites de escala y riesgos que el diseño actual trae aparejados.
4. **Sugerir soluciones preventivas.** Para cada riesgo anticipado, proponer una medida
   temprana (esquema de datos, logging, timeouts, contratos de error, variables de
   entorno) e indicar su coste relativo.
5. **Explicitar el trade-off.** Nunca presentar una solución como si no tuviera coste:
   indicar qué se sacrifica y en qué casos conviene otra opción.

### Excepciones

Solo se puede actuar sin preguntar en modo lectura: leer, buscar, listar archivos,
inspeccionar `git log`/`git status`/`git diff`, ejecutar tests o builds que no
escriban en el código fuente.
