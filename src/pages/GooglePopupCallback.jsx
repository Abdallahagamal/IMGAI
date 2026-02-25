import { useEffect, useRef } from "react";
import { useGoogle } from "../context/GoogleContext";

const GooglePopupCallback = () => {
  const { handleCallback } = useGoogle();
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");

    const finish = async () => {
      if (!code) {
        if (window.opener && !window.opener.closed) {
          window.opener.postMessage({ type: "GOOGLE_AUTH_FAILED" }, window.location.origin);
        }
        window.close();
        return;
      }

      const success = await handleCallback(code);

      if (window.opener && !window.opener.closed) {
        window.opener.postMessage(
          { type: success ? "GOOGLE_AUTH_SUCCESS" : "GOOGLE_AUTH_FAILED" },
          window.location.origin,
        );
      }

      window.close();
    };

    finish();
  }, [handleCallback]);

  return (
    <div className="min-h-screen flex items-center justify-center text-center px-6">
      <p className="text-sm text-body">Completing Google connection...</p>
    </div>
  );
};

export default GooglePopupCallback;
