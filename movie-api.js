
const API_BASE = "https://archive.org";

export async function searchMovies(query = "", page = 1) {
  const params = new URLSearchParams({
    q: `mediatype:movies AND (${query.trim() ? `title:(${query})` : "publicdate:[1900-01-01T00:00:00Z TO *]"})`,
    "fl[]": "identifier,title,year,description",
    rows: "24",
    page: String(page),
    output: "json",
    "sort[]": "publicdate desc"
  });

  const response = await fetch(
    `${API_BASE}/advancedsearch.php?${params}`
  );

  if (!response.ok) {
    throw new Error("ไม่สามารถค้นหาหนังได้");
  }

  const data = await response.json();

  return (data.response?.docs || []).map(movie => ({
    id: movie.identifier,
    title: movie.title || "ไม่มีชื่อหนัง",
    year: movie.year || "",
    description: movie.description || "",
    poster: `${API_BASE}/services/img/${movie.identifier}`,
    source: "Internet Archive"
  }));
}

export async function getMovieVideos(identifier) {
  const response = await fetch(
    `${API_BASE}/metadata/${encodeURIComponent(identifier)}`
  );

  if (!response.ok) {
    throw new Error("ไม่พบข้อมูลวิดีโอ");
  }

  const data = await response.json();

  const videos = (data.files || [])
    .filter(file => {
      const format = (file.format || "").toLowerCase();
      return format.includes("mpeg4") ||
             format.includes("h.264");
    })
    .map(file => ({
      name: file.name,
      format: file.format,
      size: file.size || 0,
      url: `${API_BASE}/download/${encodeURIComponent(identifier)}/${file.name
        .split("/")
        .map(encodeURIComponent)
        .join("/")}`
    }));

  return videos;
}

export async function getMovie(identifier) {
  const movies = await getMovieVideos(identifier);

  return {
    id: identifier,
    videos: movies
  };
}

export default {
  searchMovies,
  getMovieVideos,
  getMovie
};
