import { Quaternion, Vector3, type Object3D } from "three";
import type { MeshService } from "./mesh.service";
import { INIT_POSITION } from "../../core/canvas/constants/data";
import type { InstanceType } from "../types/instance.type";
import type { TransformControlsMode } from "three/examples/jsm/Addons.js";

export class EditorService {
  private listMeshes: Record<string, MeshService>;
  private pivot: Object3D;
  constructor(listMeshes: Record<string, MeshService>, pivot: Object3D) {
    this.listMeshes = listMeshes;
    this.pivot = pivot;
  }

  getMeshByKey(key: string) {
    return this.listMeshes?.[key];
  }

  add(listInstances: Record<string, InstanceType[]>) {
    Object.entries(this.listMeshes).forEach(([key, mesh]) => {
      const instances = listInstances[key];
      if (instances) {
        mesh.add(instances);
      }
    });
  }

  updatePosition(key: string, slot: number, value: Vector3) {
    const mesh = this.getMeshByKey(key);
    if (mesh) {
      mesh.updatePosition(slot, value);
    }
  }

  updateQuaternion(key: string, slot: number, value: Quaternion) {
    const mesh = this.getMeshByKey(key);
    if (mesh) {
      mesh.updateQuaternion(slot, value);
    }
  }

  updateScale(key: string, slot: number, value: Vector3) {
    const mesh = this.getMeshByKey(key);
    if (mesh) {
      mesh.updateScale(slot, value);
    }
  }

  delete() {
    Object.values(this.listMeshes).forEach((mesh) => {
      mesh.delete();
    });
  }

  beginTransform() {
    Object.values(this.listMeshes).forEach((mesh) => {
      mesh.beginTransform(this.pivot);
    });
  }

  updateTransform(mode: TransformControlsMode) {
    Object.values(this.listMeshes).forEach((mesh) => {
      mesh.updateTransform(mode, this.pivot);
    });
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
