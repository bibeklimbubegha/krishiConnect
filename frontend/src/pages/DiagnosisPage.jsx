import { useCallback, useMemo, useRef, useState } from 'react'
import { ImageUp, Sparkles, X, ShieldCheck, AlertTriangle } from 'lucide-react'
import Spinner from '../components/Spinner.jsx'
import { api } from '../lib/api.js'

function clampPercent(n) {
  if (!Number.isFinite(n)) return 0
  return Math.max(0, Math.min(100, n))
}

export default function DiagnosisPage() {
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const pickFile = () => inputRef.current?.click()

  const clear = () => {
    setFile(null)
    setPreviewUrl('')
    setError('')
    setResult(null)
    setLoading(false)
    if (inputRef.current) inputRef.current.value = ''
  }

  const setPickedFile = useCallback((f) => {
    if (!f) return
    if (!f.type?.startsWith('image/')) {
      setError('Please upload an image file (jpg, png, webp).')
      return
    }
    setError('')
    setResult(null)
    setFile(f)
    const url = URL.createObjectURL(f)
    setPreviewUrl(url)
  }, [])

  const onDrop = useCallback(
    (e) => {
      e.preventDefault()
      setDragOver(false)
      const f = e.dataTransfer.files?.[0]
      setPickedFile(f)
    },
    [setPickedFile],
  )

  const onChoose = (e) => {
    const f = e.target.files?.[0]
    setPickedFile(f)
  }

  async function runDiagnosis() {
    if (!file) return
    setLoading(true)
    setError('')
    setResult(null)

    try {
      // Expected backend shape (recommended):
      // POST /api/diagnose/ (multipart with 'image') -> { label, confidence_percent }
      const fd = new FormData()
      fd.append('image', file)
      const res = await api.post('/api/diagnose/', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      const label = res.data?.label || res.data?.predicted_disease_name
      const conf =
        res.data?.confidence_percent ??
        (res.data?.confidence_score != null
          ? Number(res.data.confidence_score) * 100
          : undefined)

      if (!label || conf == null) {
        throw new Error('Unexpected response from server.')
      }

      setResult({ label, confidence_percent: Number(conf) })
    } catch (e) {
      setError(
        e?.response?.data?.detail ||
          e?.message ||
          'Diagnosis failed. Check backend endpoint and CORS.',
      )
    } finally {
      setLoading(false)
    }
  }

  const confidenceBar = useMemo(() => {
    if (!result) return 0
    return clampPercent(result.confidence_percent)
  }, [result])

  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-emerald-100 bg-white/80 p-6 shadow-sm">
        <p className="text-base font-semibold text-slate-900">Leaf disease check</p>
        <p className="mt-1 text-sm text-slate-600">
          Take a clear photo of the leaf (good light, close-up) and upload it.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl border border-emerald-100 bg-emerald-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
              <ShieldCheck className="h-5 w-5" />
              Privacy
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Your image is used only to generate a result for this project demo.
            </p>
          </div>
          <div className="rounded-3xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
              <AlertTriangle className="h-5 w-5" />
              Note
            </div>
            <p className="mt-1 text-sm text-amber-900/80">
              This is an assistive tool—confirm with an expert if unsure.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div
            onDragEnter={() => setDragOver(true)}
            onDragOver={(e) => {
              e.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            className={[
              'rounded-3xl border bg-white/80 p-7 shadow-sm transition',
              dragOver
                ? 'border-emerald-400 ring-4 ring-emerald-100'
                : 'border-emerald-100',
            ].join(' ')}
          >
            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-700">
                <ImageUp className="h-7 w-7" />
              </div>
              <p className="mt-4 text-base font-semibold text-slate-900">
                Drag & drop the leaf photo here
              </p>
              <p className="mt-1 text-sm text-slate-600">
                or tap “Choose image”
              </p>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={pickFile}
                  className="inline-flex items-center justify-center rounded-2xl bg-emerald-700 px-5 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-emerald-800 focus:outline-none focus:ring-4 focus:ring-emerald-200/60"
                >
                  Choose image
                </button>
                <button
                  onClick={runDiagnosis}
                  disabled={!file || loading}
                  className={[
                    'inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-base font-semibold shadow-sm focus:outline-none focus:ring-4',
                    !file || loading
                      ? 'bg-slate-200 text-slate-500'
                      : 'bg-slate-900 text-white hover:bg-slate-800 focus:ring-slate-200/80',
                  ].join(' ')}
                >
                  <Sparkles className="h-5 w-5" />
                  Get result
                </button>
              </div>

              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onChoose}
              />

              {error ? (
                <div className="mt-5 w-full rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-base text-rose-800">
                  {error}
                </div>
              ) : null}

              {loading ? (
                <div className="mt-5">
                  <Spinner label="Analyzing image…" />
                </div>
              ) : null}

              {file ? (
                <div className="mt-6 w-full">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-600">
                      Selected: <span className="text-slate-900">{file.name}</span>
                    </p>
                    <button
                      onClick={clear}
                      className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <X className="h-4 w-4" />
                      Clear
                    </button>
                  </div>
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Leaf preview"
                      className="mt-4 h-72 w-full rounded-3xl object-cover ring-1 ring-emerald-100"
                    />
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="rounded-3xl border border-emerald-100 bg-white/80 p-7 shadow-sm">
            <p className="text-base font-semibold text-slate-900">Result</p>
            <p className="mt-1 text-sm text-slate-600">
              The prediction will appear here after analysis.
            </p>

            {result ? (
              <div className="mt-6 rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-5">
                <p className="text-sm font-semibold text-emerald-900">
                  Top prediction
                </p>
                <p className="mt-1 text-xl font-semibold text-slate-900">
                  {result.label}
                </p>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm text-slate-600">
                    <span>Confidence</span>
                    <span className="font-semibold text-slate-900">
                      {clampPercent(result.confidence_percent).toFixed(2)}%
                    </span>
                  </div>
                  <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-emerald-100">
                    <div
                      className="h-full rounded-full bg-emerald-600"
                      style={{ width: `${confidenceBar}%` }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-6 rounded-3xl border border-dashed border-emerald-200 bg-white px-5 py-10 text-center text-base text-slate-500">
                Upload a leaf photo and tap “Get result”.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

