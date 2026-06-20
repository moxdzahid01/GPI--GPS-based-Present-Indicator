import React, { useEffect, useState } from "react";
import { CheckCircleIcon, XCircleIcon } from "@heroicons/react/solid";
import { DownloadIcon, ExternalLinkIcon } from "@heroicons/react/outline";

function Studentlist({ adminId }) {
  const [studentData, setData] = useState([]);
  const [classData, setClassData] = useState(null);

  useEffect(() => {
    const fetchData = () => {
      if (!adminId) {
        setData([]);
        return;
      }

      const classUrl = `/getClassData?admin_id=${adminId}`;
      const studentUrl = `/getStudentData?admin_id=${adminId}`;

      Promise.all([
        fetch(classUrl).then(res => {
          if (!res.ok) throw new Error("Class data network response was not ok");
          return res.json();
        }),
        fetch(studentUrl).then(res => {
          if (!res.ok) throw new Error("Student data network response was not ok");
          return res.json();
        })
      ])
      .then(([classResponse, studentResponse]) => {
        setClassData(classResponse);
        const newData = studentResponse.map((item, index) => ({
          ...item,
          index: index + 1,
        }));
        setData(newData);
      })
      .catch((err) => {
        console.error(err);
        setData([]);
        setClassData(null);
      });
    };

    if (adminId) {
      fetchData();
    }
  }, [adminId]);

  // Calculate distance between two coordinates using Haversine formula
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
  };

  // Get distance from college for a student
  const getStudentDistance = (studentLat, studentLon) => {
    if (!classData || !classData.latitude || !classData.longitude) return null;
    const distance = calculateDistance(
      classData.latitude,
      classData.longitude,
      studentLat,
      studentLon
    );
    return distance;
  };

  const downloadCSV = () => {
    if (studentData.length === 0) return;

    const csvRows = [];
    
    // Add Date
    const currentDate = new Date().toLocaleDateString();
    csvRows.push(`Date:,${currentDate}`);
    csvRows.push(""); // Empty line

    // Add Class Details if available
    if (classData && Object.keys(classData).length > 0) {
      csvRows.push(`Course:,${classData.course || 'N/A'}`);
      csvRows.push(`Section:,${classData.section || 'N/A'}`);
      csvRows.push(`Subject:,${classData.subject || 'N/A'} (${classData.subjectCode || 'N/A'})`);
      csvRows.push(`Faculty:,${classData.name || 'N/A'}`);
      csvRows.push(""); // Empty line
    }

    const headers = ["S.No", "Name", "Roll no.", "Student ID", "Location (Lat, Lon)", "Distance from College (m)", "Status"];
    csvRows.push(headers.join(","));

    studentData.forEach(item => {
      const distance = getStudentDistance(item.latitude, item.longitude);
      const distanceInMeters = distance ? (distance * 1000).toFixed(2) : 'N/A';
      const row = [
        item.index,
        `"${item.name || ''}"`,
        `"${item.roll_no || ''}"`,
        `"${item.student_id || ''}"`,
        `"${item.latitude || 'N/A'}, ${item.longitude || 'N/A'}"`,
        distanceInMeters,
        item.present ? "Present" : "Absent"
      ];
      csvRows.push(row.join(","));
    });

    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `attendance_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col w-full">
      <div className="flex justify-between items-center p-4 md:p-5 border-b border-slate-700 bg-slate-800/40">
        <h3 className="text-lg md:text-xl font-bold text-slate-200">Attendance Records</h3>
        <button 
          onClick={downloadCSV}
          disabled={studentData.length === 0}
          className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-semibold py-2 px-4 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <DownloadIcon className="w-5 h-5" />
          <span className="hidden sm:inline">Download CSV</span>
          <span className="sm:hidden">CSV</span>
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-slate-200 text-sm md:text-base">
          <thead className="text-white bg-gradient-to-r from-blue-600 to-blue-700 font-bold text-center sticky top-0 shadow-lg">
            <tr>
              <th scope="col" className="px-3 md:px-6 py-4 md:py-5">
                S.No
              </th>
              <th scope="col" className="px-3 md:px-6 py-4 md:py-5">
                Name
              </th>
              <th scope="col" className="px-3 md:px-6 py-4 md:py-5">
                Roll no.
              </th>
              <th scope="col" className="px-3 md:px-6 py-4 md:py-5">
                Student ID
              </th>
              <th scope="col" className="px-3 md:px-6 py-4 md:py-5">
                Location
              </th>
              <th scope="col" className="px-3 md:px-6 py-4 md:py-5">
                Distance
              </th>
              <th scope="col" className="px-3 md:px-6 py-4 md:py-5">
                Status
              </th>
            </tr>
          </thead>
          {studentData.length > 0 ? (
            <tbody className="divide-y divide-slate-700">
              {studentData.map((item) => (
                <tr key={item._id} className="hover:bg-slate-700 transition-colors duration-200 border-b border-slate-700">
                  <td className="px-3 md:px-6 py-4 md:py-5 text-center text-slate-300 font-semibold">
                    {item.index}
                  </td>
                  <td className="px-3 md:px-6 py-4 md:py-5 text-center text-slate-200 font-medium">
                    {item.name}
                  </td>
                  <td className="px-3 md:px-6 py-4 md:py-5 text-center text-slate-300">
                    {item.roll_no}
                  </td>
                  <td className="px-3 md:px-6 py-4 md:py-5 text-center text-slate-300 font-mono">
                    {item.student_id}
                  </td>
                  <td className="px-3 md:px-6 py-4 md:py-5 text-center">
                    <a
                      href={`https://www.google.com/maps?q=${item.latitude},${item.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
                      title={`${item.latitude?.toFixed(6)}, ${item.longitude?.toFixed(6)}`}
                    >
                      <span className="text-xs">{item.latitude?.toFixed(5)}, {item.longitude?.toFixed(5)}</span>
                      <ExternalLinkIcon className="w-4 h-4" />
                    </a>
                  </td>
                  <td className="px-3 md:px-6 py-4 md:py-5 text-center">
                    {(() => {
                      const distance = getStudentDistance(item.latitude, item.longitude);
                      if (!distance) return <span className="text-slate-400">N/A</span>;
                      if (distance < 1) {
                        return <span className="text-green-400 font-semibold">{(distance * 1000).toFixed(0)}m</span>;
                      } else if (distance < 2) {
                        return <span className="text-yellow-400 font-semibold">{distance.toFixed(2)}km</span>;
                      } else {
                        return <span className="text-red-400 font-semibold">{distance.toFixed(2)}km</span>;
                      }
                    })()}
                  </td>
                  <td className="px-3 md:px-6 py-4 md:py-5">
                    <div className="flex justify-center">
                      {item.present ? (
                        <div className="flex items-center gap-2 bg-green-500/20 px-3 py-1 rounded-full">
                          <CheckCircleIcon className="w-6 h-6 md:w-7 md:h-7 text-green-400" />
                          <span className="text-green-300 text-xs font-semibold hidden md:inline">Present</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 bg-red-500/20 px-3 py-1 rounded-full">
                          <XCircleIcon className="w-6 h-6 md:w-7 md:h-7 text-red-400" />
                          <span className="text-red-300 text-xs font-semibold hidden md:inline">Absent</span>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          ) : (
            <tbody>
              <tr>
                <td colSpan="7" className="px-6 py-12 text-center">
                  <p className="text-slate-400 font-semibold text-lg">No student data available</p>
                </td>
              </tr>
            </tbody>
          )}
        </table>
      </div>
    </div>
  );
}

export default Studentlist;
