export default function SiteStopped() {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black text-white">
      <div className="max-w-md px-6 text-center">
        <h1 className="mb-4 text-3xl font-bold tracking-tight">
          Website Stopped
        </h1>
        <p className="text-lg text-gray-300">
          We have stopped the website because we didn't hear anything from the
          client.
        </p>
      </div>
    </div>
  );
}
