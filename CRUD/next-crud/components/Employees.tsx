"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { api, errorText, queryClient } from "./api";

type Employee = { _id: string; name: string; email: string; role?: string };
type Page = { data: Employee[]; total: number; totalPages: number };
const empty = { name: "", email: "", role: "" };

export default function Employees() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState<string | null>(null);

  const list = useQuery({
    queryKey: ["employees", page, limit],
    queryFn: async () => (await api.get<Page>("/employees", { params: { page, limit } })).data,
    placeholderData: keepPreviousData, // no flicker between pages
  });
  const rows = list.data?.data ?? [];
  const totalPages = list.data?.totalPages ?? 1;
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["employees"] });

  function reset() {
    setForm(empty);
    setEditId(null);
  }

  const save = useMutation({
    mutationFn: () =>
      editId ? api.put(`/employees/${editId}`, form) : api.post("/employees", form),
    onSuccess: () => {
      if (!editId) setPage(1); // newest records are on page 1
      reset();
      return refresh();
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/employees/${id}`),
    onSuccess: (_, id) => {
      if (id === editId) reset();
      if (rows.length === 1 && page > 1) setPage(page - 1);
      return refresh();
    },
  });

  const change = (e: ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  function submit(e: FormEvent) {
    e.preventDefault();
    remove.reset();
    save.mutate();
  }

  function jump(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const n = Number(new FormData(e.currentTarget).get("page"));
    if (Number.isInteger(n) && n > 0) setPage(Math.min(n, totalPages));
    e.currentTarget.reset();
  }

  const error = save.error ?? remove.error ?? list.error;

  return (
    <>
      <form onSubmit={submit}>
        <input name="name" placeholder="Name" value={form.name} onChange={change} required />
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
        <input name="role" placeholder="Role" value={form.role} onChange={change} />
        <button className="primary" disabled={save.isPending}>{editId ? "Update" : "Add"}</button>
        {editId && <button type="button" onClick={reset}>Cancel</button>}
      </form>

      {error && <p className="error">{errorText(error)}</p>}

      <table>
        <thead>
          <tr><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {rows.map((emp) => (
            <tr key={emp._id}>
              <td>{emp.name}</td>
              <td>{emp.email}</td>
              <td>{emp.role}</td>
              <td>
                <button
                  onClick={() => {
                    setEditId(emp._id);
                    setForm({ name: emp.name, email: emp.email, role: emp.role ?? "" });
                  }}
                >
                  Edit
                </button>{" "}
                <button onClick={() => window.confirm("Delete this employee?") && remove.mutate(emp._id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {list.isPending && <p>Loading...</p>}
      {list.isSuccess && rows.length === 0 && <p>No employees yet.</p>}

      <nav>
        <label>
          Per page{" "}
          <select
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setPage(1);
            }}
          >
            {[10, 25, 50, 100].map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
        <span>Page {page} of {totalPages} ({list.data?.total ?? 0} total)</span>
        <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
        <form onSubmit={jump}>
          <input name="page" type="number" min={1} max={totalPages} placeholder="Page" required />
          <button>Go</button>
        </form>
      </nav>
    </>
  );
}
