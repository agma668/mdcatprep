import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/service'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  // Public endpoint: callers may only request published questions. Never let a
  // query parameter select draft/private statuses or return answer material.
  const requestedLimit = Number.parseInt(searchParams.get('limit') || '200', 10)
  const limit = Number.isFinite(requestedLimit)
    ? Math.min(Math.max(requestedLimit, 1), 200)
    : 200

  const service = createServiceClient()
  const { data, error } = await service
    .from('questions')
    .select('id, subject, topic, question_text, option_a, option_b, option_c, option_d')
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    return NextResponse.json({ error: 'Unable to load questions' }, { status: 500 })
  }

  return NextResponse.json(data ?? [])
}
