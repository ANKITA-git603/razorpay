import React, { useState, useEffect } from "react";
import axios from "axios";

const PaymentApp = () => {
  const [amount, setAmount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePay = async () => {
    if (!amount || amount <= 0) {
      setError("Please enter a valid amount");
      return;
    }

    setError("");
    setLoading(true);

    try {
      // Create Razorpay order
      const orderRes = await axios.post(
        "http://localhost:3000/api/payment/create-order",
        { amount: amount  } // Razorpay expects amount in paise
      );

      if (orderRes.data) {
        const options = {
          key: orderRes.data.rzp_key_id,
          amount: orderRes.data.amount,
          currency: "INR",
          order_id: orderRes.data.order.order_id,
          name: "FS33/E-comm",
          description: "Test Transaction",
          image: "https://your-logo-url.com/logo.png", // Add your logo
          handler: async (response) => {
            try {
              // Verify payment
              const verifyRes = await axios.post(
                "http://localhost:3000/api/payment/verify-payment",
                response
              );
              
              if (verifyRes.data) {
                alert("Payment successful and verified! Thank you! 😊✌️🌟");
                setAmount(0); // Reset form
              }
            } catch (verifyError) {
              console.error("Verification failed:", verifyError);
              alert("Payment verification failed. Please contact support.");
            }
          },
          modal: {
            ondismiss: () => {
              alert("Payment cancelled");
              setLoading(false);
            }
          },
          theme: {
            color: "#1e40af",
          },
          prefill: {
            name: "Customer Name",
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      }
    } catch (error) {
      console.error("Payment error:", error);
      setError("Payment initiation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800">
      {/* Animated Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 animate-pulse"></div>
        <img
          src="https://images.unsplash.com/photo-1585143790814-b40d4b829e4a?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0"
          alt="Secure Payment Background"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-black/50"></div>
      </div>

      {/* Glass Card */}
      <div className="relative z-10 w-full max-w-sm mx-4 bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/30 p-8 animate-float">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent mb-2">
            Secure Checkout
          </h1>
          <p className="text-gray-600">Powered by Razorpay</p>
        </div>

        {/* Amount Input */}
        <div className="mb-8">
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Payment Amount
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
              <span className="text-xl font-bold text-indigo-600">₹</span>
            </div>
            <input
              type="number"
              min="1"
              step="1"
              placeholder="100"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full pl-12 pr-4 py-5 bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 transition-all duration-300 text-xl font-semibold shadow-sm"
              disabled={loading}
            />
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-300 rounded-xl text-red-800 text-sm animate-pulse">
            {error}
          </div>
        )}

        {/* Pay Button */}
        <button
          onClick={handlePay}
          disabled={loading || !amount || amount <= 0}
          className={`w-full py-5 rounded-2xl font-bold text-lg shadow-xl transition-all duration-300 transform ${
            loading || !amount || amount <= 0
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-indigo-600 via-blue-600 to-purple-600 hover:from-indigo-700 hover:via-blue-700 hover:to-purple-700 hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98]'
          } text-white flex items-center justify-center space-x-3`}
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Processing...</span>
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 15v-1a4 4 0 00-4-4H8m0 0l3 3m-3-3l3-3m9 14V5a2 2 0 00-2-2H6a2 2 0 00-2 2v16l4-2 4 2 4-2 4 2z" />
              </svg>
              <span>Pay ₹{amount} Now</span>
            </>
          )}
        </button>

        {/* Security Info */}
        <div className="mt-8 pt-6 border-t border-gray-200 flex flex-col items-center space-y-2">
          <div className="flex items-center space-x-4 text-xs text-gray-500">
            <div className="flex items-center">
              <svg className="w-4 h-4 mr-1 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" />
              </svg>
              SSL Secured
            </div>
            <div className="h-1.5 w-20 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full"></div>
          </div>
          <p className="text-xs text-gray-400 text-center">Trusted by 1M+ customers</p>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default PaymentApp;
