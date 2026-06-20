import React, { useState, useEffect } from "react";

function Classdetails({ adminId }) {
  const [classData, setData] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = () => {
      if (!adminId) return;
      
      setLoading(true);
      const url = `/getClassData?admin_id=${adminId}`;
      fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error("Network response was not ok");
          return res.json();
        })
        .then((data) => {
          setData(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          setData({});
          setLoading(false);
        });
    };

    if (adminId) {
      fetchData();
    }
  }, [adminId]);

  return (
    <div>
      <ul className="flex flex-col gap-4">
        {loading ? (
          <li className="text-slate-300 font-semibold text-lg leading-8 animate-pulse">Loading...</li>
        ) : Object.keys(classData).length > 0 ? (
          <li
            key={classData._id}
            className="space-y-3"
          >
            <div className="flex items-start gap-3 pb-3 border-b border-slate-700">
              <span className="text-purple-400 font-bold min-w-fit">Course:</span>
              <span className="text-slate-200 font-semibold">{classData.course}</span>
            </div>
            <div className="flex items-start gap-3 pb-3 border-b border-slate-700">
              <span className="text-purple-400 font-bold min-w-fit">Section:</span>
              <span className="text-slate-200 font-semibold">{classData.section}</span>
            </div>
            <div className="flex items-start gap-3 pb-3 border-b border-slate-700">
              <span className="text-purple-400 font-bold min-w-fit">Subject:</span>
              <span className="text-slate-200 font-semibold">{classData.subject}</span>
            </div>
            <div className="flex items-start gap-3 pb-3 border-b border-slate-700">
              <span className="text-purple-400 font-bold min-w-fit">Subject Code:</span>
              <span className="text-slate-200 font-semibold font-mono">{classData.subjectCode}</span>
            </div>
            <div className="flex items-start gap-3 pt-2">
              <span className="text-purple-400 font-bold min-w-fit">Faculty:</span>
              <span className="text-slate-200 font-semibold">{classData.name}</span>
            </div>
          </li>
        ) : (
          <li className="text-slate-400 font-semibold text-lg leading-8 italic">
            No class data available
          </li>
        )}
      </ul>
    </div>
  );
}

export default Classdetails;
