import { useEffect, useState } from "react";
import "./App.css";

const storageKey = "students";
const empty = { roll: "", name: "", course: "", email: "" };
const fields = [
  { key: "roll", label: "Roll number", type: "text" },
  { key: "name", label: "Full name", type: "text" },
  { key: "course", label: "Course", type: "text" },
  { key: "email", label: "Email", type: "email" },
];

function loadStudents() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || [];
  } catch {
    return [];
  }
}

export default function StudentManager() {
  const [students, setStudents] = useState(loadStudents);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(students));
    } catch {
      // Storage unavailable: data lasts until reload
    }
  }, [students]);

  function resetForm() {
    setForm(empty);
    setEditingId(null);
    setError("");
  }

  function handleSubmit(e) {
    e.preventDefault();
    const clean = Object.fromEntries(
      fields.map(({ key }) => [key, form[key].trim()])
    );

    if (Object.values(clean).some((v) => !v)) {
      setError("Please fill in every field.");
      return;
    }
    const duplicate = students.some(
      (s) => s.id !== editingId && s.roll.toLowerCase() === clean.roll.toLowerCase()
    );
    if (duplicate) {
      setError("A student with this roll number already exists.");
      return;
    }

    if (editingId) {
      setStudents(
        students.map((s) => (s.id === editingId ? { ...s, ...clean } : s))
      );
    } else {
      setStudents([...students, { id: Date.now(), ...clean }]);
    }
    resetForm();
  }

  function startEdit({ id, ...data }) {
    setEditingId(id);
    setForm(data);
    setError("");
  }

  function deleteStudent(student) {
    if (!window.confirm(`Delete ${student.name}?`)) return;
    setStudents(students.filter((s) => s.id !== student.id));
    if (student.id === editingId) resetForm();
  }

  const query = search.trim().toLowerCase();
  const visible = students.filter((s) =>
    fields.some(({ key }) => s[key].toLowerCase().includes(query))
  );

  return (
    <main className="students">
      <h1>Student management</h1>

      <form className="student-form" onSubmit={handleSubmit}>
        {fields.map(({ key, label, type }) => (
          <label key={key}>
            {label}
            <input
              type={type}
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            />
          </label>
        ))}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="actions">
          <button type="submit" className="primary">
            {editingId ? "Save changes" : "Add student"}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm}>Cancel</button>
          )}
        </div>
      </form>

      <input
        className="search"
        type="search"
        placeholder="Search students"
        aria-label="Search students"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {fields.map((f) => <th key={f.key}>{f.label}</th>)}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((s) => (
              <tr key={s.id}>
                {fields.map((f) => <td key={f.key}>{s[f.key]}</td>)}
                <td className="actions">
                  <button onClick={() => startEdit(s)}>Edit</button>
                  <button className="danger" onClick={() => deleteStudent(s)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {visible.length === 0 && <p className="empty">No students to show.</p>}
      <p className="count">Total students: {students.length}</p>
    </main>
  );
}