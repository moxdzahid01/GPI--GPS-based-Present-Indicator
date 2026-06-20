import React, { useState, useEffect } from "react";
import Studentlist from "./Studentlist";

function Attendeeslist() {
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
    <div className="flex flex-col w-full overflow-hidden rounded-2xl shadow-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 hover:border-blue-500 transition-all duration-300">
      <Studentlist key={refreshKey} adminId={adminId} />
    </div>
  );
}

export default Attendeeslist;
