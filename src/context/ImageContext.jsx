import { createContext, useContext, useState } from "react";
import ImageService from "../services/ImageService";

const ImageContext = createContext();

export const ImageProvider = ({ children }) => {
  const [extractedData, setExtractedData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getErrorMessage = (err) =>
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    "Extraction failed";

  const extract = async (imageFile) => {
    setLoading(true);
    setError(null);
    try {
      const res = await ImageService.extract(imageFile);
      setExtractedData(res.data);
      return res.data;
    } catch (err) {
      setError(getErrorMessage(err));
      return null;
    } finally {
      setLoading(false);
    }
  };

  const extractMany = async (imageFiles) => {
    const files = Array.isArray(imageFiles) ? imageFiles : [];
    if (!files.length) return [];

    setLoading(true);
    setError(null);
    try {
      const results = await Promise.all(
        files.map(async (file) => {
          const res = await ImageService.extract(file);
          return {
            fileName: file.name,
            data: res.data,
          };
        }),
      );
      setExtractedData(results);
      return results;
    } catch (err) {
      setError(getErrorMessage(err));
      return null;
    } finally {
      setLoading(false);
    }
  };

  const clearData = () => {
    setExtractedData(null);
    setError(null);
  };

  return (
    <ImageContext.Provider value={{
      extractedData, loading, error,
      extract, extractMany, clearData
    }}>
      {children}
    </ImageContext.Provider>
  );
};

export const useImage = () => useContext(ImageContext);