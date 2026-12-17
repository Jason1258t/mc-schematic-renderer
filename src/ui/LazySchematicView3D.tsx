import { Suspense, lazy } from 'react';
import type { SchematicView3DProps } from './SchematicView3D';

// three.js и React UI грузятся только когда 3D действительно показывают
const SchematicView3D = lazy(() => import('./SchematicView3D'));

export function LazySchematicView3D(props: SchematicView3DProps) {
  return (
    <Suspense fallback={<div>Загружаю 3D…</div>}>
      <SchematicView3D {...props} />
    </Suspense>
  );
}
