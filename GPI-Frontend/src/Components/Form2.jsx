import React, { useState, useEffect, useCallback } from "react";
import yaml from "js-yaml";
import "../index.css";

function Form2({ adminId, uniqueId }) {
  const [studentData, setData] = useState({
    name: "",
    roll_no: 0,
    student_id: "",
    latitude: 0.0,
    longitude: 0.0,
    present: false,
    device_id: "",
  });
  const [submitStatus, setsubmitStatus] = useState(false);
  const [formError, setformError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [locationError, setLocationError] = useState(false);
  const [locationLoading, setLocationLoading] = useState(true);
  const [locationErrorMessage, setLocationErrorMessage] = useState("");
  const [locationMethod, setLocationMethod] = useState(""); // GPS, IP, or Manual

  // Fallback: Get location based on IP address
  const getIPBasedLocation = useCallback(() => {
    // Don't use IP-based location for attendance
    // IP geolocation is only accurate to ~5km, not suitable for meter-level verification
    console.log('IP-based geolocation skipped - GPS required for accurate attendance');
    setLocationLoading(false);
    setLocationError(true);
    setLocationErrorMessage("📍 GPS is required for accurate attendance verification. Please enable GPS on your device and try the Retry button.");
    setLocationMethod("None");
  }, []);

  // Generate unique device ID on component mount
  const requestLocation = useCallback((isRetry = false) => {
    setLocationLoading(true);
    setLocationError(false);
    setLocationErrorMessage("");

    console.log('Starting GPS location detection (precise accuracy required)...');

    // For accurate attendance verification, we need precise GPS
    const geoOptions = {
      enableHighAccuracy: true, // Use high accuracy for precise location
      timeout: 30000, // 30 seconds - give mobile more time to get GPS lock
      maximumAge: 0
    };

    if (navigator.geolocation) {
      console.log('GPS available, requesting high-accuracy position...');
      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log('✓ Precise GPS location captured:', position.coords);
          setData((prevData) => ({
            ...prevData,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          }));
          setLocationLoading(false);
          setLocationError(false);
          setLocationErrorMessage("");
          setLocationMethod("GPS (Precise)");
        },
        (error) => {
          console.warn('✗ GPS failed:', error.code, error.message);
          // GPS failed - don't use inaccurate IP-based location
          getIPBasedLocation();
        },
        geoOptions
      );
    } else {
      console.error('GPS not supported');
      getIPBasedLocation();
    }
  }, [getIPBasedLocation]);

  useEffect(() => {
    const generateDeviceId = () => {
      const deviceKey = `device_id_${adminId}_${uniqueId}`;
      let deviceId = localStorage.getItem(deviceKey);
      
      if (!deviceId) {
        // Generate new device ID - uses browser fingerprint + timestamp
        // This ensures same mobile device gets same ID across page refreshes
        const browserFingerprint = navigator.userAgent + '_' + window.screen.width + 'x' + window.screen.height;
        const hash = btoa(browserFingerprint).substring(0, 8);
        deviceId = 'device_' + hash + '_' + Date.now();
        localStorage.setItem(deviceKey, deviceId);
      }
      
      setData((prevData) => ({
        ...prevData,
        device_id: deviceId,
      }));
    };

    generateDeviceId();
    requestLocation();
  }, [adminId, uniqueId, requestLocation]);

  const handleSubmit = (e) => {
    e.preventDefault();

    // GPS location is now REQUIRED for accurate attendance verification
    if (studentData.latitude === 0.0 && studentData.longitude === 0.0) {
      setformError(true);
      console.error('GPS location not captured. Attendance submission blocked.');
      setTimeout(() => {
        setformError(false);
      }, 4000);
      return;
    }

    if (studentData.name && studentData.roll_no && studentData.student_id) {
      setIsSubmitting(true);
      setIsDuplicate(false);
      setformError(false);
      
      const yamlData = yaml.dump(studentData);
      fetch(
        `/student-data/${adminId}/${uniqueId}`,
        {
          method: "POST",
          headers: {
            "Content-type": "application/x-yaml",
          },
          body: yamlData,
        }
      )
        .then((res) => {
          if (res.status === 409) {
            // Duplicate entry error
            setIsDuplicate(true);
            setIsSubmitting(false);
            setTimeout(() => {
              setIsDuplicate(false);
            }, 4000);
            return;
          }
          if (!res.ok) {
            throw new Error(`API Error: ${res.status} ${res.statusText}`);
          }
          return res.json();
        })
        .then((result) => {
          if (result) {
            console.log(result);
            setsubmitStatus(true);
            setIsSubmitting(false);
            
            // Clear form after successful submission
            setTimeout(() => {
              setData({
                name: "",
                roll_no: 0,
                student_id: "",
                latitude: studentData.latitude,
                longitude: studentData.longitude,
                present: false,
                device_id: studentData.device_id,
              });
              setsubmitStatus(false);
            }, 2000);
          }
        })
        .catch((err) => {
          console.error("Submit error:", err);
          setformError(true);
          setIsSubmitting(false);
          setTimeout(() => {
            setformError(false);
          }, 3000);
        });
    } else {
      setformError(true);

      setTimeout(() => {
        setformError(false);
      }, 3000);
    }
  };

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="border-4 border-gray-700 rounded-2xl py-10 px-6 w-11/12 lg:w-90%"
      >
        {/* Location Status Indicator */}
        <div className="mb-6 p-3 rounded-lg text-center text-sm font-semibold">
          {locationLoading ? (
            <div className="bg-blue-900 bg-opacity-50 text-blue-200 border border-blue-500">
              <div>📍 Acquiring precise GPS location...</div>
              <div className="text-xs mt-1">(Please wait 20-30 seconds)</div>
              <div className="text-xs text-blue-100 mt-2">
                ✓ Go to open area if indoors<br/>✓ Face the sky (clear signal needed)<br/>✓ Don't move device
              </div>
            </div>
          ) : locationError && locationMethod === "None" ? (
            <div className="bg-red-900 bg-opacity-50 text-red-200 border border-red-500 flex flex-col gap-2">
              <div>❌ GPS Required</div>
              <div className="text-xs">{locationErrorMessage}</div>
              <button
                type="button"
                onClick={() => requestLocation(true)}
                className="mt-2 bg-red-600 hover:bg-red-700 text-white font-bold py-1 px-3 rounded text-xs"
              >
                🔄 Retry GPS Detection
              </button>
              <div className="text-xs text-red-100 mt-2">
                📱 Mobile Devices:<br/>
                1. Go to phone Settings<br/>
                2. Location → Turn ON<br/>
                3. Select High Accuracy mode<br/>
                4. Return here & click Retry
              </div>
            </div>
          ) : studentData.latitude !== 0.0 && studentData.longitude !== 0.0 ? (
            <div className="bg-green-900 bg-opacity-50 text-green-200 border border-green-500">
              <div>✓ GPS Location Verified</div>
              <div className="text-xs mt-1">Accurate within 5-10 meters</div>
              <div className="text-xs mt-1">📍 {studentData.latitude?.toFixed(6)}, {studentData.longitude?.toFixed(6)}</div>
            </div>
          ) : (
            <div className="bg-yellow-900 bg-opacity-50 text-yellow-200 border border-yellow-500">
              ⚠️ Location not captured. GPS is required for attendance.
            </div>
          )}
        </div>

        {/* Name */}
        <div className="mb-4">
          <label className="block text-gray-700 font-bold mb-2" htmlFor="name">
            Name:
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="name"
            type="text"
            value={studentData.name}
            onChange={(e) => setData({ ...studentData, name: e.target.value })}
            placeholder="Enter your name"
          />
        </div>

        {/* Roll No */}
        <div className="mb-4">
          <label className="block text-gray-700 font-bold mb-2" htmlFor="email">
            Roll no:
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline "
            id="rollno"
            type="number"
            value={studentData.roll_no > 0 ? studentData.roll_no : ""}
            onChange={(e) =>
              setData({ ...studentData, roll_no: parseInt(e.target.value) || 0 })
            }
            placeholder="Enter Roll no"
          />
        </div>

        {/* Student ID */}
        <div className="mb-12">
          <label className="block text-gray-700 font-bold mb-2" htmlFor="name">
            Student ID:
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="Studentid"
            type="string"
            value={studentData.student_id}
            onChange={(e) =>
              setData({ ...studentData, student_id: e.target.value })
            }
            placeholder="Enter Student ID"
          />
        </div>

        {/* Submit */}
        <div className="flex items-center justify-center">
          <button
            className="bg-blue-500 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            type="submit"
            disabled={isSubmitting || (studentData.latitude === 0.0 && studentData.longitude === 0.0)}
          >
            {isSubmitting ? "Submitting..." : studentData.latitude === 0.0 && studentData.longitude === 0.0 ? "Waiting for GPS..." : "Submit"}
          </button>
        </div>

        {formError && (
          <div className="fixed rounded-t-xl bottom-0 left-0 right-0 bg-red-500 text-white p-4 text-center text-lg font-semibold animate-slide-up">
            ❌ GPS location required. Please enable GPS and wait for location to be detected. Scroll up to see status.
          </div>
        )}

        {isDuplicate && (
          <div className="fixed rounded-t-xl bottom-0 left-0 right-0 bg-orange-600 text-white p-4 text-center text-lg font-semibold animate-slide-up">
            ⚠️ This mobile device has already submitted attendance! Only one device can submit per session.
          </div>
        )}

        {submitStatus && (
          <div className="fixed rounded-t-xl bottom-0 left-0 right-0 bg-green-500 text-white p-4 text-center text-lg font-semibold animate-slide-up">
            ✓ Your details are submitted !!
          </div>
        )}
      </form>
    </>
  );
}

export default Form2;
