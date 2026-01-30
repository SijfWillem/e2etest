import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const tests = await prisma.test.findMany({
    where: { projectId: id },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(tests)
}
