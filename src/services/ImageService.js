import api from "./api";

const ImageService = {
  extract: (imageFile) => {
    const token = localStorage.getItem("jwtToken");
    const formData = new FormData();
    formData.append("image", imageFile);

    return api.post("/ImageExtractor/extract", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  },
};

export default ImageService;