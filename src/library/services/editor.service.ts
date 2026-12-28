import { Object3D, Quaternion, Vector3 } from "three";
import { MeshService } from "./mesh.service";
import {
  INIT_POSITION,
  INIT_QUATERNION,
  INIT_SCALE,
} from "../../core/canvas/constants/data";
import type { InstanceType } from "../types/instance.type";
import type { TransformControlsMode } from "three/examples/jsm/Addons.js";
import type { InstancedMesh2 } from "@three.ez/instanced-mesh";

export class EditorService {
  private listMeshes: Record<string, MeshService>;
  private pivot: Object3D;
  private mousePosition: Vector3;

  constructor() {
    this.pivot = new Object3D();
    this.listMeshes = {};
    this.mousePosition = new Vector3(0, 0, 0);
  }

  setMeshByKey(type: string, mesh: InstancedMesh2) {
    const meshService = new MeshService(mesh, type);
    this.listMeshes[type] = meshService;
  }

  setPivot(pivot: Object3D) {
    this.pivot = pivot;
  }

  getMeshByKey(key: string) {
    return this.listMeshes?.[key];
  }

  setMousePoisition(pos: Vector3) {
    this.mousePosition.copy(pos.clone());
  }

  add(listInstances: Record<string, InstanceType[]>) {
    Object.entries(this.listMeshes).forEach(([type, mesh]) => {
      const instances = listInstances[type];
      if (instances) {
        mesh.add(instances, this.mousePosition);
      }
    });
  }

  updatePosition(key: string, slot: number, value: Vector3) {
    const mesh = this.getMeshByKey(key);
    mesh.updatePosition(slot, value);
  }

  updateQuaternion(key: string, slot: number, value: Quaternion) {
    const mesh = this.getMeshByKey(key);
    mesh.updateQuaternion(slot, value);
  }

  updateScale(key: string, slot: number, value: Vector3) {
    const mesh = this.getMeshByKey(key);
    mesh.updateScale(slot, value);
  }

  updateColor(key: string, slot: number, value: string) {
    const mesh = this.getMeshByKey(key);
    mesh.updateColor(slot, value);
  }

  updateOpacity(key: string, slot: number, value: number) {
    const mesh = this.getMeshByKey(key);
    mesh.updateOpacity(slot, value);
  }

  delete() {
    Object.values(this.listMeshes).forEach((mesh) => {
      mesh.delete();
    });
    this.updatePivot(INIT_POSITION.clone());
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

  // check select
  isSelectOnly() {
    let count = 0;
    Object.values(this.listMeshes).forEach((mesh) => {
      const size = mesh.getSelected().size;
      if (size === 1) {
        count++;
      }
    });
    return count === 1 ? true : false;
  }

  selectOnly(type: string, slot: number) {
    const mesh = this.getMeshByKey(type);
    mesh.selectOnly(slot);
    const trs = mesh.getValueInstanceBySlot(slot);
    this.updatePivot(trs.position);
  }

  toogleSelect(type: string, slot: number) {
    const mesh = this.getMeshByKey(type);
    mesh.toggleSelect(slot);
    this.resetPivot();
  }

  selectAll() {
    Object.values(this.listMeshes).forEach((mesh) => {
      mesh.selectAll();
    });
    const center = this.getCenter();
    this.updatePivot(center);
  }
  // poviot

  updatePivot(position: Vector3) {
    this.pivot.position.copy(position.clone());
    this.pivot.scale.copy(INIT_SCALE.clone());
    this.pivot.quaternion.copy(INIT_QUATERNION.clone());
  }

  resetPivot() {
    const position = this.getCenter();
    this.pivot.position.copy(position.clone());
    this.pivot.scale.copy(INIT_SCALE.clone());
    this.pivot.quaternion.copy(INIT_QUATERNION.clone());
  }

  // mesh
  getValueInstanceBySlot(type: string, slot: number): InstanceType {
    const mesh = this.getMeshByKey(type);
    return mesh.getValueInstanceBySlot(slot);
  }

  getSlotByUid(type: string, uid: string) {
    const mesh = this.getMeshByKey(type);
    const slot = mesh.getSlotByUid(uid);
    return slot;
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
