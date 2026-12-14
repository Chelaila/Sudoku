import type { CellRef, Lesson, LessonLevel } from '../interfaces/lesson'

/*
 * Lesson content (Spanish). Each example is built so its logic really holds:
 * scripts/check-lessons.ts verifies no digit repeats, no note contradicts a
 * digit it can see, and that the full boards are valid solved/unique grids.
 *
 * Keep this file free of runtime imports so that script can load it in Node.
 */

// ---------- Cell helpers (1-based, like players count) ----------

const ref = (row: number, col: number): CellRef => `r${row}c${col}`

function rect(r1: number, c1: number, r2: number, c2: number): CellRef[] {
  const cells: CellRef[] = []
  for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) cells.push(ref(r, c))
  return cells
}

const row = (n: number) => rect(n, 1, n, 9)
const col = (n: number) => rect(1, n, 9, n)
function box(n: number): CellRef[] {
  const r = Math.floor((n - 1) / 3) * 3 + 1
  const c = ((n - 1) % 3) * 3 + 1
  return rect(r, c, r + 2, c + 2)
}

const union = (...groups: readonly CellRef[][]): CellRef[] => [...new Set(groups.flat())]
const without = (cells: readonly CellRef[], remove: readonly CellRef[]) =>
  cells.filter((cell) => !remove.includes(cell))
const intersect = (a: readonly CellRef[], b: readonly CellRef[]) => a.filter((cell) => b.includes(cell))
const ALL = rect(1, 1, 9, 9)

// ---------- Boards reused by several lessons ----------

/** A real solved grid (solution of a bank puzzle), for the set-theory lessons. */
const SOLVED =
  '854793612367821594219645873496378125581962437723514986632489751178256349945137268'

/** The first 17-clue puzzle of Gordon Royle's collection: one unique solution. */
const SEVENTEEN =
  '000000010400000000020000000000050407008000300001090000300400200050100000000806000'

// ---------- Lessons ----------

const nakedSingle = {
  values: { r5c1: 1, r5c2: 2, r5c8: 3, r1c5: 4, r9c5: 5, r2c5: 6, r4c4: 7, r6c6: 8 },
} as const
const nakedSingleUnits = without(union(row(5), col(5), box(5)), ['r5c5'])

const hiddenSingle = {
  values: { r1c5: 5, r2c8: 5, r7c1: 5, r5c2: 5, r2c2: 7, r1c3: 9 },
} as const

const pointing = {
  values: { r1c1: 6, r1c5: 4, r2c3: 3, r2c8: 1, r3c1: 2, r3c2: 9, r3c3: 7, r3c7: 5, r3c9: 8 },
} as const

const nakedPair = { values: { r1c2: 1, r1c5: 8, r1c9: 6 } } as const
const nakedTriple = { values: { r5c2: 6, r5c6: 2, r5c9: 8 } } as const
const hiddenPair = { values: { r3c1: 8, r3c5: 1 } } as const
const xWing = { values: { r2c1: 4, r2c5: 2, r7c1: 1, r7c6: 9 } } as const
const xWingNotes = {
  r2c3: '6',
  r2c8: '6',
  r7c3: '6',
  r7c8: '6',
  r4c3: '6',
  r9c3: '6',
  r5c8: '6',
  r4c5: '6',
  r5c1: '6',
} as const

const ring = without(rect(3, 3, 7, 7), rect(4, 4, 6, 6))
const corners = union(rect(1, 1, 2, 2), rect(1, 8, 2, 9), rect(8, 1, 9, 2), rect(8, 8, 9, 9))
const phistoRed = union(row(3), row(7), box(4), box(6))
const phistoGreen = union(col(1), col(2), col(8), col(9))
const phistoBoth = intersect(phistoRed, phistoGreen)

const aadRed = rect(1, 1, 4, 9)
const aadGreen = rect(1, 5, 9, 9)
const aadBoth = intersect(aadRed, aadGreen)
const topLeft4 = rect(1, 1, 4, 4)
const bottomRight5 = rect(5, 5, 9, 9)

