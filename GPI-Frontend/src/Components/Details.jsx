import React, { useState, useEffect } from "react";
import Classdetails from "./Classdetails";
import student from "../assets/student.png";

function Details() {
  const [adminId, setAdminId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const handleStorageChange = () => {
      const storedAdminId = localStorage.getItem("currentAdminId");
      setAdminId(storedAdminId);
      // Force refresh by incrementing key
      setRefreshKey(prev => prev + 1);
    };

    // Check localStorage on mount
    handleStorageChange();

    // Listen for storage changes
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  return (
    <div className="flex flex-col w-full max-w-full p-8 gap-6 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-slate-700 hover:border-purple-500 transition-all duration-300">
      <div>
        <h1 className="text-3xl font-bold leading-8 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Class Details</h1>
        <div className="h-1 w-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full mt-2"></div>
      </div>
      <Classdetails key={refreshKey} adminId={adminId} />
      <img
        className="h-32 mt-6 mx-auto opacity-80 hover:opacity-100 transition-opacity duration-300"
        src={student}
        alt="student"
      />
    </div>
  );
}

export default Details;
