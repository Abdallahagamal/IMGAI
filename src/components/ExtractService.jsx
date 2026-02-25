import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useImage } from "../context/ImageContext";
import { useGoogle } from "../context/GoogleContext";
import { useAuth } from "../context/AuthContext";
import ExportModal from "./ExportModal";

const ExtractService = () => {
  const { isAuthenticated } = useAuth();
  const { extractMany, loading: imageLoading, error: contextError } = useImage();
  const {
    loginWithGoogle,
    disconnectGoogle,
    isConnected,
    loading: googleLoading,
    error: googleError,
  } = useGoogle();
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [extractionError, setExtractionError] = useState("");
  const [extractedResults, setExtractedResults] = useState([]);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const previewItems = useMemo(
    () =>
      selectedFiles.map((file) => ({
        file,
        previewUrl: URL.createObjectURL(file),
      })),
    [selectedFiles],
  );

  useEffect(() => {
    return () => {
      previewItems.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, [previewItems]);

  useEffect(() => {
    const handleAuthMessage = (event) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === "GOOGLE_AUTH_SUCCESS") {
        toast.success("Google connected successfully", { duration: 1800 });
      }
      if (event.data?.type === "GOOGLE_AUTH_FAILED") {
        toast.error("Google connection failed", { duration: 2500 });
      }
    };

    window.addEventListener("message", handleAuthMessage);
    return () => {
      window.removeEventListener("message", handleAuthMessage);
    };
  }, []);

  const handleFileChange = (event) => {
    if (!isAuthenticated) {
      toast.error("Session expired. Please sign in again.", { duration: 2500 });
      event.target.value = "";
      return;
    }

    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    setSelectedFiles((prev) => [...prev, ...files]);
    toast.success(`${files.length} image(s) added successfully`, {
      duration: 1800,
    });

    event.target.value = "";
  };

  const handleRemove = (indexToRemove) => {
    setSelectedFiles((prev) =>
      prev.filter((_, index) => index !== indexToRemove),
    );
  };

  const handleStartExtraction = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to upload and extract images.", { duration: 2500 });
      return;
    }

    if (!selectedFiles.length || imageLoading) return;

    setExtractionError("");

    try {
      const results = await extractMany(selectedFiles);
      if (!results) {
        throw new Error(contextError || "Extraction failed");
      }

      setExtractedResults(results);
      toast.success("Text extraction completed", { duration: 1800 });
    } catch (error) {
      const message =
        error?.message ||
        contextError ||
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "Extraction failed. Please try again.";
      setExtractionError(message);
      toast.error(message, { duration: 2500 });
    }
  };

  const handleGoogleConnect = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to connect Google Drive.", { duration: 2500 });
      return;
    }

    if (googleLoading || isConnected) return;
    try {
      await loginWithGoogle({
        popup: true,
        redirectUri: `${window.location.origin}/google-popup-callback`,
      });
    } catch {
      toast.error("Unable to start Google connection", { duration: 2500 });
    }
  };

  const handleGoogleDisconnect = () => {
    disconnectGoogle();
    toast.success("Google disconnected", { duration: 1800 });
  };

  const handleExportClick = () => {
    if (!isConnected) {
      toast.error("Connect Google Drive first.", { duration: 2000 });
      return;
    }
    if (!extractedResults.length) {
      toast.error("Extract data first before export.", { duration: 2000 });
      return;
    }
    setIsExportModalOpen(true);
  };

  const handleExportSuccess = () => {
    setSelectedFiles([]);
    setExtractedResults([]);
    setExtractionError("");
  };

  return (
    <div className="flex flex-col lg:flex-row justify-center items-stretch lg:items-start gap-6 lg:gap-10">
      <div className="w-full max-w-[500px] flex flex-col gap-1">
        <div className="relative top-10 z-10 flex flex-col gap-4 justify-start h-auto bg-white/20 backdrop-blur-[4px] py-4 px-4 lg:px-6 rounded-4xl shadow-md border border-white/10 w-full max-w-[500px] mb-10">
         
          <div className="w-full flex items-start justify-start gap-2">
            <div className="w-full flex flex-col items-start text-left">
              <h1 className="w-full text-left text-lg font-bold text-heading inline-flex items-center gap-2">
                <span className="inline-flex items-center justify-center">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 4v12m0-12l-4 4m4-4l4 4"
                    />
                  </svg>
                </span>
                Upload Images
              </h1>
              <p className="w-full text-left text-sm text-gray-500">
                Upload images containing text data to extract
              </p>
            </div>
          </div>

          <div className="relative w-full">
            <button
              type="button"
              disabled={!isAuthenticated}
              className="w-full font-raleway text-white bg-[#1A247B] py-2 px-6 rounded-4xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Select Images
            </button>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              disabled={!isAuthenticated}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </div>

          {!isAuthenticated && (
            <p className="text-sm text-red-200">
              Please sign in again. Upload is disabled until you log in.
            </p>
          )}

          {selectedFiles.length > 0 && (
            <div className="overflow-hidden">
              <div className="pt-1">
                <p className="text-sm text-gray-500">
                  {selectedFiles.length} image(s) selected
                </p>

                <div className="mt-3 flex flex-wrap gap-3">
                  {previewItems.map((item, index) => (
                    <div key={`${item.file.name}-${index}`} className="w-32">
                      <div className="relative h-32 rounded-xl border border-white/20 overflow-hidden bg-[#132134]">
                        <img
                          src={item.previewUrl}
                          alt={item.file.name}
                          className="h-full w-full object-cover object-center"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemove(index)}
                          className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-600 text-white text-sm leading-none"
                        >
                          ×
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-gray-300 truncate">
                        {item.file.name}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          <button
            type="button"
            hidden={selectedFiles.length === 0}
            onClick={handleStartExtraction}
            disabled={imageLoading || !isAuthenticated}
            className="w-full font-raleway text-black bg-[#229f47] py-2 px-6 rounded-4xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {imageLoading ? "EXTRACTING..." : "START"}
          </button>
        </div>
        <div
          hidden={selectedFiles.length === 0}
          className="relative z-10 flex flex-col gap-4 justify-start h-auto
      bg-white/20 backdrop-blur-[4px] py-4 px-4 lg:px-6 rounded-4xl shadow-md border border-white/10 w-full max-w-[500px] mb-10"
        >
            <h1 className="w-full text-left text-lg font-bold text-heading inline-flex items-center gap-2">Extracted Text</h1>
            <p className="w-full text-left text-sm text-gray-500">Extracted text from the uploaded images will be displayed here</p>
            {extractionError && (
              <div className="w-full rounded-lg border border-red-500/40 bg-red-500/10 py-3 px-4">
                <p className="text-sm text-red-200">{extractionError}</p>
              </div>
            )}

            {!extractionError && extractedResults.length === 0 && (
              <div className="w-full h-auto rounded-lg border border-white/20 bg-[#808995] py-5 px-5">
                <p className="text-lg text-gray-200 ">
                  Click START to send selected image(s) and view extracted JSON data.
                </p>
              </div>
            )}

            {extractedResults.length > 0 && (
              <div className="w-full flex flex-col gap-3">
                {extractedResults.map((result, index) => (
                  <div
                    key={`${result.fileName}-${index}`}
                    className="w-full rounded-lg border border-white/20 bg-[#808995] py-4 px-4"
                  >
                    <p className="text-sm font-semibold text-white mb-2">
                      {result.fileName}
                    </p>
                    <pre className="text-xs text-gray-100 whitespace-pre-wrap break-all">
                      {JSON.stringify(result.data, null, 2)}
                    </pre>
                  </div>
                ))}
              </div>
            )}


        </div>
      </div>

      <div
        className="relative z-10 flex flex-col gap-4 justify-start h-auto
      bg-white/20 backdrop-blur-[4px] py-4 px-4 lg:px-6 rounded-4xl shadow-md border border-white/10 w-full max-w-[500px]"
      >
            <div className="w-full flex flex-col items-start text-left">
              <h1 className="w-full text-left text-lg font-bold text-heading inline-flex items-center gap-2">
                 <span className="inline-flex items-center justify-center">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 10-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244"
                    />
                  </svg>
                </span>
                Connect to Google Drive
                {isConnected && (
                  <span className="text-xs text-green-300 bg-green-500/15 border border-green-400/30 px-2 py-0.5 rounded-full">
                    Connected
                  </span>
                )}
              </h1>
              <p className="w-full text-left text-sm text-gray-500">
                Connect your Google account to easily save and manage your extracted data in Google Sheets.
              </p>
            </div>
        {!isConnected && (
          <button
            type="button"
            onClick={handleGoogleConnect}
            disabled={googleLoading || !isAuthenticated}
            className="w-full font-raleway text-white bg-[#1A247B] py-2 px-6 rounded-4xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {googleLoading ? "CONNECTING..." : "Connect"}
          </button>
        )}
        {isConnected && (
          <button
            type="button"
            onClick={handleGoogleDisconnect}
            className="w-full font-raleway text-white bg-red-600 py-2 px-6 rounded-4xl cursor-pointer"
          >
            Disconnect
          </button>
        )}
        <button
          type="button"
          onClick={handleExportClick}
          disabled={!isConnected}
          className="w-full font-raleway text-white bg-[#1A247B] py-2 px-6 rounded-4xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Export
        </button>
        {!isConnected && googleError && (
          <p className="text-sm text-red-200">{googleError}</p>
        )}
       
      </div>

      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        onExportSuccess={handleExportSuccess}
        extractedResults={extractedResults}
      />
    </div>
  );
};

export default ExtractService;
