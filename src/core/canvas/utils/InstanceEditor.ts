import type { InstancedMesh2 } from "@three.ez/instanced-mesh";
import type { NodeType } from "../../stores/type";
import { InstanceRegistry } from "./InstanceRegistry";
import { INIT_POSITION } from "../constants/data";
import { Matrix4, Vector3 } from "three";
import { generateUniqueId } from "./helper";

export class InstanceEditor {
  private registries: InstanceRegistry[] = [];
  private selectedIds: Set<string>[] = [];
  private mousePosition = INIT_POSITION.clone();
  private _m = new Matrix4();
  _pos = new Vector3();
  private indexByType = new Map<number, string>();
  private typeByIndex = new Map<string, number>();
  getRegistries() {
    return this.registries;
  }

  getIndexByType() {
    return this.indexByType;
  }

  getTypeByIndex() {
    return this.typeByIndex;
  }

  begin(listModels: { type: string }[]) {
    this.registries = listModels.map(() => new InstanceRegistry());
    this.selectedIds = listModels.map(() => new Set<string>());
    listModels.forEach((item, index) => {
      this.indexByType.set(index, item.type);
      this.typeByIndex.set(item.type, index);
    });
  }

  register(meshIndex: number, slot: number, uid: string, data?: NodeType) {
    this.registries[meshIndex].register(slot, uid, data);
  }

  unregister(meshIndex: number, slot: number) {
    this.registries[meshIndex].unregisterBySlot(slot);
  }

  getUid(meshIndex: number, slot: number) {
    return this.registries[meshIndex].getUid(slot);
  }

  getSlot(meshIndex: number, uid: string) {
    return this.registries[meshIndex].getSlot(uid);
  }

  isSelected(meshIndex: number, uid: string) {
    return this.selectedIds[meshIndex].has(uid);
  }

  setSelected(meshIndex: number, uid: string) {
    const isSelect = this.isSelected(meshIndex, uid);
    if (!isSelect) this.selectedIds[meshIndex].add(uid);
    else this.selectedIds[meshIndex].delete(uid);
  }

  clearSelected() {
    this.selectedIds.forEach((set) => set.clear());
  }

  selectOnly(meshIndex: number, uid: string) {
    this.clearSelected();
    this.selectedIds[meshIndex].add(uid);
  }

  getSelectedIds() {
    return this.selectedIds;
  }

  getTrsBySlot(type: string, meshes: InstancedMesh2[], slot: number) {
    const indexMesh = this.typeByIndex.get(type);
    if (indexMesh === undefined) return null;
    const mesh = meshes[indexMesh];
    return this.registries[indexMesh].getTrsBySlot(mesh, slot);
  }

  getTrsByUid(type: string, meshes: InstancedMesh2[], uid: string) {
    const indexMesh = this.typeByIndex.get(type);
    if (indexMesh === undefined) return null;
    const slot = this.registries[indexMesh].getSlot(uid);
    if (slot === undefined) return null;
    return this.getTrsBySlot(type, meshes, slot);
  }

  isSelectedOnly() {
    const length = this.selectedIds.length;
    let count = 0;
    for (let i = 0; i < length; i++) {
      const size = this.selectedIds[i].size;
      count += size;
      if (count > 1) return false;
    }
    return true;
  }
  // mouse position
  setMousePoinsion(pos: Vector3) {
    this.mousePosition = pos;
  }

  // calulate
  getCenter(meshes: InstancedMesh2[]) {
    const length = this.registries.length;
    const newCenter = INIT_POSITION.clone();
    let count = 0;
    for (let i = 0; i < length; i++) {
      const mesh = meshes[i];
      const set = this.selectedIds[i];
      const registry = this.registries[i];
      const tempCount = set.size;
      for (const uid of set) {
        const slot = registry.getSlot(uid);
        if (slot === undefined) continue;
        mesh.getMatrixAt(slot, this._m);
        this._pos.setFromMatrixPosition(this._m);
        newCenter.add(this._pos);
      }
      count += tempCount;
    }
    if (count > 0) return newCenter.divideScalar(count).clone();
    return newCenter;
  }

  addInstances(
    listAddObjects: Record<string, NodeType[]>,
    meshes: InstancedMesh2[],
  ) {
    const length = this.registries.length;
    for (let i = 0; i < length; i++) {
      const mesh = meshes[i];

      const type = this.indexByType.get(i);
      if (!type) continue;

      const data = listAddObjects?.[type];
      const count = data?.length;
      if (!count) continue;
      let index = 0;
      mesh.addInstances(count, (obj, idx) => {
        const item: NodeType = {
          ...data[index],
          id: generateUniqueId(),
          position: this.mousePosition.clone().add(data[index].position),
        };
        obj.position.copy(item.position.clone());
        obj.scale.copy(item.scale.clone());
        obj.quaternion.copy(item.quaternion.clone());

        this.register(i, idx, item.id, item);
        index++;
      });
      mesh.computeBVH();
    }
  }
}
