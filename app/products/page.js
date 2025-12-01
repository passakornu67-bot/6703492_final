"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function ProductsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // form state
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // ถ้าไม่ล็อกอินให้เด้งไป /login
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  // โหลด products จาก API
  async function fetchProducts() {
    try {
      setLoading(true);
      const res = await fetch("/api/products");
      if (!res.ok) throw new Error("Failed to fetch products");
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error(err);
      setError("โหลดข้อมูลไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (status === "authenticated") {
      fetchProducts();
    }
  }, [status]);

  if (status === "loading") {
    return <p style={{ padding: "2rem" }}>Loading...</p>;
  }

  if (!session) {
    return null;
  }

  // submit form (เพิ่มหรือแก้ไข)
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const body = { name, price: Number(price) };

      let res;
      if (editingId) {
        // update
        res = await fetch(`/api/products/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      } else {
        // create
        res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Save failed");
      }

      setName("");
      setPrice("");
      setEditingId(null);
      setMessage("บันทึกสำเร็จ");
      fetchProducts();
    } catch (err) {
      console.error(err);
      setError(err.message || "เกิดข้อผิดพลาด");
    }
  }

  // กด Edit
  function handleEdit(p) {
    setEditingId(p.id);
    setName(p.name);
    setPrice(p.price);
    setMessage("");
    setError("");
  }

  // กด Delete
  async function handleDelete(id) {
    if (!confirm("ลบสินค้านี้ใช่ไหม?")) return;

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");
      setMessage("ลบสำเร็จ");
      fetchProducts();
    } catch (err) {
      console.error(err);
      setError("ลบไม่สำเร็จ");
    }
  }

  // ยกเลิกการแก้ไข
  function handleCancelEdit() {
    setEditingId(null);
    setName("");
    setPrice("");
    setMessage("");
    setError("");
  }

  return (
    <main style={{ padding: "2rem", maxWidth: 800, margin: "0 auto" }}>
      <h1>Products</h1>
      <p>Logged in as {session.user?.email}</p>

      {/* ฟอร์ม */}
      <section style={{ marginTop: "1.5rem", marginBottom: "2rem" }}>
        <h2>{editingId ? "Edit product" : "Add new product"}</h2>
        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            gap: "0.5rem",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <input
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            placeholder="Price"
            type="number"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
          <button type="submit">{editingId ? "Save" : "Add"}</button>
          {editingId && (
            <button type="button" onClick={handleCancelEdit}>
              Cancel
            </button>
          )}
        </form>

        {error && (
          <p style={{ color: "red", marginTop: "0.5rem" }}>{error}</p>
        )}
        {message && (
          <p style={{ color: "green", marginTop: "0.5rem" }}>{message}</p>
        )}
      </section>

      {/* ตารางสินค้า */}
      <section>
        <h2>Product list</h2>
        {loading ? (
          <p>Loading...</p>
        ) : products.length === 0 ? (
          <p>No products.</p>
        ) : (
          <table border="1" cellPadding="6" style={{ marginTop: "0.5rem" }}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.name}</td>
                  <td>{p.price}</td>
                  <td>
                    <button onClick={() => handleEdit(p)}>Edit</button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      style={{ marginLeft: "0.5rem" }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
