import axios from "axios";
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient();

export const api = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true, // send the auth cookie
});

// Any 401 (e.g. expired token) returns the user to the login screen
api.interceptors.response.use(undefined, (err) => {
  if (err.response?.status === 401) queryClient.setQueryData(["me"], null);
  return Promise.reject(err);
});

export const errorText = (err: unknown) =>
  axios.isAxiosError(err) ? (err.response?.data?.message ?? err.message) : "Something went wrong";
