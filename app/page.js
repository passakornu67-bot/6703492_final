"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // redirect ถ้าไม่ล็อกอิน
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return <p style={{ padding: "2rem" }}>Loading...</p>;
  }

  if (!session) {
    return null;
  }

  return (
    <main style={{ padding: "2rem" }}>
      <h1>Welcome</h1>
      <p>Logged in as: {session.user?.email}</p>

      <button onClick={() => signOut({ callbackUrl: "/login" })}>
        Logout
      </button>

      <p style={{ marginTop: "1rem" }}>
        <a href="/products">Go to Products</a>
      </p>
    </main>
  );
}
