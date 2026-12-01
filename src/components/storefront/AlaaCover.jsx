// Display-only framing for publisher images with baked-in white margins.
// Original files stay unchanged; an updated image URL uses the normal fallback.
const frames = {
  "https://i0.wp.com/watanbooks.com/wp-content/uploads/2026/09/watan-alaqat-atifiya-82864.jpg": {
    "width": 1000,
    "height": 1000,
    "viewBox": "188 47 625 906"
  },
  "https://i0.wp.com/watanbooks.com/wp-content/uploads/2026/09/watan-la-sulta-82865.jpg": {
    "width": 1000,
    "height": 1000,
    "viewBox": "191 47 618 906"
  },
  "https://i0.wp.com/watanbooks.com/wp-content/uploads/2026/09/watan-qalb-la-yaslah-82866.jpg": {
    "width": 1000,
    "height": 1000,
    "viewBox": "190 47 619 906"
  },
  "https://i0.wp.com/watanbooks.com/wp-content/uploads/2026/09/watan-la-zal-fi-qalbi-70573.jpg": {
    "width": 1000,
    "height": 1000,
    "viewBox": "198 47 604 906"
  },
  "https://i0.wp.com/watanbooks.com/wp-content/uploads/2026/09/watan-jusoor-alkibriya-70586.jpg": {
    "width": 1000,
    "height": 1000,
    "viewBox": "197 47 605 906"
  },
  "https://i0.wp.com/watanbooks.com/wp-content/uploads/2026/09/watan-alhob-naseeb-57992.jpg": {
    "width": 1000,
    "height": 1000,
    "viewBox": "196 47 608 906"
  },
  "https://i0.wp.com/watanbooks.com/wp-content/uploads/2026/09/watan-alhob-alathi-yantahi-70581.jpg": {
    "width": 1000,
    "height": 1000,
    "viewBox": "200 47 600 906"
  }
};
export default function AlaaCover({ src, alt, loading = "lazy" }) {
 const frame = frames[src];
 if (!frame) return <img className="alaa-cover" src={src} alt={alt} loading={loading} decoding="async" />;
 return <svg className="alaa-cover" viewBox={frame.viewBox} role="img" aria-label={alt}>
   <title>{alt}</title>
   <image href={src} width={frame.width} height={frame.height} />
 </svg>;
}
