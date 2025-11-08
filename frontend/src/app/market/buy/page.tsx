'use client'

import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'

interface CartItem {
  crop: string
  quantity: number
  pricePerKg: number
  totalPrice: number
}

export default function BuyCropsPage() {
  const { user, isLoaded } = useUser()
  const router = useRouter()
  
  const [availableCrops, setAvailableCrops] = useState<string[]>([])
  const [selectedCrop, setSelectedCrop] = useState('')
  const [quantity, setQuantity] = useState('')
  const [maxQuantity, setMaxQuantity] = useState(0)
  const [pricePerKg, setPricePerKg] = useState(0)
  const [cart, setCart] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  useEffect(() => {
    fetchAvailableCrops()
  }, [])

  useEffect(() => {
    if (selectedCrop) {
      fetchCropDetails(selectedCrop)
    }
  }, [selectedCrop])

  useEffect(() => {
    if (selectedCrop && quantity) {
      const totalPrice = parseFloat(quantity) * pricePerKg
      if (!isNaN(totalPrice)) {
        // Price is calculated automatically
      }
    }
  }, [selectedCrop, quantity, pricePerKg])

  const fetchAvailableCrops = async () => {
    try {
      const response = await fetch('http://localhost:8001/api/market/available-crops')
      const data = await response.json()
      
      if (data.success) {
        setAvailableCrops(data.data.map((c: any) => c.crop))
      }
    } catch (error) {
      console.error('Error fetching crops:', error)
    }
  }

  const fetchCropDetails = async (crop: string) => {
    try {
      const response = await fetch(`http://localhost:8001/api/market/crop-details/${crop}`)
      const data = await response.json()
      
      if (data.success) {
        setMaxQuantity(data.totalQuantity)
        setPricePerKg(data.priceRange.avg)
      }
    } catch (error) {
      console.error('Error fetching crop details:', error)
    }
  }

  const addToCart = () => {
    if (!selectedCrop || !quantity || parseFloat(quantity) <= 0) {
      setMessage({ type: 'error', text: 'Please select a crop and enter quantity' })
      return
    }

    if (parseFloat(quantity) > maxQuantity) {
      setMessage({ type: 'error', text: `Maximum available quantity is ${maxQuantity} kg` })
      return
    }

    const qty = parseFloat(quantity)
    const total = qty * pricePerKg

    setCart([...cart, {
      crop: selectedCrop,
      quantity: qty,
      pricePerKg: pricePerKg,
      totalPrice: total
    }])

    // Reset form
    setSelectedCrop('')
    setQuantity('')
    setMaxQuantity(0)
    setPricePerKg(0)
    
    setMessage({ type: 'success', text: 'Item added to cart' })
    setTimeout(() => setMessage(null), 3000)
  }

  const removeFromCart = (index: number) => {
    setCart(cart.filter((_, i) => i !== index))
    setMessage({ type: 'success', text: 'Item removed from cart' })
    setTimeout(() => setMessage(null), 3000)
  }

  const handleCheckout = async () => {
    if (cart.length === 0) {
      setMessage({ type: 'error', text: 'Cart is empty' })
      return
    }

    if (!user) {
      setMessage({ type: 'error', text: 'Please sign in to purchase' })
      return
    }

    setLoading(true)

    try {
      // Process each cart item as a separate purchase
      for (const item of cart) {
        const response = await fetch('http://localhost:8001/api/market/buy-crop', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            userId: user.id,
            cropName: item.crop,
            quantity: item.quantity,
            buyerName: user.fullName || user.primaryEmailAddress?.emailAddress,
            buyerEmail: user.primaryEmailAddress?.emailAddress
          })
        })

        const data = await response.json()
        if (!data.success) {
          throw new Error(data.error || 'Purchase failed')
        }
      }

      setMessage({ type: 'success', text: 'Purchase completed successfully!' })
      setCart([])
      
      // Redirect to purchase history after 2 seconds
      setTimeout(() => {
        router.push('/market/selling-history')
      }, 2000)

    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Purchase failed' })
    } finally {
      setLoading(false)
    }
  }

  const cartTotal = cart.reduce((sum, item) => sum + item.totalPrice, 0)

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2d5016]"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center text-white hover:text-emerald-400 mb-4 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-2 rounded-lg transition-all hover:bg-white/20"
          >
            <i className="fas fa-arrow-left mr-2"></i> Back
          </button>
          <h1 className="text-4xl font-bold text-white mb-2">
            <i className="fas fa-shopping-cart mr-3"></i>Buy Crops
          </h1>
          <p className="text-gray-300">Purchase crops from the marketplace</p>
        </div>

        {/* Message Alert */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.type === 'success' ? 'bg-green-500/20 border border-green-400/30 backdrop-blur-sm text-green-200' : 'bg-red-500/20 border border-red-400/30 backdrop-blur-sm text-red-200'
          }`}>
            <i className={`fas fa-${message.type === 'success' ? 'check-circle' : 'exclamation-circle'} mr-2`}></i>
            {message.text}
          </div>
        )}

        {/* Add to Cart Form */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6 mb-6">
          <h2 className="text-2xl font-semibold text-white mb-6">
            <i className="fas fa-plus-circle mr-2"></i>Add to Cart
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white">
                  <th className="border border-white/20 p-3">Crop Name</th>
                  <th className="border border-white/20 p-3">Quantity (KG)</th>
                  <th className="border border-white/20 p-3">Price (Rs/KG)</th>
                  <th className="border border-white/20 p-3">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-white/20 p-3">
                    <select
                      value={selectedCrop}
                      onChange={(e) => setSelectedCrop(e.target.value)}
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 text-white rounded-lg focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="" className="bg-gray-800">Select Crop</option>
                      {availableCrops.map(crop => (
                        <option key={crop} value={crop} className="capitalize bg-gray-800">{crop}</option>
                      ))}
                    </select>
                    {maxQuantity > 0 && (
                      <p className="text-xs text-gray-400 mt-1">Available: {maxQuantity} kg</p>
                    )}
                  </td>
                  <td className="border border-white/20 p-3">
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      step="0.01"
                      min="0"
                      max={maxQuantity}
                      placeholder={maxQuantity > 0 ? `Max: ${maxQuantity}` : 'Select crop first'}
                      disabled={!selectedCrop}
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500 disabled:opacity-50"
                    />
                  </td>
                  <td className="border border-white/20 p-3">
                    <input
                      type="text"
                      value={pricePerKg ? `₹${pricePerKg.toFixed(2)}` : '₹0.00'}
                      readOnly
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 text-gray-300 rounded-lg"
                    />
                  </td>
                  <td className="border border-white/20 p-3 text-center">
                    <button
                      onClick={addToCart}
                      disabled={!selectedCrop || !quantity || parseFloat(quantity) <= 0}
                      className="px-6 py-2 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <i className="fas fa-cart-plus mr-2"></i>Add to Cart
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Cart */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
          <h2 className="text-2xl font-semibold text-white mb-6">
            <i className="fas fa-shopping-bag mr-2"></i>Your Cart ({cart.length} items)
          </h2>

          {cart.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <i className="fas fa-shopping-cart text-6xl mb-4"></i>
              <p className="text-lg">Your cart is empty</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-white/10">
                      <th className="border border-white/20 p-3 text-left text-white">Item Name</th>
                      <th className="border border-white/20 p-3 text-left text-white">Quantity (KG)</th>
                      <th className="border border-white/20 p-3 text-left text-white">Price (Rs)</th>
                      <th className="border border-white/20 p-3 text-center text-white">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cart.map((item, index) => (
                      <tr key={index} className="hover:bg-white/10">
                        <td className="border border-white/20 p-3 capitalize font-medium text-white">
                          {item.crop}
                        </td>
                        <td className="border border-white/20 p-3 text-gray-300">
                          {item.quantity} kg
                        </td>
                        <td className="border border-white/20 p-3 text-gray-300">
                          ₹{item.totalPrice.toFixed(2)}
                          <span className="text-xs text-gray-400 block">
                            (₹{item.pricePerKg.toFixed(2)}/kg)
                          </span>
                        </td>
                        <td className="border border-white/20 p-3 text-center">
                          <button
                            onClick={() => removeFromCart(index)}
                            className="px-4 py-2 bg-gradient-to-r from-amber-600 to-amber-500 text-white rounded-lg hover:shadow-lg transition-all"
                          >
                            <i className="fas fa-trash mr-2"></i>Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-white/10 font-bold">
                      <td colSpan={2} className="border border-white/20 p-3 text-right text-white">
                        Total
                      </td>
                      <td className="border border-white/20 p-3 text-white">
                        ₹{cartTotal.toFixed(2)}
                      </td>
                      <td className="border border-white/20 p-3 text-center">
                        <button
                          onClick={handleCheckout}
                          disabled={loading}
                          className="px-6 py-2 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {loading ? (
                            <>
                              <i className="fas fa-spinner fa-spin mr-2"></i>
                              Processing...
                            </>
                          ) : (
                            <>
                              <i className="fas fa-credit-card mr-2"></i>
                              Checkout
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}



