"use client";

import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { api, errorText, queryClient } from "./api";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);

  const auth = useMutation({
    mutationFn: async (body: object) =>
      (await api.post(isLogin ? "/auth/login" : "/auth/register", body)).data,
    onSuccess: (user) => queryClient.setQueryData(["me"], user),
  });

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    auth.mutate(Object.fromEntries(new FormData(e.currentTarget)));
  }

  return (
    <main className="auth">
      <h1>{isLogin ? "Login" : "Register"}</h1>
      <form onSubmit={submit}>
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password" minLength={6} required />
        <button className="primary" disabled={auth.isPending}>
          {isLogin ? "Login" : "Create account"}
        </button>
      </form>
      {auth.isError && <p className="error">{errorText(auth.error)}</p>}
      <button
        onClick={() => {
          setIsLogin(!isLogin);
          auth.reset();
        }}
      >
        {isLogin ? "New here? Register" : "Have an account? Login"}
      </button>
    </main>
  );
}
