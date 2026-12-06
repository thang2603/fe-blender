import { useQuery } from "@tanstack/react-query";
import { getModelsType } from "./core";

export const useModelsType = () => {
  return useQuery({
    queryKey: ["model-type"],
    queryFn: getModelsType,
  });
};
