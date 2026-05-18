/**
 * Claude AI content generation engine
 * Uses claude-haiku-3 (free tier via Anthropic API)
 * Generates platform-optimized freelance content from uploaded files
 */

import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export type Platform = 'linkedin' | 'facebook' | 'instagram' | 'fiverr' | 'upwork' | 'freelancer'
export type ContentVariant = 'client-focused' | 'portfolio' | 'recruitment' | 'technical' | 'viral'

export interface GeneratedContent {
  platform: Platform
  variant: ContentVariant
  title: string
  body: string
  hashtags: string[]
  cta: string
  seoKeywords: string[]
  estimatedEngagement: 'low' | 'medium' | 'high'
  wordCount: number
  charCount: number
}

export interface GenerationResult {
  projectTitle: string
  projectSummary: string
  techStack: string[]
  domain: string
  content: GeneratedContent[]
  generatedAt: string
}

const PLATFORM_INSTRUCTIONS: Record<Platform, string> = {
  linkedin: `LinkedIn — Professional network. Use authority-positioning language. Lead with impact metric or result. 
    Format: Hook (1-2 lines) → Story/Context (3-5 lines) → Key insight → CTA. 
    Max 1300 chars. No markdown. Use line breaks for readability. 
    Tone: Confident, professional, thought-leader. Avoid jargon overload.`,

  facebook: `Facebook — Community & conversation. Lead with a relatable question or bold statement.
    Format: Engaging opener → Brief project description → What problem it solves → Invite discussion.
    Max 400 chars for best reach. Conversational, warm, approachable.
    End with a question to spark comments.`,

  instagram: `Instagram — Visual-first, short punchy caption.
    Format: Strong first line (hook before "more" cutoff) → 2-3 lines of value → Hashtags on new lines.
    Caption max 150 chars before break. Energetic but professional. Use relevant emojis sparingly (max 3).
    30 hashtags maximum, mix of niche + broad.`,

  fiverr: `Fiverr — Service marketplace. Client conversion focused.
    Format: Service headline → What the client gets → Your unique advantage → Deliverables → CTA.
    Emphasize: fast delivery, professional quality, revision policy, clear scope.
    Tone: Client-focused, trustworthy, results-oriented. Max 1200 chars.`,

  upwork: `Upwork — Professional freelance platform. Authority + expertise positioning.
    Format: Professional summary → Specific skills demonstrated → Project outcome → Invitation to connect.
    Mention: years of experience, specific tools/technologies, measurable outcomes.
    Tone: Expert consultant, not job seeker. Max 1000 chars.`,

  freelancer: `Freelancer.com — Bid-oriented portfolio showcase.
    Format: Expertise statement → Project description → Technical highlights → Competitive advantage → CTA.
    Emphasize: proven results, technical depth, competitive pricing mindset.
    Tone: Competent, reliable, results-focused. Max 800 chars.`,
}

const VARIANT_INSTRUCTIONS: Record<ContentVariant, string> = {
  'client-focused':  'Frame everything from the CLIENT perspective. Lead with problems solved, ROI, business value. Minimize technical jargon. Emphasize reliability, timeline, communication.',
  'portfolio':       'Showcase this as portfolio evidence of skill. Lead with what was built, technologies used, complexity level. Demonstrate depth of expertise.',
  'recruitment':     'Position for business development and attracting high-value clients. Emphasize thought leadership, unique methodology, competitive edge.',
  'technical':       'Deep technical content for engineering audience. Include specific algorithms, tools, methodologies. Show intellectual depth and domain mastery.',
  'viral':           'Maximum engagement potential. Use curiosity gap, surprising insight, or contrarian angle. Highly shareable framing. Personal story element if possible.',
}

export async function generateContent(
  extractedText: string,
  platforms: Platform[],
  variants: ContentVariant[],
  userContext: string = ''
): Promise<GenerationResult> {

  const systemPrompt = `You are an expert content strategist for a senior freelance engineer with 7+ years in mechatronics, robotics, MATLAB, biomedical engineering, and control systems.

Your job: analyze uploaded project content and generate platform-optimized freelance content that attracts clients, builds authority, and drives engagement.

User context: ${userContext}

CRITICAL RULES:
- Never fabricate metrics or client results
- All content must be authentic to the actual project described
- Optimize for each platform's actual algorithm and user behavior
- Return ONLY valid JSON, no markdown fences, no explanation outside JSON`

  const contentRequests = platforms.flatMap(platform =>
    variants.map(variant => ({ platform, variant }))
  )

  const userPrompt = `Analyze this project content and generate optimized posts.

PROJECT CONTENT:
${extractedText.slice(0, 4000)}

Generate content for these platform+variant combinations:
${contentRequests.map(r => `- ${r.platform} / ${r.variant}`).join('\n')}

Platform guidelines:
${platforms.map(p => `${p.toUpperCase()}: ${PLATFORM_INSTRUCTIONS[p]}`).join('\n\n')}

Variant guidelines:
${variants.map(v => `${v.toUpperCase()}: ${VARIANT_INSTRUCTIONS[v]}`).join('\n\n')}

Return this exact JSON structure:
{
  "projectTitle": "concise project name",
  "projectSummary": "2-3 sentence technical summary",
  "techStack": ["tool1", "tool2"],
  "domain": "engineering domain (e.g. Control Systems, Biomedical, Robotics)",
  "content": [
    {
      "platform": "linkedin",
      "variant": "client-focused",
      "title": "post title or headline",
      "body": "full post body text",
      "hashtags": ["hashtag1", "hashtag2"],
      "cta": "call to action text",
      "seoKeywords": ["keyword1", "keyword2"],
      "estimatedEngagement": "high",
      "wordCount": 150,
      "charCount": 900
    }
  ]
}`

  const response = await client.messages.create({
    model: 'claude-haiku-4-5',
    max_tokens: 4096,
    messages: [{ role: 'user', content: userPrompt }],
    system: systemPrompt,
  })

  const rawText = response.content[0].type === 'text' ? response.content[0].text : ''

  let parsed: Omit<GenerationResult, 'generatedAt'>
  try {
    // Strip any accidental markdown fences
    const clean = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
    parsed = JSON.parse(clean)
  } catch {
    throw new Error('AI returned malformed JSON. Try again or reduce file size.')
  }

  return { ...parsed, generatedAt: new Date().toISOString() }
}

export async function extractTextSummary(rawText: string): Promise<string> {
  const response = await client.messages.create({
    model: 'claude-haiku-4-5',
    max_tokens: 512,
    messages: [{
      role: 'user',
      content: `Summarize this engineering project document in 5-8 key points for content generation. Be technical and specific. Document:\n\n${rawText.slice(0, 3000)}`
    }],
  })
  return response.content[0].type === 'text' ? response.content[0].text : rawText.slice(0, 500)
}
