import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET() {
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(projects)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { name, baseUrl, outputFolder } = body

  if (!name || !baseUrl || !outputFolder) {
    return NextResponse.json(
      { error: 'name, baseUrl, and outputFolder are required' },
      { status: 400 }
    )
  }

  const project = await prisma.project.create({
    data: { name, baseUrl, outputFolder },
  })
  return NextResponse.json(project, { status: 201 })
}
