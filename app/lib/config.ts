const API_URL =
  process.env.NODE_ENV === "production"
    ? "https://platform.gruposcalle.com.br/"
    : "http://localhost:3000/";

export default API_URL;