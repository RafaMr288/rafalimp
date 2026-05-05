'use client'

import { useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'

export default function AdminPage() {
  const [preview, setPreview] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)
  const [fields, setFields] = useState({ name: '', price: '', old_price: '' })
  const fileRef = useRef(null)
  const fileSelected = useRef(null)

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }

  const handleField = (e) => {
    const { name, value } = e.target
    setFields((prev) => ({ ...prev, [name]: value }))
  }

  const handleFile = (file) => {
    if (!file) return
    fileSelected.current = file
    setPreview(URL.createObjectURL(file))
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) handleFile(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!fileSelected.current) { showToast('Selecione uma imagem', 'error'); return }

    const price = parseFloat(fields.price.replace(',', '.'))
    const old_price = fields.old_price ? parseFloat(fields.old_price.replace(',', '.')) : null

    if (isNaN(price) || price <= 0) { showToast('Preço inválido', 'error'); return }

    setLoading(true)

    const ext = fileSelected.current.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('products')
      .upload(fileName, fileSelected.current, { cacheControl: '3600', upsert: false })

    if (uploadError) {
      showToast('Erro ao enviar imagem', 'error')
      setLoading(false)
      return
    }

    const { data: urlData } = supabase.storage.from('products').getPublicUrl(fileName)

    const { error } = await supabase.from('products').insert([{
      name: fields.name.trim(),
      price,
      old_price,
      image_url: urlData.publicUrl,
    }])

    if (error) {
      showToast('Erro ao salvar produto', 'error')
    } else {
      showToast('Produto cadastrado com sucesso! 🚀')
      setFields({ name: '', price: '', old_price: '' })
      setPreview(null)
      fileSelected.current = null
      if (fileRef.current) fileRef.current.value = ''
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">

      {/* Toast */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-3 rounded-2xl px-5 py-3.5 text-sm font-semibold shadow-2xl transition-all ${
          toast.type === 'error'
            ? 'bg-red-500/10 border border-red-500/30 text-red-400'
            : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
        }`}>
          <span>{toast.type === 'error' ? '✕' : '✓'}</span>
          {toast.msg}
        </div>
      )}

      <div className="w-full max-w-lg">

        {/* Header */}
        <div className="mb-8 text-center">
          <span className="mb-3 inline-block rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-indigo-400">
            Painel Admin
          </span>
          <h1 className="text-3xl font-black text-white">Cadastrar Produto</h1>
          <p className="mt-1 text-sm text-zinc-500">Preencha os dados e envie a imagem</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Upload imagem */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
            className={`relative cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed transition-all ${
              dragOver
                ? 'border-indigo-500 bg-indigo-500/10'
                : preview
                ? 'border-white/10'
                : 'border-white/10 bg-white/5 hover:border-indigo-500/50 hover:bg-white/10'
            }`}
            style={{ minHeight: '180px' }}
          >
            {preview ? (
              <>
                <img src={preview} alt="Preview" className="w-full object-contain rounded-2xl" style={{ maxHeight: '260px' }} />
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 hover:opacity-100 transition rounded-2xl">
                  <p className="text-sm font-semibold text-white">Clique para trocar</p>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 p-10 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 text-2xl">🖼️</div>
                <p className="text-sm font-semibold text-zinc-300">Arraste ou clique para enviar</p>
                <p className="text-xs text-zinc-600">PNG, JPG, WEBP até 10MB</p>
              </div>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files[0])}
            />
          </div>

          {/* Nome */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Nome do produto *</label>
            <input
              name="name"
              value={fields.name}
              onChange={handleField}
              placeholder="Ex: Tênis Runner Pro X"
              required
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
            />
          </div>

          {/* Preços */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Preço *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-500">R$</span>
                <input
                  name="price"
                  value={fields.price}
                  onChange={handleField}
                  placeholder="0,00"
                  required
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-9 pr-4 text-sm text-white placeholder-zinc-600 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Preço original</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-500">R$</span>
                <input
                  name="old_price"
                  value={fields.old_price}
                  onChange={handleField}
                  placeholder="0,00"
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-9 pr-4 text-sm text-white placeholder-zinc-600 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                />
              </div>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-indigo-600 py-3.5 text-sm font-black text-white transition-all hover:bg-indigo-500 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                </svg>
                Enviando...
              </span>
            ) : (
              '🚀 Cadastrar Produto'
            )}
          </button>

        </form>
      </div>
    </div>
  )
}