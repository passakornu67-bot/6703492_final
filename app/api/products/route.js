import { NextResponse } from "next/server";
import { auth } from "../../auth";
import prisma from "../../../lib/prisma";

// GET /api/products  -> ดึงสินค้าทั้งหมด
export async function GET() {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const products = await prisma.product.findMany({
    orderBy: { id: "asc" },
  });

  return NextResponse.json(products);
}

// POST /api/products  -> เพิ่มสินค้าใหม่
export async function POST(req) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name, price } = await req.json();

  if (!name || price === undefined || price === null) {
    return NextResponse.json(
      { error: "Name and price are required" },
      { status: 400 }
    );
  }

  const product = await prisma.product.create({
    data: {
      name,
      price: parseFloat(price),
    },
  });

  return NextResponse.json(product, { status: 201 });
}
