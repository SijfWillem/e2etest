import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { generateTest } from '@/lib/ollama'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { projectId, pageUrl, domStructure, screenshot, description, model } = body

  if (!projectId || !pageUrl || !domStructure || !description) {
    return NextResponse.json(
      { error: 'projectId, pageUrl, domStructure, and description are required' },
      { status: 400 }
    )
  }

  const project = await prisma.project.findUnique({ where: { id: projectId } })
  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  try {
    const generatedCode = await generateTest(
      pageUrl,
      domStructure,
      screenshot || null,
      description,
      model
    )

    const test = await prisma.test.create({
      data: {
        projectId,
        pageUrl,
        description,
        generatedCode,
      },
    })

    return NextResponse.json({ test, generatedCode })
  } catch (error) {
    return NextResponse.json(
      { error: `Generation failed: ${error}` },
      { status: 500 }
    )
  }
}
