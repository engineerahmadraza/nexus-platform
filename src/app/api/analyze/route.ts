/**
 * POST /api/analyze
 * Accepts multipart file upload → extracts text → returns for content generation
 * Supports: PDF, DOCX, TXT, PNG, JPG (OCR via Claude vision)
 * Max file size: 10MB
 */

import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
const ALLOWED_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]

async function extractFromImage(buffer: Buffer, mimeType: string): Promise<string> {
  const base64 = buffer.toString('base64')
  const response = await client.messages.create({
    model: 'claude-haiku-4-5',
    max_tokens: 1024,
    messages: [{
      role: 'user',
      content: [
        {
          type: 'image',
          source: { type: 'base64', media_type: mimeType as 'image/png' | 'image/jpeg' | 'image/webp', data: base64 },
        },
        {
          type: 'text',
          text: 'Extract all text and technical information from this image. Describe any diagrams, charts, code, or engineering content you see. Be thorough and specific.',
        },
      ],
    }],
  })
  return response.content[0].type === 'text' ? response.content[0].text : ''
}

async function extractFromPDF(buffer: Buffer): Promise<string> {
  // Use Claude's PDF support directly (haiku supports PDF via base64)
  const base64 = buffer.toString('base64')
  const response = await client.messages.create({
    model: 'claude-haiku-4-5',
    max_tokens: 2048,
    messages: [{
      role: 'user',
      content: [
        {
          type: 'document',
          source: { type: 'base64', media_type: 'application/pdf', data: base64 },
        } as never,
        {
          type: 'text',
          text: 'Extract all text content, technical details, equations, figures described, and key findings from this document. Focus on: project title, objectives, methodology, tools used, results, and conclusions.',
        },
      ],
    }],
  })
  return response.content[0].type === 'text' ? response.content[0].text : ''
}

function extractFromText(buffer: Buffer): string {
  return buffer.toString('utf-8')
}

export async function POST(req: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const formData = await req.formData()
    const file = formData.get('file') as File | null

    if (!file) return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    if (file.size > MAX_FILE_SIZE) return NextResponse.json({ error: 'File too large. Max 10MB.' }, { status: 400 })
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: `Unsupported file type: ${file.type}` }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    let extractedText = ''

    if (file.type === 'application/pdf') {
      extractedText = await extractFromPDF(buffer)
    } else if (file.type.startsWith('image/')) {
      extractedText = await extractFromImage(buffer, file.type)
    } else {
      extractedText = extractFromText(buffer)
    }

    if (!extractedText.trim()) {
      return NextResponse.json({ error: 'Could not extract content from file' }, { status: 422 })
    }

    // Log file upload
    await supabase.from('file_uploads').insert({
      user_id: session.user.id,
      file_name: file.name,
      file_type: file.type,
      file_size: file.size,
      extracted_length: extractedText.length,
    })

    return NextResponse.json({
      success: true,
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
      extractedText,
      extractedLength: extractedText.length,
    })

  } catch (err: unknown) {
    console.error('[/api/analyze]', err)
    const message = err instanceof Error ? err.message : 'Analysis failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
