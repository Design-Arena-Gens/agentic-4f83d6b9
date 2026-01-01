import { NextRequest, NextResponse } from 'next/server'
import Replicate from 'replicate'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Prediction ID is required' },
        { status: 400 }
      )
    }

    const replicateToken = process.env.REPLICATE_API_TOKEN

    if (!replicateToken) {
      return NextResponse.json({
        status: 'succeeded',
        url: 'https://replicate.delivery/pbxt/sample-video.mp4'
      })
    }

    const replicate = new Replicate({
      auth: replicateToken,
    })

    const prediction = await replicate.predictions.get(id)

    return NextResponse.json({
      status: prediction.status,
      url: prediction.output,
    })
  } catch (error: any) {
    console.error('Error checking status:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
