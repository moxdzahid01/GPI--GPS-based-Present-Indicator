import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import yaml from "js-yaml";
import "../index.css";

function Form1() {
  const navigate = useNavigate();

  const [classData, setData] = useState({
    name: "",
    email: "",
    admin_id: "",
    course: "",
    section: "",
    subject: "",
    subjectCode: "",
    radius: 0.0,
    latitude: 0.0,
    longitude: 0.0,
    unique_id: "", // Add unique_id to state
  });
  const [submitStatus, setsubmitStatus] = useState(false);
  const [formError, setformError] = useState(false);

  useEffect(() => {
    // Generate unique_id on mount
    const uuid = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    setData((prevData) => ({
      ...prevData,
      unique_id: uuid,
    }));

    navigator.geolocation.getCurrentPosition((position) => {
      setData((prevData) => ({
        ...prevData,
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      }));
    });
  }, []);

  function handleSubmit(e) {
    e.preventDefault();

    if (
      classData.name &&
      classData.email &&
      classData.admin_id &&
      classData.course &&
      classData.section &&
      classData.subject &&
      classData.subjectCode &&
      classData.radius
    ) {
      const yamlData = yaml.dump(classData);
      fetch("/class-data", {
        method: "POST",
        headers: {
          "Content-type": "application/x-yaml",
        },
        body: yamlData,
      })
        .then((res) => res.json())
        .then((result) => {
          console.log(result);
          // Clear old admin_id and unique_id and save the new ones
          localStorage.removeItem("currentAdminId");
          localStorage.removeItem("currentUniqueId");
          localStorage.setItem("currentAdminId", classData.admin_id);
          localStorage.setItem("currentUniqueId", classData.unique_id);
          setsubmitStatus(true);

          setTimeout(() => {
            setsubmitStatus(false);
            navigate("/class-room");
          }, 2000);
        })
        .catch((err) => {
          console.error(err);
          setformError(true);
          setTimeout(() => {
            setformError(false);
          }, 3000);
        });
    } else {
      setformError(true);

      setTimeout(() => {
        setformError(false);
      }, 500);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="my-8 max-w-md mx-auto md:px-6">
        {/* Name */}
        <div className="mb-4">
          <label className="block text-gray-700 font-bold mb-2" htmlFor="name">
            Faculty Name:
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="name"
            type="text"
            value={classData.name}
            onChange={(e) => setData({ ...classData, name: e.target.value })}
            placeholder="Enter faculty name"
          />
        </div>

        {/* Email */}
        <div className="mb-4">
          <label className="block text-gray-700 font-bold mb-2" htmlFor="email">
            Email:
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="email"
            type="email"
            value={classData.email}
            onChange={(e) => setData({ ...classData, email: e.target.value })}
            placeholder="Enter your email"
          />
        </div>

        {/* ID */}
        <div className="mb-4">
          <label
            className="block text-gray-700 font-bold mb-2"
            htmlFor="admin_id"
          >
            Admin-ID:
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="Admin_id"
            type="text"
            value={classData.admin_id}
            onChange={(e) =>
              setData({ ...classData, admin_id: e.target.value })
            }
            placeholder="Enter Admin ID"
          />
        </div>

        {/* Course */}
        <div className="mb-4">
          <label
            className="block text-gray-700 font-bold mb-2"
            htmlFor="course"
          >
            Course:
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="course"
            type="text"
            value={classData.course}
            onChange={(e) => setData({ ...classData, course: e.target.value })}
            placeholder="Enter Course"
          />
        </div>

        {/* Section */}
        <div className="mb-4">
          <label
            className="block text-gray-700 font-bold mb-2"
            htmlFor="section"
          >
            Section:
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="section"
            type="text"
            value={classData.section}
            onChange={(event) =>
              setData({ ...classData, section: event.target.value })
            }
            placeholder="Enter Section"
          />
        </div>

        {/* Subject */}
        <div className="mb-4">
          <label
            className="block text-gray-700 font-bold mb-2"
            htmlFor="subject"
          >
            Subject:
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="subject"
            type="text"
            value={classData.subject}
            onChange={(event) =>
              setData({ ...classData, subject: event.target.value })
            }
            placeholder="Enter Subject"
          />
        </div>

        {/* Subject Code */}
        <div className="mb-4">
          <label
            className="block text-gray-700 font-bold mb-2"
            htmlFor="subjectCode"
          >
            Subject Code:
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="subjectcode"
            type="text"
            value={classData.subjectCode}
            onChange={(event) =>
              setData({ ...classData, subjectCode: event.target.value })
            }
            placeholder="Enter Subject Code"
          />
        </div>

        {/* Max Radius */}
        <div className="mb-8">
          <label
            className="block text-gray-700 font-bold mb-2"
            htmlFor="radius"
          >
            Max Radius(in meter):
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline custom-input"
            id="maxradius"
            type="number"
            value={classData.radius > 0 ? classData.radius : ""}
            onChange={(event) =>
              setData({ ...classData, radius: parseFloat(event.target.value) })
            }
            placeholder="Enter Max Radius"
          />
        </div>

        {/* Button */}
        <div className="flex items-center justify-center mx-auto">
          {/* Submit */}
          <div className="mt-6 flex items-center justify-center">
            <button
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
              type="submit"
            >
              Submit
            </button>
          </div>
        </div>

        {formError && (
          <div
            className={`fixed rounded-t-xl bottom-0 left-0 right-0 bg-red-500 text-white p-4 text-center text-lg font-semibold ${
              formError ? "animate-slide-up" : "animate-slide-down"
            }`}
          >
            Fill up all the details.
          </div>
        )}

        {submitStatus && (
          <div
            className={`fixed rounded-t-xl bottom-0 left-0 right-0 bg-green-500 text-white p-4 text-center text-lg font-semibold ${
              submitStatus ? "animate-slide-up" : "animate-slide-down"
            }`}
          >
            Form Submitted Successfully!
          </div>
        )}
      </form>
    </>
  );
}

export default Form1;
