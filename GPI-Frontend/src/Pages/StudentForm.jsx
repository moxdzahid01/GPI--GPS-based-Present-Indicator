import React, { useState } from 'react'
import Form2 from '../Components/Form2'
import Classdetails from '../Components/Classdetails'
import { useLocation } from 'react-router-dom'

function StudentForm() {
  const location = useLocation();
  const urls = location.pathname.split("/");
  const adminId = urls[2]; // Extract admin_id from URL: /student-form/{admin_id}/{unique_id}
  const uniqueId = urls[3];
  
  const [otpVerified, setOtpVerified] = useState(false);
  const [enteredOtp, setEnteredOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [isValidating, setIsValidating] = useState(false);

  const handleOtpSubmit = (e) => {
    e.preventDefault();
    
    if (!enteredOtp || enteredOtp.length !== 6) {
      setOtpError("Please enter a 6-digit OTP");
      return;
    }
    
    setIsValidating(true);
    setOtpError("");
    
    console.log(`Validating OTP - admin_id: ${adminId}, unique_id: ${uniqueId}, otp: ${enteredOtp}`);
    
    // Validate OTP via backend API
    fetch('/api/validate-otp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        admin_id: adminId,
        unique_id: uniqueId,
        otp: enteredOtp
      })
    })
    .then(res => {
      console.log(`API Response Status: ${res.status}`);
      return res.json();
    })
    .then(data => {
      console.log(`API Response Data:`, data);
      setIsValidating(false);
      if (data.verified) {
        console.log("✓ OTP verified successfully");
        setOtpVerified(true);
        setOtpError("");
      } else {
        console.log("✗ OTP verification failed:", data.Error);
        setOtpError(data.Error || "Invalid OTP. Please try again.");
        setEnteredOtp("");
      }
    })
    .catch(err => {
      setIsValidating(false);
      console.error('Error validating OTP:', err);
      setOtpError("Error connecting to server. Please try again.");
      setEnteredOtp("");
    });
  };

  return (
    <>
      <div className="bg-transparent mx-0 lg:mx-10 my-10 lg:my-20">
        <div className="flex flex-col lg:flex-row gap-8 justify-center items-start px-4 md:px-8">
          {/* Class Details Section */}
          <div className="w-full lg:w-1/3 flex justify-center">
            <div className="flex flex-col w-full max-w-md p-6 gap-6 bg-transparent rounded-xl border-4 border-gray-700 justify-center">
              <h1 className="text-2xl lg:text-3xl font-bold leading-8 text-white">Class Details</h1>
              <Classdetails adminId={adminId} />
            </div>
          </div>
          
          {/* OTP Verification or Student Form Section */}
          <div className="w-full lg:w-1/3 flex justify-center">
            {!otpVerified ? (
              // OTP Verification Form
              <div className="flex flex-col w-full max-w-md p-8 gap-6 bg-transparent rounded-xl border-4 border-blue-500 justify-center shadow-lg">
                <h1 className="text-3xl lg:text-4xl font-bold leading-8 text-blue-400 text-center">OTP Verification</h1>
                <div className="bg-blue-900 bg-opacity-50 p-4 rounded-lg text-center">
                  <p className="text-blue-200 text-sm mb-1">Enter the OTP provided by your instructor</p>
                </div>
                <form onSubmit={handleOtpSubmit} className="flex flex-col gap-6">
                  <div>
                    <label className="block text-blue-400 font-bold mb-3 text-lg">Enter OTP:</label>
                    <input
                      type="text"
                      value={enteredOtp}
                      onChange={(e) => setEnteredOtp(e.target.value.slice(0, 6))}
                      maxLength="6"
                      placeholder="000000"
                      className="w-full px-6 py-4 text-center text-3xl tracking-widest border-2 border-blue-400 rounded-lg bg-gray-800 text-white font-bold focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-400"
                    />
                    {otpError && (
                      <p className="text-red-400 font-bold mt-3 text-center text-lg">{otpError}</p>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={enteredOtp.length !== 6 || isValidating}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:shadow-outline transition duration-200 text-lg"
                  >
                    {isValidating ? "Verifying..." : "Verify OTP"}
                  </button>
                </form>
              </div>
            ) : (
              // Student Form (shown after OTP verification)
              <Form2 adminId={adminId} uniqueId={uniqueId} />
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default StudentForm
