import { NextRequest, NextResponse } from 'next/server'
import Replicate from 'replicate'

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json()

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      )
    }

    const replicateToken = process.env.REPLICATE_API_TOKEN

    if (!replicateToken) {
      // Return a mock response for demo purposes
      return NextResponse.json({
        url: 'https://replicate.delivery/pbxt/sample-video.mp4',
        demo: true
      })
    }

    const replicate = new Replicate({
      auth: replicateToken,
    })

    // Using Zeroscope v2 XL for text-to-video generation
    const output = await replicate.run(
      "anotherjesse/zeroscope-v2-xl:9f747673945c62801b13b84701c783929c0ee784e4748ec062204894dda1a351",
      {
        input: {
          prompt: prompt,
          num_frames: 24,
          num_inference_steps: 50,
        }
      }
    ) as any

    if (output && Array.isArray(output) && output.length > 0) {
      return NextResponse.json({ url: output[0] })
    } else if (output) {
      return NextResponse.json({ url: output })
    }

    return NextResponse.json(
      { error: 'Failed to generate video' },
      { status: 500 }
    )
  } catch (error: any) {
    console.error('Error generating video:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
