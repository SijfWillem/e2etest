import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { writeFile, mkdir } from 'fs/promises'
import { join, dirname } from 'path'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()
  const { fileName } = body

  const test = await prisma.test.findUnique({
    where: { id },
    include: { project: true },
  })

  if (!test) {
    return NextResponse.json({ error: 'Test not found' }, { status: 404 })
  }

  const filePath = join(test.project.outputFolder, fileName || `test-${id}.spec.ts`)

  try {
    await mkdir(dirname(filePath), { recursive: true })
    await writeFile(filePath, test.generatedCode, 'utf-8')

    await prisma.test.update({
      where: { id },
      data: { filePath },
    })

    return NextResponse.json({ success: true, filePath })
  } catch (error) {
    return NextResponse.json(
      { error: `Failed to save file: ${error}` },
      { status: 500 }
    )
  }
}
