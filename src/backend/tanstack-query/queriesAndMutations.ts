import { useQuery } from "@tanstack/react-query"
import { getHumidity, getTemperature } from "../api"
import { QUERY_KEYS } from "./queryKeys"

export const useGetHumidity = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.GET_TODAYS_HUMIDITY],
    queryFn: () => getHumidity(),
  })
}

export const useGetTemperature = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.GET_TODAYS_TEMPERATURE],
    queryFn: () => getTemperature(),
  })
}