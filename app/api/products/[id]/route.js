import { NextResponse } from "next/server";
import { auth } from "../../../auth";
import prisma from "../../../../lib/prisma";

// GET /api/products/:id
export async function GET(req, { params }) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = Number(params.id);

  const product = await prisma.product.findUnique({
    where: { id },
  });

  if (!product) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(product);
}

// PUT /api/products/:id
export async function PUT(req, { params }) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = Number(params.id);
  const { name, price } = await req.json();

  const product = await prisma.product.update({
    where: { id },
    data: {
      name,
      price: parseFloat(price),
    },
  });

  return NextResponse.json(product);
}

// DELETE /api/products/:id
export async function DELETE(req, { params }) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = Number(params.id);

  await prisma.product.delete({
    where: { id },
  });

  return NextResponse.json({ ok: true });
}
