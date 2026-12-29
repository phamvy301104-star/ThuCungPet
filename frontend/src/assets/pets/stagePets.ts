import black from './stage/black.webp';
import ginger from './stage/ginger.webp';
import ragdoll from './stage/ragdoll.webp';
import hand from './stage/hand.webp';
import golden from './stage/golden.webp';
import husky from './stage/husky.webp';
import corgi from './stage/corgi.webp';

export interface StagePet {
  id: string;
  label: string;
  src: string;
  /** Pixel size of the cut-out; only its ratio matters. */
  width: number;
  height: number;
}

/** Cats and dogs seen from above, curled up on a cloth, like the reference "pet the cat" toy. */
export const stagePets: StagePet[] = [
  { id: 'ginger', label: 'Mèo mướp cam', src: ginger, width: 1100, height: 857 },
  { id: 'black', label: 'Mèo đen', src: black, width: 1100, height: 897 },
  { id: 'ragdoll', label: 'Mèo lông dài', src: ragdoll, width: 1100, height: 805 },
  { id: 'golden', label: 'Chó golden', src: golden, width: 1100, height: 873 },
  { id: 'husky', label: 'Chó husky', src: husky, width: 1100, height: 870 },
  { id: 'corgi', label: 'Chó corgi', src: corgi, width: 1100, height: 711 },
];

/** The stroking hand: fingertips sit at (tipX, tipY), as fractions of the image. */
export const handSprite = { src: hand, width: 360, height: 366, tipX: 0.28, tipY: 0.2 } as const;
