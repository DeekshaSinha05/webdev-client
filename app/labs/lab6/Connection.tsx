"use client";
import { useState } from "react";
import * as client from "./client";

export default function Connection() {
  const [status, setStatus] = useState(
    "Click to read the connection status."
  );

  const readConnectionStatus = async () => {
    try {
      const response = await client.getConnectionStatus();
      setStatus(
        response.connected
          ? `Connected to ${response.database}`
          : "Not connected"
      );
    } catch {
      setStatus("Unable to connect to the server");
    }
  };

  return (
    <div id="wd-lab6-connection" className="mb-4">
      <h3 className="text-xl font-bold">
        MongoDB connection
      </h3>
      <button
        className="my-2 rounded bg-blue-600 px-3 py-2 text-white"
        onClick={readConnectionStatus}
      >
        Read connection status
      </button>
      <p>{status}</p>
      <hr />
    </div>
  );
}