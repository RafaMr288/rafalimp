'use client'

import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'

export default function Home() {
  const [products, setProducts] = useState([])
  const [status, setStatus] = useState('idle')
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [search, setSearch] = useState('')

  const loadProducts = useCallback(async () => {
    setStatus('loading')
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) { setStatus('error'); return }
    setProducts(data ?? [])
    setStatus('success')
  }, [])

  useEffect(() => { loadProducts() }, [loadProducts])

  const formatPrice = (value) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  const addToCart = (product) => {
    setCart((prev) => {
      const exists = prev.find((i) => i.id === product.id)
      if (exists) return prev.map((i) => i.id === product.id ? { ...i, qty: i.qty + 1 } : i)
      return [...prev, { ...product, qty: 1 }]
    })
  }

  const removeFromCart = (id) => setCart((prev) => prev.filter((i) => i.id !== id))

  const updateQty = (id, qty) => {
    if (qty < 1) { removeFromCart(id); return }
    setCart((prev) => prev.map((i) => i.id === id ? { ...i, qty } : i))
  }

  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0)
  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0)

  const sendToWhatsapp = () => {
    if (cart.length === 0) return
    const lines = cart.map((i) => `• ${i.qty}x ${i.name} — ${formatPrice(i.price * i.qty)}`)
    const msg = `Olá! Gostaria de fazer um pedido na RafaLimp:\n\n${lines.join('\n')}\n\n*Total: ${formatPrice(cartTotal)}*`
    window.open(`https://wa.me/5519994378031?text=${encodeURIComponent(msg)}`, '_blank')
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">

      {/* NAVBAR */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">

          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white font-black text-sm shadow">
              RL
            </div>
            <div>
              <h1 className="text-base font-black tracking-tight text-gray-900 leading-none">RafaLimp</h1>
              <p className="text-[10px] text-gray-400 leading-none mt-0.5">Distribuidora</p>
            </div>
          </div>

          {/* Carrinho */}
          <button
            onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-all active:scale-95 shadow-sm"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span className="hidden sm:inline">Carrinho</span>
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-black text-white shadow">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* HERO */}
      <section className="bg-white border-b border-gray-100 px-4 py-10 text-center">
        <div className="mx-auto max-w-xl">
          <span className="mb-3 inline-block rounded-full bg-blue-50 border border-blue-100 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-blue-600">
            Distribuidora RafaLimp
          </span>
          <h2 className="mb-2 text-3xl font-black leading-tight tracking-tight text-gray-900 sm:text-4xl">
            Produtos de limpeza<br />
            <span className="text-blue-600">com qualidade e preço justo</span>
          </h2>
          <p className="text-sm text-gray-500">Escolha os produtos, adicione ao carrinho e finalize pelo WhatsApp</p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-6">

        {/* BUSCA */}
        <div className="mb-6">
          <div className="relative">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Buscar produto..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 py-3 text-sm text-gray-800 placeholder-gray-400 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition shadow-sm"
            />
          </div>
        </div>

        {/* ERRO */}
        {status === 'error' && (
          <div className="flex flex-col items-center gap-3 py-20 text-center">
            <p className="text-red-500 text-sm">Erro ao carregar produtos.</p>
            <button onClick={loadProducts} className="rounded-xl bg-gray-100 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200 transition">
              Tentar novamente
            </button>
          </div>
        )}

        {/* SKELETON */}
        {status === 'loading' && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse overflow-hidden rounded-2xl bg-white border border-gray-100 shadow-sm">
                <div className="bg-gray-100" style={{ aspectRatio: '4/3' }} />
                <div className="space-y-2 p-3">
                  <div className="h-3 w-3/4 rounded-lg bg-gray-100" />
                  <div className="h-4 w-1/2 rounded-lg bg-gray-100" />
                  <div className="h-9 w-full rounded-xl bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* GRID */}
        {status === 'success' && filtered.length > 0 && (
          <>
            <p className="mb-4 text-xs text-gray-400">
              {filtered.length} produto{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {filtered.map((p) => {
                const inCart = cart.find((i) => i.id === p.id)
                const discount = p.old_price ? Math.round((1 - p.price / p.old_price) * 100) : null

                return (
                  <div
                    key={p.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                  >
                    {/* Imagem */}
                    <div className="relative w-full overflow-hidden bg-gray-50" style={{ aspectRatio: '4/3' }}>
                      <img
                        src={p.image_url}
                        alt={p.name}
                        className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                      />
                      {discount && (
                        <span className="absolute left-2 top-2 rounded-lg bg-red-500 px-2 py-0.5 text-[10px] font-black text-white shadow">
                          -{discount}%
                        </span>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex flex-1 flex-col p-3">
                      <h2 className="line-clamp-2 text-xs font-semibold leading-snug text-gray-800 sm:text-sm" title={p.name}>
                        {p.name}
                      </h2>

                      <div className="mt-auto pt-2">
                        {p.old_price && (
                          <p className="text-[10px] text-gray-400 line-through">{formatPrice(p.old_price)}</p>
                        )}
                        <p className="text-base font-black text-blue-600">{formatPrice(p.price)}</p>

                        <button
                          onClick={() => addToCart(p)}
                          className={`mt-2 w-full rounded-xl py-2 text-xs font-bold transition-all active:scale-95 sm:text-sm ${
                            inCart
                              ? 'bg-green-50 text-green-600 border border-green-200 hover:bg-green-100'
                              : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
                          }`}
                        >
                          {inCart ? `✓ Adicionado (${inCart.qty})` : '+ Adicionar'}
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        {/* VAZIO */}
        {status === 'success' && filtered.length === 0 && (
          <div className="py-24 text-center">
            <p className="text-4xl mb-3">🔍</p>
            <p className="text-gray-500 text-sm">Nenhum produto encontrado.</p>
            {search && (
              <button onClick={() => setSearch('')} className="mt-3 text-blue-500 text-sm hover:underline">
                Limpar busca
              </button>
            )}
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="border-t border-gray-100 bg-white py-6 text-center">
        <p className="text-xs text-gray-400">© 2025 RafaLimp Distribuidora · Todos os direitos reservados</p>
      </footer>

      {/* CARRINHO SIDEBAR */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setCartOpen(false)} />

          <div className="relative flex h-full w-full max-w-sm flex-col bg-white shadow-2xl sm:max-w-md">

            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div>
                <h2 className="text-base font-black text-gray-900">Seu Carrinho</h2>
                <p className="text-xs text-gray-400">{cartCount} item{cartCount !== 1 ? 's' : ''}</p>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="rounded-xl bg-gray-100 p-2 text-gray-500 hover:bg-gray-200 transition"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Itens */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-3 text-center py-20">
                  <div className="text-5xl">🛒</div>
                  <p className="text-gray-400 text-sm">Seu carrinho está vazio.</p>
                  <button
                    onClick={() => setCartOpen(false)}
                    className="mt-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition"
                  >
                    Ver produtos
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="flex gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3">
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="h-14 w-14 rounded-lg object-contain bg-white border border-gray-100 shrink-0"
                    />
                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <p className="truncate text-xs font-semibold text-gray-800 sm:text-sm">{item.name}</p>
                      <p className="text-sm font-black text-blue-600">{formatPrice(item.price * item.qty)}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <button
                          onClick={() => updateQty(item.id, item.qty - 1)}
                          className="h-6 w-6 rounded-lg bg-gray-200 text-gray-700 text-sm font-bold hover:bg-gray-300 transition flex items-center justify-center"
                        >−</button>
                        <span className="text-sm font-semibold w-4 text-center text-gray-800">{item.qty}</span>
                        <button
                          onClick={() => updateQty(item.id, item.qty + 1)}
                          className="h-6 w-6 rounded-lg bg-gray-200 text-gray-700 text-sm font-bold hover:bg-gray-300 transition flex items-center justify-center"
                        >+</button>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="ml-auto text-xs text-red-400 hover:text-red-600 transition"
                        >Remover</button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="border-t border-gray-100 px-5 py-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Total</span>
                  <span className="text-xl font-black text-gray-900">{formatPrice(cartTotal)}</span>
                </div>
                <button
                  onClick={sendToWhatsapp}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-500 py-3.5 text-sm font-black text-white hover:bg-green-600 transition-all active:scale-95 shadow"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  Finalizar pelo WhatsApp
                </button>
                <button
                  onClick={() => setCart([])}
                  className="w-full text-xs text-gray-400 hover:text-red-500 transition"
                >
                  Limpar carrinho
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}