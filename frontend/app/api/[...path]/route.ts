import { NextRequest, NextResponse } from 'next/server';

const BACKEND = process.env.BACKEND_URL || 'http://localhost:5000';

async function proxy(req: NextRequest, path: string[]) {
  const url = `${BACKEND}/api/${path.join('/')}`;
  const init: RequestInit = { method: req.method };

  if (req.method !== 'GET' && req.method !== 'DELETE') {
    init.headers = { 'Content-Type': 'application/json' };
    init.body = await req.text();
  }

  const res = await fetch(url, init);
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}

type Params = Promise<{ path: string[] }>;

export async function GET(req: NextRequest, { params }: { params: Params }) {
  return proxy(req, (await params).path);
}
export async function POST(req: NextRequest, { params }: { params: Params }) {
  return proxy(req, (await params).path);
}
export async function PATCH(req: NextRequest, { params }: { params: Params }) {
  return proxy(req, (await params).path);
}
export async function DELETE(req: NextRequest, { params }: { params: Params }) {
  return proxy(req, (await params).path);
}
