import { getVideos } from "@/lib/shopify/video";

export default async function VideoSection() {
  const videos = await getVideos(5);
  const video = videos[0];

  if (!video || !video.video) {
    return <div>No video found</div>;
  }

  return (
    <div className="w-full max-w-3xl px-4">
      <video
        src={video.video.url}
        autoPlay
        muted
        loop
        playsInline
        className="w-full h-auto rounded-xl shadow-lg"
      >
      </video>
    </div>
  );
}
