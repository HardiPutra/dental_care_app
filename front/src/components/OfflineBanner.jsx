import { useState, useEffect } from "react";

function OfflineBanner() {
  const [offline, setOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setOffline(false);
    const handleOffline = () => setOffline(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (!offline) return null;

  return <div className="fixed top-0 left-0 w-full z-[10000] bg-red-600 text-white text-sm text-center py-2 px-4 shadow-md">Anda sedang offline. Periksa koneksi internet Anda.</div>;
}

export default OfflineBanner;
