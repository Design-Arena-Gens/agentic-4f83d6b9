'use client'

import { useState } from 'react'

export default function Home() {
  const [prompt, setPrompt] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [progress, setProgress] = useState('')

  const generateVideo = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt')
      return
    }

    setLoading(true)
    setError('')
    setVideoUrl('')
    setProgress('Initializing video generation...')

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to generate video')
      }

      const data = await response.json()

      if (data.id) {
        setProgress('Video generation started. Polling for results...')
        pollForVideo(data.id)
      } else if (data.url) {
        setVideoUrl(data.url)
        setProgress('Video generated successfully!')
      }
    } catch (err: any) {
      setError(err.message || 'Failed to generate video')
      setLoading(false)
    }
  }

  const pollForVideo = async (id: string) => {
    const maxAttempts = 60
    let attempts = 0

    const poll = async () => {
      try {
        const response = await fetch(`/api/status?id=${id}`)
        const data = await response.json()

        if (data.status === 'succeeded' && data.url) {
          setVideoUrl(data.url)
          setProgress('Video generated successfully!')
          setLoading(false)
        } else if (data.status === 'failed') {
          setError('Video generation failed')
          setLoading(false)
        } else if (attempts < maxAttempts) {
          attempts++
          setProgress(`Generating video... (${attempts}/${maxAttempts})`)
          setTimeout(poll, 2000)
        } else {
          setError('Video generation timed out')
          setLoading(false)
        }
      } catch (err) {
        setError('Failed to check video status')
        setLoading(false)
      }
    }

    poll()
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-white mb-4 drop-shadow-lg">
            AI Video Generator
          </h1>
          <p className="text-xl text-purple-200">
            Transform your ideas into stunning videos with AI
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20">
          <div className="mb-6">
            <label className="block text-white text-lg font-semibold mb-3">
              Describe your video
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="E.g., A serene sunset over ocean waves, birds flying in slow motion..."
              className="w-full h-32 px-4 py-3 rounded-xl bg-white/20 text-white placeholder-purple-200 border border-white/30 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent resize-none"
              disabled={loading}
            />
          </div>

          <button
            onClick={generateVideo}
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:from-gray-500 disabled:to-gray-600 text-white font-bold py-4 px-8 rounded-xl transition-all duration-200 transform hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed shadow-lg"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generating Video...
              </span>
            ) : (
              'Generate Video'
            )}
          </button>

          {progress && (
            <div className="mt-6 p-4 bg-blue-500/20 border border-blue-400/30 rounded-xl">
              <p className="text-blue-200 text-center">{progress}</p>
            </div>
          )}

          {error && (
            <div className="mt-6 p-4 bg-red-500/20 border border-red-400/30 rounded-xl">
              <p className="text-red-200 text-center">{error}</p>
            </div>
          )}

          {videoUrl && (
            <div className="mt-8">
              <h2 className="text-2xl font-bold text-white mb-4 text-center">
                Your Generated Video
              </h2>
              <div className="rounded-xl overflow-hidden shadow-2xl">
                <video
                  src={videoUrl}
                  controls
                  autoPlay
                  loop
                  className="w-full"
                >
                  Your browser does not support the video tag.
                </video>
              </div>
              <div className="mt-4 text-center">
                <a
                  href={videoUrl}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-6 rounded-xl transition-colors duration-200"
                >
                  Download Video
                </a>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 text-center text-purple-200 text-sm">
          <p>Powered by AI | Create unlimited videos</p>
        </div>
      </div>
    </main>
  )
}
