import React, { useState } from 'react';
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft, X } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { removeFromCart, updateQuantity } from '../Features/cart/cartSlice';
import qr from '../assets/Images/QR.jpg'
function CartPage() {
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items);
  const [showQR, setShowQR] = useState(false);

  // គណនាតម្លៃសរុប
  const total = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // បង្ហាញសារប្រសិនបើមិនទាន់មានអីវ៉ាន់ក្នុងកន្ត្រក
  if (cartItems.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 bg-gray-50/30">
        <div className="bg-white p-10 rounded-full shadow-sm mb-6">
          <ShoppingBag size={64} className="text-gray-200" />
        </div>
        <h2 className="text-2xl font-black uppercase italic tracking-tighter mb-2 text-gray-900">Your Bag is Empty</h2>
        <p className="text-gray-500 mb-8 text-center max-w-xs">
          Looks like you haven't added anything to your cart yet.
        </p>
        <Link
          to="/"
          className="flex items-center gap-2 bg-orange-600 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:bg-orange-700 transition-all active:scale-95"
        >
          <ArrowLeft size={18} /> START SHOPPING
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-20 py-12 bg-white relative">
      
      {/* --- MODAL សម្រាប់បង្ហាញ KHQR --- */}
      {showQR && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full relative shadow-2xl animate-in zoom-in duration-300">
            {/* ប៊ូតុងបិទ Modal */}
            <button 
              onClick={() => setShowQR(false)}
              className="absolute right-4 top-4 text-gray-400 hover:text-black p-2 transition-colors"
            >
              <X size={24} />
            </button>
            
            <div className="text-center">
              <h3 className="text-xl font-black uppercase italic tracking-tighter mb-6 text-gray-900">SCAN TO PAY</h3>
              
              {/* ផ្នែកបង្ហាញរូបភាព QR */}
              <div className="bg-white p-3 border-2 border-gray-100 rounded-2xl mb-6 shadow-inner flex justify-center items-center overflow-hidden">
                {/* បញ្ជាក់៖ ត្រូវដាក់រូបភាពក្នុង folder public/qr-payment.jpg */}
                <img 
                  src="/qr-payment.jpg" 
                  alt="KHQR Payment" 
                  className="w-full h-auto rounded-xl shadow-sm"
                  onError={(e) => {
                    e.target.onerror = null; 
                    e.target.src ={qr};
                  }}
                />
              </div>

              <div className="space-y-2">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">ACCOUNT NAME</p>
                  <p className="text-lg font-black text-gray-900 uppercase">SAM CHANNA</p>
                </div>
                <div className="pt-2 border-t border-gray-50">
                   <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">TOTAL PAYABLE</p>
                   <p className="text-4xl font-black text-orange-600 italic tracking-tighter">
                     ${total.toFixed(2)}
                   </p>
                </div>
              </div>

              <p className="mt-6 text-[9px] text-gray-400 font-bold uppercase tracking-widest leading-loose">
                Please scan the KHQR above <br/> to complete your payment
              </p>
            </div>
          </div>
        </div>
      )}

      {/* --- ចំណងជើងទំព័រ (Title Section) --- */}
      <div className="flex items-center gap-4 mb-10 border-b pb-6">
        <h2 className="text-3xl font-black uppercase italic tracking-tighter text-gray-900">
          My Shopping Bag
        </h2>
        <span className="bg-orange-600 text-white text-xs font-bold px-3 py-1 rounded-full">
          {cartItems.length} Items
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
        
        {/* --- ផ្នែកខាងឆ្វេង៖ បញ្ជីអីវ៉ាន់ (LEFT: CART ITEMS) --- */}
        <div className="lg:col-span-2 space-y-6">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row gap-6 p-6 bg-white border border-gray-100 rounded-2xl hover:shadow-md transition-shadow duration-300"
            >
              {/* រូបភាពផលិតផល */}
              <Link to={`/product/${item.id}`} className="shrink-0 bg-gray-50 rounded-xl p-2 flex items-center justify-center w-full sm:w-32 h-32">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-24 h-24 object-contain mix-blend-multiply"
                />
              </Link>

              {/* ព័ត៌មានផលិតផល */}
              <div className="flex-1 flex flex-col justify-between">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <Link
                      to={`/product/${item.id}`}
                      className="font-bold text-gray-900 hover:text-orange-600 transition-colors line-clamp-1 text-lg"
                    >
                      {item.title}
                    </Link>
                    <p className="text-orange-600 font-black text-xl mt-1 tracking-tighter italic">
                      ${item.price.toFixed(2)}
                    </p>
                  </div>
                  <button
                    className="text-gray-300 hover:text-red-500 transition-colors p-2 shrink-0"
                    onClick={() => dispatch(removeFromCart(item.id))}
                  >
                    <Trash2 size={20} />
                  </button>
                </div>

                {/* ប៊ូតុងបង្កើន/បន្ថយចំនួន (Quantity Controls) */}
                <div className="flex items-center justify-between mt-6">
                  <div className="flex items-center bg-gray-100 rounded-xl p-1 shadow-inner">
                    <button
                      className="p-2 rounded-lg hover:bg-white hover:shadow-sm transition-all"
                      onClick={() =>
                        dispatch(updateQuantity({ id: item.id, quantity: Math.max(1, item.quantity - 1) }))
                      }
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-12 text-center font-bold text-sm text-gray-900">{item.quantity}</span>
                    <button
                      className="p-2 rounded-lg hover:bg-white hover:shadow-sm transition-all"
                      onClick={() =>
                        dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))
                      }
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-[10px] uppercase font-bold text-gray-400 tracking-widest">Subtotal</p>
                    <p className="font-black text-gray-900 tracking-tighter text-lg">
                      $ {(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* --- ផ្នែកខាងស្តាំ៖ សេចក្តីសង្ខេបការបញ្ជាទិញ (RIGHT: ORDER SUMMARY) --- */}
        <div className="lg:col-span-1">
          <div className="bg-gray-900 text-white p-8 rounded-[2.5rem] sticky top-24 shadow-2xl shadow-gray-200 border border-white/5">
            <h3 className="text-xl font-black uppercase italic tracking-tighter mb-8 border-b border-white/10 pb-4 text-orange-500">
              Order Summary
            </h3>

            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-sm text-gray-400 font-medium tracking-wide">
                <span>Subtotal</span>
                <span className="text-white">${total.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-sm text-gray-400 font-medium tracking-wide">
                <span>Estimated Shipping</span>
                <span className="text-green-400 font-bold uppercase text-[10px] tracking-widest bg-green-400/10 px-2 py-1 rounded-md">Free</span>
              </div>

              <div className="border-t border-white/10 pt-6 flex justify-between items-end">
                <div>
                  <p className="text-[10px] uppercase font-bold text-gray-500 tracking-[0.2em] mb-1">Total Amount</p>
                  <p className="text-4xl font-black tracking-tighter italic text-orange-500">
                    ${total.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>

            {/* ប៊ូតុងដើម្បីបើក Modal QR */}
            <button 
              onClick={() => setShowQR(true)}
              className="w-full bg-orange-600 text-white py-5 rounded-2xl font-black uppercase tracking-[0.15em] text-[11px] hover:bg-orange-500 transition-all shadow-lg shadow-orange-900/20 active:scale-95 mb-6"
            >
              Secure Checkout
            </button>
            
            <div className="flex items-center justify-center gap-2 opacity-50">
               <div className="h-px w-8 bg-gray-500"></div>
               <p className="text-[9px] text-center text-gray-400 font-bold uppercase tracking-[0.2em]">
                 KHQR PAYMENT SECURED
               </p>
               <div className="h-px w-8 bg-gray-500"></div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default CartPage;