export const LESSONS: readonly Lesson[] = [
  {
    id: 'naked-single',
    level: 'basic',
    name: 'Single desnudo',
    summary: 'Una celda a la que solo le queda un número posible.',
    spot: 'Mira celdas en filas, columnas o cajas muy llenas. Cuenta qué números ya ve: si ve 8 distintos, el que falta es el suyo.',
    steps: [
      {
        text: 'Mira la celda marcada. Para saber qué puede ir ahí, revisa los números que ya están en su fila, su columna y su caja.',
        diagram: { ...nakedSingle, marks: { unit: nakedSingleUnits, focus: ['r5c5'] } },
      },
      {
        text: 'Su fila tiene 1, 2 y 3. Su columna, 4, 5 y 6. Su caja, 7 y 8. Ya ve ocho números distintos: el único que le queda es el 9.',
        diagram: {
          ...nakedSingle,
          keyNotes: { r5c5: '9' },
          marks: {
            unit: nakedSingleUnits,
            a: ['r5c1', 'r5c2', 'r5c8', 'r1c5', 'r9c5', 'r2c5', 'r4c4', 'r6c6'],
            focus: ['r5c5'],
          },
        },
      },
      {
        text: 'Listo: es un single desnudo. Escribe el 9. Cada número que pones puede destrabar otros singles alrededor, así que vuelve a mirar su fila, columna y caja.',
        diagram: { ...nakedSingle, placed: { r5c5: 9 }, marks: { unit: nakedSingleUnits, focus: ['r5c5'] } },
      },
    ],
  },
  {
    id: 'hidden-single',
    level: 'basic',
    name: 'Single oculto',
    summary: 'Un número que, dentro de una fila, columna o caja, cabe en un solo lugar.',
    spot: 'Elige un número (por ejemplo el que más aparece en el tablero) y recorre las cajas preguntando "¿dónde puede ir aquí?".',
    steps: [
      {
        text: 'Ahora la pregunta es al revés: no "¿qué va en esta celda?", sino "¿dónde va el 5 en esta caja?".',
        diagram: { ...hiddenSingle, marks: { unit: box(1) } },
      },
      {
        text: 'El 5 de la fila 1 y el de la fila 2 tachan esas filas dentro de la caja. Los 5 de las columnas 1 y 2 tachan esas columnas.',
        diagram: {
          ...hiddenSingle,
          marks: {
            unit: box(1),
            a: ['r1c5', 'r2c8', 'r7c1', 'r5c2'],
            blocked: ['r1c1', 'r1c2', 'r2c1', 'r2c3', 'r3c1', 'r3c2'],
            focus: ['r3c3'],
          },
        },
      },
      {
        text: 'Queda un solo lugar libre para el 5: fila 3, columna 3. Va ahí aunque esa celda todavía tenga otros candidatos. Eso lo hace "oculto".',
        diagram: { ...hiddenSingle, placed: { r3c3: 5 }, marks: { unit: box(1), focus: ['r3c3'] } },
      },
    ],
  },
  {
    id: 'pointing',
    level: 'basic',
    name: 'Intersección (apuntar)',
    summary: 'Si en una caja un número solo cabe en una línea, lo borras del resto de esa línea.',
    spot: 'Con notas puestas, mira cada caja número por número: si las notas de un número quedan alineadas en una fila o columna, apunta hacia afuera.',
    steps: [
      {
        text: 'Solo mostramos las notas del 4. Dentro de la caja de arriba a la izquierda, el 4 solo puede ir en dos celdas, y las dos están en la fila 2.',
        diagram: {
          ...pointing,
          notes: { r2c7: '4', r2c9: '4', r3c8: '4' },
          keyNotes: { r2c1: '4', r2c2: '4' },
          marks: { unit: box(1), blocked: ['r1c2', 'r1c3'] },
        },
      },
      {
        text: 'No sabemos cuál de las dos es, pero el 4 de esa caja va sí o sí en la fila 2. Entonces ninguna otra celda de la fila 2 puede ser 4: se borran.',
        diagram: {
          ...pointing,
          notes: { r3c8: '4' },
          keyNotes: { r2c1: '4', r2c2: '4' },
          struck: { r2c7: '4', r2c9: '4' },
          marks: { unit: row(2), focus: ['r2c1', 'r2c2'], target: ['r2c7', 'r2c9'] },
        },
      },
      {
        text: 'Premio: en la caja de arriba a la derecha el 4 quedó con un solo lugar, fila 3, columna 8. Al revés también funciona: si en una fila el número solo cabe dentro de una caja, lo borras del resto de la caja.',
        diagram: { ...pointing, notes: { r2c1: '4', r2c2: '4' }, placed: { r3c8: 4 }, marks: { unit: box(3), focus: ['r3c8'] } },
      },
    ],
  },
  {
    id: 'naked-pair',
    level: 'intermediate',
    name: 'Par desnudo',
    summary: 'Dos celdas de una unidad con los mismos dos candidatos: esos números son de ellas.',
    spot: 'Busca celdas con solo 2 notas y fíjate si otra celda de su fila, columna o caja tiene exactamente las mismas 2.',
    steps: [
      {
        text: 'Esta es la fila 1 con todas sus notas. Mira las dos celdas marcadas: las dos tienen solo {3, 7}.',
        diagram: {
          ...nakedPair,
          notes: { r1c3: '2357', r1c6: '2459', r1c7: '345', r1c8: '249' },
          keyNotes: { r1c1: '37', r1c4: '37' },
          marks: { unit: row(1), focus: ['r1c1', 'r1c4'] },
        },
      },
      {
        text: 'Dos celdas y solo dos números: una será 3 y la otra 7, aunque todavía no sabemos cuál es cuál. Así que el 3 y el 7 de esta fila ya tienen dueño, y nadie más en la fila puede tenerlos.',
        diagram: {
          ...nakedPair,
          notes: { r1c3: '25', r1c6: '2459', r1c7: '45', r1c8: '249' },
          keyNotes: { r1c1: '37', r1c4: '37' },
          struck: { r1c3: '37', r1c7: '3' },
          marks: { unit: row(1), focus: ['r1c1', 'r1c4'], target: ['r1c3', 'r1c7'] },
        },
      },
      {
        text: 'La fila quedó más limpia. Lo mismo vale dentro de una columna o de una caja. Y si las dos celdas comparten caja y fila, limpias las dos unidades.',
        diagram: {
          ...nakedPair,
          notes: { r1c1: '37', r1c3: '25', r1c4: '37', r1c6: '2459', r1c7: '45', r1c8: '249' },
          marks: { unit: row(1) },
        },
      },
    ],
  },
  {
    id: 'naked-triple',
    level: 'intermediate',
    name: 'Trío desnudo',
    summary: 'Tres celdas que entre todas solo tienen tres números posibles.',
    spot: 'Es el par desnudo con tres. La trampa: no todas las celdas tienen que tener los tres números. {1,4}, {4,9} y {1,9} ya forman un trío.',
    steps: [
      {
        text: 'Fila 5. Las celdas marcadas tienen {1,4}, {4,9} y {1,9}. Ninguna tiene los tres números, pero juntas usan solo el 1, el 4 y el 9.',
        diagram: {
          ...nakedTriple,
          notes: { r5c3: '1357', r5c5: '345', r5c8: '479' },
          keyNotes: { r5c1: '14', r5c4: '49', r5c7: '19' },
          marks: { unit: row(5), focus: ['r5c1', 'r5c4', 'r5c7'] },
        },
      },
      {
        text: 'Tres celdas para tres números: el 1, el 4 y el 9 se reparten entre ellas. Se borran del resto de la fila.',
        diagram: {
          ...nakedTriple,
          notes: { r5c3: '357', r5c5: '35', r5c8: '7' },
          keyNotes: { r5c1: '14', r5c4: '49', r5c7: '19' },
          struck: { r5c3: '1', r5c5: '4', r5c8: '49' },
          marks: { unit: row(5), focus: ['r5c1', 'r5c4', 'r5c7'], target: ['r5c3', 'r5c5', 'r5c8'] },
        },
      },
      {
        text: 'A r5c8 le quedó solo el 7: es un single desnudo que no se veía antes. Por eso estas técnicas destraban: limpian notas hasta que aparece un single.',
        diagram: {
          ...nakedTriple,
          notes: { r5c1: '14', r5c3: '35', r5c4: '49', r5c5: '35', r5c7: '19' },
          placed: { r5c8: 7 },
          marks: { unit: row(5), focus: ['r5c8'] },
        },
      },
    ],
  },
  {
    id: 'hidden-pair',
    level: 'intermediate',
    name: 'Par oculto',
    summary: 'Dos números que solo caben en las mismas dos celdas: a esas celdas les borras todo lo demás.',
    spot: 'Para cada unidad, cuenta en cuántas celdas aparece cada número. Si dos números aparecen en exactamente las mismas 2 celdas, tienes un par oculto.',
    steps: [
      {
        text: 'Fila 3 llena de notas. Cuesta verlo, pero el 6 y el 9 aparecen solamente en dos celdas: r3c3 y r3c7.',
        diagram: {
          ...hiddenPair,
          notes: { r3c2: '2357', r3c3: '234', r3c4: '2457', r3c6: '345', r3c7: '47', r3c8: '257', r3c9: '2345' },
          keyNotes: { r3c3: '69', r3c7: '69' },
          marks: { unit: row(3), focus: ['r3c3', 'r3c7'] },
        },
      },
      {
        text: 'El 6 y el 9 tienen que ir en algún lugar de la fila, y solo caben en esas dos celdas. Entonces esas dos celdas son el 6 y el 9: se les borran las otras notas.',
        diagram: {
          ...hiddenPair,
          notes: { r3c2: '2357', r3c4: '2457', r3c6: '345', r3c8: '257', r3c9: '2345' },
          keyNotes: { r3c3: '69', r3c7: '69' },
          struck: { r3c3: '234', r3c7: '47' },
          marks: { unit: row(3), focus: ['r3c3', 'r3c7'] },
        },
      },
      {
        text: 'El par oculto se volvió un par desnudo {6, 9}. Ahora puedes usarlo para limpiar las otras unidades de esas celdas: sus columnas y sus cajas.',
        diagram: {
          ...hiddenPair,
          notes: { r3c2: '2357', r3c3: '69', r3c4: '2457', r3c6: '345', r3c7: '69', r3c8: '257', r3c9: '2345' },
          marks: { unit: row(3), focus: ['r3c3', 'r3c7'] },
        },
      },
    ],
  },
  {
    id: 'x-wing',
    level: 'advanced',
    name: 'X-Wing',
    summary: 'Un número que en dos filas solo cabe en las mismas dos columnas.',
    spot: 'Elige un número y busca filas donde solo tenga 2 lugares. Si dos de esas filas usan las mismas columnas, tienes un X-Wing. También sirve con columnas en vez de filas.',
    steps: [
      {
        text: 'Solo mostramos las notas del 6. En la fila 2, el 6 solo puede ir en las columnas 3 y 8. En la fila 7 pasa lo mismo: solo columnas 3 y 8.',
        diagram: {
          ...xWing,
          notes: xWingNotes,
          keyNotes: { r2c3: '6', r2c8: '6', r7c3: '6', r7c8: '6' },
          marks: { unit: union(row(2), row(7)), focus: ['r2c3', 'r2c8', 'r7c3', 'r7c8'] },
        },
      },
      {
        text: 'Solo hay dos maneras de hacerlo: azul (r2c3 y r7c8) o verde (r2c8 y r7c3). Las dos forman una X, y en las dos la columna 3 y la columna 8 reciben su 6.',
        diagram: {
          ...xWing,
          notes: xWingNotes,
          marks: { a: ['r2c3', 'r7c8'], b: ['r2c8', 'r7c3'] },
        },
      },
      {
        text: 'Así que el 6 de la columna 3 y el de la columna 8 ya están usados por la X. Se borra el 6 de todo el resto de esas dos columnas.',
        diagram: {
          ...xWing,
          notes: { r2c3: '6', r2c8: '6', r7c3: '6', r7c8: '6', r4c5: '6', r5c1: '6' },
          struck: { r4c3: '6', r9c3: '6', r5c8: '6' },
          marks: {
            unit: union(col(3), col(8)),
            focus: ['r2c3', 'r2c8', 'r7c3', 'r7c8'],
            target: ['r4c3', 'r9c3', 'r5c8'],
          },
        },
      },
    ],
  },
  {
    id: 'xy-wing',
    level: 'advanced',
    name: 'XY-Wing',
    summary: 'Tres celdas de dos candidatos que obligan a que una de las puntas tenga un número.',
    spot: 'Busca una celda de 2 notas {A,B} (el pivote) que vea a una {A,C} y a otra {B,C}. Las celdas que ven a las dos puntas no pueden ser C.',
    steps: [
      {
        text: 'El pivote es r2c2 con {4, 7}. Ve a dos celdas de 2 candidatos: r2c7 con {4, 9} (misma fila) y r3c1 con {7, 9} (misma caja).',
        diagram: {
          notes: { r2c7: '49', r3c1: '79', r3c8: '389', r2c3: '59' },
          keyNotes: { r2c2: '47' },
          marks: { focus: ['r2c2'], unit: ['r2c7', 'r3c1'] },
        },
      },
      {
        text: 'Si el pivote es 4, r2c7 no puede ser 4 y queda en 9. Si el pivote es 7, r3c1 queda en 9. En cualquiera de los dos casos, una de las puntas es 9.',
        diagram: {
          notes: { r2c2: '47', r2c7: '4', r3c1: '7', r3c8: '389', r2c3: '59' },
          keyNotes: { r2c7: '9', r3c1: '9' },
          marks: { focus: ['r2c2'], a: ['r2c7'], b: ['r3c1'] },
        },
      },
      {
        text: 'Entonces cualquier celda que vea a las dos puntas no puede ser 9. r2c3 ve a r2c7 por la fila y a r3c1 por la caja. r3c8 ve a r3c1 por la fila y a r2c7 por la caja.',
        diagram: {
          notes: { r2c2: '47', r2c7: '49', r3c1: '79', r3c8: '38', r2c3: '5' },
          struck: { r3c8: '9', r2c3: '9' },
          marks: { a: ['r2c7'], b: ['r3c1'], target: ['r3c8', 'r2c3'] },
        },
      },
    ],
  },
  {
    id: 'simple-coloring',
    level: 'advanced',
    name: 'Coloreo simple',
    summary: 'Encadenar "parejas forzadas" de un número pintándolas de dos colores.',
    spot: 'Elige un número que tenga muchas unidades con solo 2 lugares. Pinta alternando colores siguiendo esas parejas y busca celdas que vean los dos colores.',
    steps: [
      {
        text: 'Solo notas del 3. Busca unidades donde el 3 tenga exactamente 2 lugares. En la fila 1 solo puede ir en r1c2 o en r1c7: si una es 3, la otra no.',
        diagram: {
          notes: { r4c7: '3', r4c3: '3', r2c3: '3', r3c3: '3', r8c5: '3', r8c9: '3' },
          keyNotes: { r1c2: '3', r1c7: '3' },
          marks: { unit: row(1), focus: ['r1c2', 'r1c7'] },
        },
      },
      {
        text: 'Encadena pintando alternado. r1c2 azul, r1c7 verde. La columna 7 solo tiene el 3 en r1c7 y r4c7, así que r4c7 es azul. La fila 4 solo lo tiene en r4c7 y r4c3, así que r4c3 es verde.',
        diagram: {
          notes: { r1c2: '3', r1c7: '3', r4c7: '3', r4c3: '3', r2c3: '3', r3c3: '3', r8c5: '3', r8c9: '3' },
          marks: { a: ['r1c2', 'r4c7'], b: ['r1c7', 'r4c3'] },
        },
      },
      {
        text: 'O todos los azules son 3, o todos los verdes. r2c3 y r3c3 ven un azul (r1c2, misma caja) y un verde (r4c3, misma columna). Sea cual sea el color bueno, ven un 3, así que se borran.',
        diagram: {
          notes: { r1c2: '3', r1c7: '3', r4c7: '3', r4c3: '3', r8c5: '3', r8c9: '3' },
          struck: { r2c3: '3', r3c3: '3' },
          marks: { a: ['r1c2', 'r4c7'], b: ['r1c7', 'r4c3'], target: ['r2c3', 'r3c3'] },
        },
      },
    ],
  },
  {
    id: 'phistomefel',
    level: 'theory',
    name: 'Anillo de Phistomefel',
    summary: 'Las 16 celdas alrededor del centro tienen los mismos dígitos que las 4 esquinas de 2×2.',
    spot: 'Úsalo cuando las esquinas o el anillo estén casi llenos: los dígitos que falten de un lado tienen que estar en el otro. Funciona en todo sudoku.',
    steps: [
      {
        text: 'Equivalencia de conjuntos. Azul: filas 3 y 7 más las cajas 4 y 6, o sea cuatro juegos completos del 1 al 9. Verde: columnas 1, 2, 8 y 9, otros cuatro juegos. Los dos lados tienen exactamente los mismos dígitos.',
        diagram: {
          grid: SOLVED,
          marks: {
            a: without(phistoRed, phistoBoth),
            b: without(phistoGreen, phistoBoth),
            both: phistoBoth,
          },
        },
      },
      {
        text: 'Las celdas rayadas son de los dos colores. Si las quitas de los dos lados, los dos lados siguen siendo iguales. Lo que queda en azul es un anillo de 16 celdas alrededor de la caja central. Lo que queda en verde son las 4 esquinas de 2×2.',
        diagram: { grid: SOLVED, marks: { dim: without(ALL, union(ring, corners)), a: ring, b: corners } },
        compare: { a: { label: 'Anillo', cells: ring }, b: { label: 'Esquinas', cells: corners } },
      },
      {
        text: 'Compruébalo en cualquier sudoku resuelto: siempre se cumple. Jugando sirve así: si las esquinas tienen dos 7, el anillo también tiene dos 7. Y si a un lado le falta un número que el otro ya tiene, sabes que va en las celdas vacías de ese lado.',
        diagram: { grid: SOLVED, marks: { dim: without(ALL, union(ring, corners)), a: ring, b: corners } },
      },
    ],
  },
  {
    id: 'difference-of-squares',
    level: 'theory',
    name: 'Cuadrados de Aad van de Wetering',
    summary: 'El 5×5 de abajo a la derecha tiene lo mismo que el 4×4 de arriba a la izquierda, más un 1–9 completo.',
    spot: 'Aparece en puzzles con jaulas de suma que cubren esas zonas. La suma del 5×5 siempre es la suma del 4×4 más 45.',
    steps: [
      {
        text: 'El mismo truco, pero con lados desparejos. Azul: filas 1 a 4, cuatro juegos del 1 al 9. Verde: columnas 5 a 9, cinco juegos. Verde tiene un juego completo más que azul.',
        diagram: {
          grid: SOLVED,
          marks: { a: without(aadRed, aadBoth), b: without(aadGreen, aadBoth), both: aadBoth },
        },
      },
      {
        text: 'Quita las celdas rayadas de los dos lados. Queda el 4×4 de arriba a la izquierda contra el 5×5 de abajo a la derecha, y la diferencia sigue siendo un juego del 1 al 9.',
        diagram: {
          grid: SOLVED,
          marks: { dim: without(ALL, union(topLeft4, bottomRight5)), a: topLeft4, b: bottomRight5 },
        },
        compare: {
          a: { label: '4×4', cells: topLeft4 },
          b: { label: '5×5 sin un 1–9', cells: bottomRight5 },
          removeSetsFromB: 1,
        },
      },
      {
        text: 'Esto es lo que usa el puzzle "Difference of Squares" del video. Con jaulas que suman X² e Y², y flechas para cancelar celdas, sale X² = Y² + X + Y. Eso da (X − Y)(X + Y) = X + Y, o sea X − Y = 1.',
        diagram: {
          grid: SOLVED,
          marks: { dim: without(ALL, union(topLeft4, bottomRight5)), a: topLeft4, b: bottomRight5 },
        },
      },
    ],
  },
  {
    id: 'seventeen-clues',
    level: 'theory',
    name: 'El mínimo: 17 pistas',
    summary: 'Ningún sudoku con solución única tiene menos de 17 números de partida.',
    spot: 'Curiosidad, no técnica: tener pocas pistas no hace a un sudoku difícil. La dificultad la ponen las técnicas que exige.',
    steps: [
      {
        text: 'Este sudoku trae solo 17 números y tiene una única solución. Es el primero de la colección de Gordon Royle, que junta decenas de miles de sudokus de 17 pistas.',
        diagram: { grid: SEVENTEEN },
      },
      {
        text: '¿Y con 16? En 2012, McGuire, Tugemann y Civario lo revisaron por computadora. Hay unos 5.500 millones de grillas esencialmente distintas, y en ninguna encontraron 16 pistas que den una sola solución. Por eso 17 es el mínimo.',
        diagram: { grid: SEVENTEEN, marks: { focus: rect(1, 1, 9, 9).filter((_cell, i) => SEVENTEEN[i] !== '0') } },
      },
    ],
  },
]

export const LEVEL_ORDER: readonly LessonLevel[] = ['basic', 'intermediate', 'advanced', 'theory']

/** The order to try techniques in when stuck (lesson ids). */
export const STUCK_ROUTE: readonly string[] = [
  'naked-single',
  'hidden-single',
  'pointing',
  'naked-pair',
  'hidden-pair',
  'naked-triple',
  'x-wing',
  'xy-wing',
  'simple-coloring',
]
