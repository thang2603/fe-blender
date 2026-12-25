import InstanceMesh from "./InstanceMesh";
import useShortCut from "../hooks/useShortCut";
import { Suspense } from "react";
import { useModelsType } from "../../../services/core-queries/useGetModelsType";

const Models = () => {
  useShortCut();
  // query
  const { data } = useModelsType();
  return data?.map((instanceType) => (
    <Suspense key={instanceType.type}>
      <InstanceMesh type={instanceType.type} />
    </Suspense>
  ));
};

export default Models;
