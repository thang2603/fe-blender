import type { Object3D } from "three";
import type { MeshService } from "./mesh.service";
import { INIT_POSITION } from "../../core/canvas/constants/data";

export class EditorService {
  private listMeshes: Record<string, MeshService>;
  private pivot: Object3D;
  constructor(listMeshes: Record<string, MeshService>, pivot: Object3D) {
    this.listMeshes = listMeshes;
    this.pivot = pivot;
  }

  getCenter() {
    const newCenter = INIT_POSITION.clone();
    let count = 0;
    Object.values(this.listMeshes).forEach((mesh) => {
      const selected = mesh.getSelected();
      for (const uid of selected) {
        const slot = mesh.getSlotByUid(uid);
        if (slot !== undefined) {
          const { position } = mesh.getValueInstanceBySlot(slot);
          newCenter.add(position);
        }
      }
      count += selected.size;
    });
    if (count > 0) return newCenter.divideScalar(count).clone();
    return newCenter;
  }
}
