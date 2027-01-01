import { ExtrudeGeometry, Shape, Vector2 } from 'three';
import { ROOTS_PATH } from '../brand/brand-paths';

/** Point du tracé où toutes les branches rejoignent le tronc. Il sert de pivot et d'origine. */
export const ROOTS_PIVOT = new Vector2(325, 300);

/** Le contour exact du brandbook, mis en volume. Axe Y vers le haut, origine au pivot. */
export function createRootsGeometry(): ExtrudeGeometry {
  const shape = new Shape();
  const point = (x: number, y: number) => [x - ROOTS_PIVOT.x, ROOTS_PIVOT.y - y] as const;

  for (const [, command, values] of ROOTS_PATH.matchAll(/([MLC])([^MLCZ]*)/g)) {
    const numbers = values.trim().split(/[\s,]+/).map(Number);
    if (command === 'C') {
      for (let i = 0; i < numbers.length; i += 6) {
        const [a, b, c] = [0, 2, 4].map((offset) => point(numbers[i + offset], numbers[i + offset + 1]));
        shape.bezierCurveTo(...a, ...b, ...c);
      }
    } else {
      const target = point(numbers[0], numbers[1]);
      if (command === 'M') {
        shape.moveTo(...target);
      } else {
        shape.lineTo(...target);
      }
    }
  }

  // Le biseau rentre vers l'intérieur (bevelOffset) : vue de face, la silhouette reste celle de la charte.
  const geometry = new ExtrudeGeometry(shape, {
    depth: 8,
    curveSegments: 8,
    bevelThickness: 9,
    bevelSize: 7,
    bevelOffset: -7,
    bevelSegments: 5,
  });
  geometry.translate(0, 0, -4);
  return geometry;
}
