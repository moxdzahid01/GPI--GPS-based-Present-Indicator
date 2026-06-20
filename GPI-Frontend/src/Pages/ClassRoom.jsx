import React, { useEffect, useState } from "react";
import QRCode from "qrcode.react";
import Details from "../Components/Details";
import Attendeeslist from "../Components/Attendeeslist";
import { useLocation } from "react-router-dom";

function Classroom() {
  const location = useLocation();
  // Use the actual host the app was accessed from
  // If accessed via localhost, fetch the real network IP so mobile devices can scan it
  const [networkIp, setNetworkIp] = useState("");
  const baseNetworkUrl = (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") && networkIp
    ? `${window.location.protocol}//${networkIp}:${window.location.port}`
    : `${window.location.protocol}//${window.location.host}`;
    
  const [otp, setOtp] = useState("");

  useEffect(() => {
    // Fetch local IP address
    fetch('/api/get-local-ip')
      .then(res => res.json())
      .then(data => {
        if (data && data.ip) {
          setNetworkIp(data.ip);
        }
      })
      .catch(err => console.error("Error fetching local IP:", err));

    // Generate OTP on mount
    const generateOtp = () => {
      const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
      setOtp(newOtp);
      
      // Store OTP on backend
      const currentAdminId = localStorage.getItem("currentAdminId");
      const currentUniqueId = localStorage.getItem("currentUniqueId");
      
      console.log(`Storing OTP - admin_id: ${currentAdminId}, unique_id: ${currentUniqueId}, otp: ${newOtp}`);
      
      if (currentAdminId && currentUniqueId) {
        fetch('/api/store-otp', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            admin_id: currentAdminId,
            unique_id: currentUniqueId,
            otp: newOtp
          })
        })
        .then(res => {
          console.log(`Store OTP Response Status: ${res.status}`);
          return res.json();
        })
        .then(data => {
          console.log(`Store OTP Response:`, data);
        })
        .catch(err => console.error('Error storing OTP:', err));
      } else {
        console.warn('Missing admin_id or unique_id for OTP storage');
      }
    };
    generateOtp();

    // Trigger a refresh of the page data by dispatching a storage change event
    // This helps ensure fresh data when navigating back to this page
    const currentAdminId = localStorage.getItem("currentAdminId");
    if (currentAdminId) {
      // Dispatch a custom event to signal data refresh
      window.dispatchEvent(new Event('adminIdUpdated'));
    }
  }, [location]);

  // Generate student form QR code URL without OTP in URL (secure)
  const currentAdminId = localStorage.getItem("currentAdminId");
  const currentUniqueId = localStorage.getItem("currentUniqueId");
  
  const studentFormUrl = currentAdminId && currentUniqueId 
    ? `${baseNetworkUrl}/student-form/${currentAdminId}/${currentUniqueId}`
    : baseNetworkUrl;

  return (
    <div className="flex flex-col w-full overflow-hidden gap-8 p-8 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 min-h-screen">
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">Attendance Management</h1>
        <p className="text-slate-400 mt-2">Real-time attendance tracking and monitoring</p>
      </div>
      
      {/* Class Details, QR Code and Attendees in Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Class Details and QR Code */}
        <div className="lg:col-span-1 flex flex-col gap-8">
          {/* Class Details */}
          <Details className="" />
          
          {/* QR Code Section Below Class Details */}
          <div className="flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 p-8 rounded-2xl shadow-2xl w-full border border-slate-700 hover:border-blue-500 transition-all duration-300">
            <h2 className="text-2xl font-bold text-white mb-4">Student Entry QR</h2>
            <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300">
              <QRCode value={studentFormUrl} size={256} level="H" />
            </div>
            <p className="mt-6 text-slate-300 font-semibold text-center">Scan to Submit Attendance</p>
            <p className="text-xs text-slate-500 text-center mt-2 break-all font-mono">{studentFormUrl}</p>
            
            {/* OTP Display */}
            <div className="mt-8 p-6 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl w-full text-center shadow-lg hover:shadow-xl transition-all duration-300 border border-blue-500">
              <p className="text-blue-100 font-semibold mb-3 text-sm tracking-wide">ONE-TIME PASSWORD</p>
              <p className="text-5xl font-bold text-white tracking-widest font-mono">{otp}</p>
              <p className="text-blue-100 mt-4 font-medium text-sm">Share this OTP with students</p>
            </div>
          </div>
        </div>
        
        {/* Right Column - Attendees List */}
        <div className="lg:col-span-2">
          <Attendeeslist className="" />
        </div>
      </div>
    </div>
  );
}

export default Classroom;
