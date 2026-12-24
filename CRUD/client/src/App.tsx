import { useMutation, useQuery } from "@tanstack/react-query";
import { api, queryClient } from "./api";
import Auth from "./Auth";
import Employees from "./Employees";
import "./App.css";

export default function App() {
  const me = useQuery({
    queryKey: ["me"],
    queryFn: async () => (await api.get<{ email: string }>("/auth/me")).data,
    retry: false,
  });

  const logout = useMutation({
    mutationFn: () => api.post("/auth/logout"),
    onSuccess: () => {
      queryClient.setQueryData(["me"], null);
      queryClient.removeQueries({ queryKey: ["employees"] });
    },
  });

  if (me.isPending) return <main>Loading...</main>;
  if (!me.data) return <Auth />;

  return (
    <main>
      <header>
        <h1>Employees</h1>
        <span>
          {me.data.email} <button onClick={() => logout.mutate()}>Logout</button>
        </span>
      </header>
      <Employees />
    </main>
  );
}
