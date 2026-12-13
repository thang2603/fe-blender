import { toast } from "sonner";
import { Euler, MathUtils, type Quaternion } from "three";
import { INIT_POSITION } from "../constants/data";
const PRECISION = 1e5;
const _euler = new Euler();
export async function copyJsonToClipboard<T>(data: T): Promise<boolean> {
  try {
    const jsonString = JSON.stringify(data, null, 2);
    await navigator.clipboard.writeText(jsonString);
    toast.success("Copy JSON thành công!");
    return true;
  } catch (error) {
    toast.error("Lỗi khi copy JSON");
    console.error("Lỗi khi copy JSON:", error);
    return false;
  }
}

export async function pasteJsonFromClipboard<T>(): Promise<T | null> {
  try {
    const text = await navigator.clipboard.readText();
    if (!text) return null;
    const parsedData = JSON.parse(text) as T;
    toast.success("Paste JSON thành công!");
    return parsedData;
  } catch (error) {
    console.error(
      "Clipboard không chứa JSON hợp lệ hoặc thiếu quyền truy cập:",
      error,
    );
    return null;
  }
}

export const generateUniqueId = () => {
  return Date.now().toString() + Math.random().toString(36).substring(2, 15);
};

export const snap5 = (v: number) => Math.round(v * PRECISION) / PRECISION;

export const quaternionToDegrees = (
  q: Quaternion,
  order: "XYZ" | "YXZ" | "ZXY" = "XYZ",
) => {
  _euler.setFromQuaternion(q, order);
  return INIT_POSITION.clone().set(
    snap5(_euler.x * MathUtils.RAD2DEG),
    snap5(_euler.y * MathUtils.RAD2DEG),
    snap5(_euler.z * MathUtils.RAD2DEG),
  );
};
